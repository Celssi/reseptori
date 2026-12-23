import { describe, expect, it } from 'vitest';
import { parse } from 'node-html-parser';
import { addToShoppingList } from './shoppingList';

const item = (body: string, checked = false) =>
  `<li class="task-item" data-checked="${checked}" data-type="taskItem"><label><input type="checkbox"${checked ? ' checked="checked"' : ''}><span></span></label><div>${body}</div></li>`;
const list = (...items: string[]) =>
  `<ul class="task-list" data-type="taskList">${items.join('')}</ul>`;
const rows = (html: string) =>
  parse(html)
    .querySelectorAll('li')
    .map(li => li.text);

describe('addToShoppingList', () => {
  it.each([
    ['2 dl maitoa', '5 dl maitoa', '7 dl maitoa'],
    ['1,5 dl Maitoa', '0.5 dl  maitoa', '2 dl Maitoa'],
    ['1/2 tl suolaa', '1 1/2 tl suolaa', '2 tl suolaa'],
    ['3 munaa', '2 munaa', '5 munaa'],
  ])('sums %s and %s', (existing, line, expected) => {
    const result = addToShoppingList(list(item(`<p>${existing}</p>`)), [line]);
    expect(result).toEqual({
      html: list(item(`<p>${expected}</p>`)),
      added: 0,
      merged: 1,
      skipped: 0,
    });
  });

  it.each([
    ['2 dl maitoa', '1 l maitoa'],
    ['1 muna', '3 munaa'],
    ['2–3 dl vettä', '2–3 dl vettä'],
    ['2 - 3 dl vettä', '1 - 3 dl vettä'],
    ['suolaa', '1 tl suolaa'],
  ])('keeps %s and %s apart', (existing, line) => {
    const result = addToShoppingList(list(item(`<p>${existing}</p>`)), [line]);
    expect(rows(result.html)).toEqual([existing, line]);
    expect(result.added).toBe(1);
  });

  it('skips a line without an amount that is already open', () => {
    const html = list(item('<p>Suolaa</p>'));
    expect(addToShoppingList(html, ['suolaa'])).toEqual({
      html,
      added: 0,
      merged: 0,
      skipped: 1,
    });
  });

  it('leaves bought, formatted and nested rows alone', () => {
    const existing = [
      item('<p>2 dl maitoa</p>', true),
      item('<p><strong>2 dl</strong> maitoa</p>'),
      item(`<p>2 dl maitoa</p>${list(item('<p>2 dl maitoa</p>'))}`),
    ];
    const result = addToShoppingList(list(...existing), ['1 dl maitoa']);
    expect(result.html).toBe(list(...existing, item('<p>1 dl maitoa</p>')));
  });

  it('sums the same ingredient from two parts of a recipe', () => {
    const result = addToShoppingList('', ['100 g voita', '50 g voita']);
    expect(result).toEqual({
      html: list(item('<p>150 g voita</p>')),
      added: 1,
      merged: 1,
      skipped: 0,
    });
  });

  it('appends to the last list and preserves all other content', () => {
    const before =
      '<h2>K &amp; S &lt;3</h2><!-- x --><p>a<br>b <a class="editor-link" href="https://a.fi/?a=1&amp;b=2">l</a></p>' +
      '<img class="note-image" src="https://a.fi/a.png"><pre><code>a  &lt;b&gt;\n c</code></pre>' +
      list(item('<p>leipää</p>')) +
      '<ul class="bullet-list"><li><p>muu</p></li></ul>';
    const after = '<p></p>';
    const result = addToShoppingList(
      before + list(item('<p>juustoa</p>')) + after,
      ['voita']
    );
    expect(result.html).toBe(
      before + list(item('<p>juustoa</p>'), item('<p>voita</p>')) + after
    );
  });

  it('creates a list when there is none', () => {
    expect(addToShoppingList('<p>Muista!</p>', ['voita']).html).toBe(
      `<p>Muista!</p>${list(item('<p>voita</p>'))}`
    );
  });

  it('escapes text, also when merging', () => {
    const line = '1 pkt <img src=x onerror=alert(1)> & "x"';
    const first = addToShoppingList('', [line]).html;
    expect(first).not.toContain('<img');
    const second = addToShoppingList(first, [line]);
    expect(second.merged).toBe(1);
    expect(second.html).not.toContain('<img');
    expect(rows(second.html)).toEqual([line.replace('1', '2')]);
  });
});
