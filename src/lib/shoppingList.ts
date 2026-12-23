import { parse, type HTMLElement } from 'node-html-parser';
import {
  formatIngredientLine,
  parseIngredientLine,
} from '@/lib/scaleIngredientLine';

export interface ShoppingListCounts {
  added: number;
  merged: number;
  skipped: number;
}

export interface ShoppingListResult extends ShoppingListCounts {
  html: string;
}

interface ListRow {
  text: string;
  /** Element whose content is the row text. */
  paragraph: HTMLElement;
}

const TASK_LIST_SELECTOR = 'ul[data-type="taskList"]';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function normalize(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function toKey(text: string): string {
  return normalize(text).toLocaleLowerCase('fi');
}

/** `2 - 3 dl` parses as amount 2 and rest `- 3 dl`; such ranges are not summed. */
function parseSummable(line: string) {
  const parsed = parseIngredientLine(line);
  if (!parsed || !parsed.rest || /^[-–—+/]/.test(parsed.rest)) {
    return undefined;
  }
  return parsed;
}

/** Same markup as TipTap writes for a task item in Paperi. */
function taskItemHtml(text: string): string {
  return (
    '<li class="task-item" data-checked="false" data-type="taskItem">' +
    '<label><input type="checkbox"><span></span></label>' +
    `<div><p>${escapeHtml(text)}</p></div></li>`
  );
}

/**
 * Unchecked rows holding one paragraph of plain text. Bought, formatted and
 * nested rows are left out so that merging never rewrites them.
 */
function readOpenRow(item: HTMLElement): ListRow | undefined {
  if (item.getAttribute('data-checked') === 'true') return undefined;

  const body = item.children.find(child => child.tagName === 'DIV');
  if (!body || body.children.length !== 1) return undefined;

  const paragraph = body.children[0];
  if (paragraph.tagName !== 'P' || paragraph.children.length > 0) {
    return undefined;
  }
  return { text: normalize(paragraph.text), paragraph };
}

function setRowText(row: ListRow, text: string) {
  row.text = text;
  row.paragraph.set_content(escapeHtml(text));
}

type LineOutcome = 'merged' | 'skipped' | 'new';

function applyToExisting(rows: ListRow[], line: string): LineOutcome {
  const parsed = parseSummable(line);
  if (parsed) {
    const key = toKey(parsed.rest);
    for (const row of rows) {
      const existing = parseSummable(row.text);
      if (existing && toKey(existing.rest) === key) {
        setRowText(
          row,
          formatIngredientLine({
            amount: existing.amount + parsed.amount,
            rest: existing.rest,
          })
        );
        return 'merged';
      }
    }
    return 'new';
  }

  // An amount we cannot add up (`2–3 dl`, `n. 2 dl`) gets its own row, since
  // skipping it would silently lose the quantity.
  if (/\d/.test(line)) return 'new';

  const key = toKey(line);
  return rows.some(row => toKey(row.text) === key) ? 'skipped' : 'new';
}

function appendRow(list: HTMLElement, text: string): ListRow | undefined {
  list.insertAdjacentHTML('beforeend', taskItemHtml(text));
  const item = list.children[list.children.length - 1];
  return item && readOpenRow(item);
}

/**
 * Adds ingredient lines to the HTML of a Paperi note. Amounts are summed into
 * an open row with the same unit and name; other lines become new task items at
 * the end of the last top-level task list.
 */
export function addToShoppingList(
  html: string,
  lines: string[]
): ShoppingListResult {
  const root = parse(html, { comment: true });
  const counts: ShoppingListCounts = { added: 0, merged: 0, skipped: 0 };

  const lists = root.children.filter(child =>
    child.matches(TASK_LIST_SELECTOR)
  );
  const rows = lists
    .flatMap(list => list.children)
    .flatMap(item => readOpenRow(item) ?? []);
  let targetList = lists[lists.length - 1];

  for (const rawLine of lines) {
    const line = normalize(rawLine);
    if (!line) continue;

    const outcome = applyToExisting(rows, line);
    if (outcome !== 'new') {
      counts[outcome] += 1;
      continue;
    }

    if (!targetList) {
      root.insertAdjacentHTML(
        'beforeend',
        '<ul class="task-list" data-type="taskList"></ul>'
      );
      targetList = root.children[root.children.length - 1];
    }
    const row = appendRow(targetList, line);
    if (row) rows.push(row);
    counts.added += 1;
  }

  return { html: root.toString(), ...counts };
}
