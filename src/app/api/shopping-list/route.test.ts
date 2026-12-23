import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { Timestamp } from 'firebase-admin/firestore';

type Fields = Record<string, unknown>;

const { verifyIdToken, notes, update, hooks } = vi.hoisted(() => ({
  verifyIdToken: vi.fn(),
  notes: new Map<string, Record<string, unknown>>(),
  update: vi.fn(),
  hooks: { beforeTransaction: () => {} },
}));

vi.mock('@/lib/firebase', () => ({ ALLOWED_EMAILS: ['a@example.com'] }));

vi.mock('@/lib/firebase-admin', () => {
  const snapshot = (id: string) => ({
    ref: id,
    get: (field: string) => notes.get(id)?.[field],
  });
  return {
    verifyIdToken,
    getPaperiFirestore: () => ({
      collection: () => ({
        where: (field: string, _op: string, value: unknown) => ({
          select: () => ({
            get: async () => ({
              docs: [...notes]
                .filter(([, data]) => data[field] === value)
                .map(([id]) => snapshot(id)),
            }),
          }),
        }),
      }),
      runTransaction: async (run: (tx: unknown) => unknown) => {
        hooks.beforeTransaction();
        return run({ get: async (id: string) => snapshot(id), update });
      },
    }),
  };
});

import { POST } from './route';

function post(body: unknown, token: string | null = 'token') {
  return POST(
    new NextRequest('http://localhost/api/shopping-list', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: typeof body === 'string' ? body : JSON.stringify(body),
    })
  );
}

const note = (fields: Fields = {}): Fields => ({
  title: 'Kauppalista',
  category: 'shared',
  content: '',
  updatedAt: Timestamp.fromMillis(1000),
  ...fields,
});

const valid = { ingredients: ['2 dl maitoa'] };

beforeEach(() => {
  vi.resetAllMocks();
  notes.clear();
  hooks.beforeTransaction = () => {};
  verifyIdToken.mockResolvedValue({ email: 'a@example.com' });
});

describe('POST /api/shopping-list', () => {
  it('requires a valid token', async () => {
    expect((await post(valid, null)).status).toBe(401);
    verifyIdToken.mockRejectedValue(new Error('expired'));
    expect((await post(valid)).status).toBe(401);
  });

  it('rejects users outside the allowlist', async () => {
    notes.set('list', note());
    verifyIdToken.mockResolvedValue({ email: 'b@example.com' });
    expect((await post(valid)).status).toBe(403);
    expect(update).not.toHaveBeenCalled();
  });

  it.each([
    'not json',
    null,
    {},
    { ingredients: [] },
    { ingredients: [' '] },
    { ingredients: [1] },
    { ingredients: ['x'.repeat(301)] },
    { ingredients: Array(201).fill('x') },
  ])('rejects an invalid body (%#)', async body => {
    expect((await post(body)).status).toBe(400);
  });

  it('never uses a private note', async () => {
    notes.set('private', note({ category: 'private' }));
    expect((await post(valid)).status).toBe(404);
    expect(update).not.toHaveBeenCalled();
  });

  it('does not write if the note turns private after the query', async () => {
    notes.set('list', note());
    hooks.beforeTransaction = () =>
      notes.set('list', note({ category: 'private' }));
    expect((await post(valid)).status).toBe(404);
    expect(update).not.toHaveBeenCalled();
  });

  it('updates only content and updatedAt of the newest matching note', async () => {
    notes.set('old', note());
    notes.set(
      'new',
      note({ title: ' kauppalista ', updatedAt: Timestamp.fromMillis(2000) })
    );
    notes.set(
      'other',
      note({ title: 'Muu', updatedAt: Timestamp.fromMillis(3000) })
    );

    const response = await post(valid);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ added: 1, merged: 0, skipped: 0 });
    expect(update).toHaveBeenCalledOnce();
    const [ref, fields] = update.mock.calls[0];
    expect(ref).toBe('new');
    expect(Object.keys(fields)).toEqual(['content', 'updatedAt']);
    expect(fields.content).toContain('<p>2 dl maitoa</p>');
  });

  it('refuses to grow the note past the Paperi limit', async () => {
    notes.set('list', note({ content: `<p>${'x'.repeat(499_990)}</p>` }));
    expect((await post(valid)).status).toBe(409);
    expect(update).not.toHaveBeenCalled();
  });

  it('hides internal errors', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    notes.set('list', note());
    update.mockImplementation(() => {
      throw new Error('PERMISSION_DENIED secret');
    });
    const response = await post(valid);
    expect(response.status).toBe(500);
    expect(JSON.stringify(await response.json())).not.toContain('secret');
  });
});
