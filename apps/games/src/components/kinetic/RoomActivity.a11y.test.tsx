// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { RoomActivity } from './RoomActivity.tsx';

const now = Date.UTC(2026, 11, 10, 12);
const entries = [
  { who: 2, role: 'editor' as const, self: true as const, op: 'put', rev: 9, at: now - 60_000 },
  { who: 0, op: 'edit', rev: 8 },
];
const rows = () => Array.from(document.querySelectorAll('li')).map((li) => li.textContent);

afterEach(() => render(null, document.body));

describe('Room activity in Russian', () => {
  beforeEach(() => {
    render(<RoomActivity entries={entries} now={now} locale="ru" />, document.body);
  });

  it('lists room activity with who, what and when, in the chosen language', () => {
    expect(document.querySelector('h3')?.textContent).toBe('Действия в комнате');
    expect(rows()[0]).toContain('Вы');
    expect(rows()[0]).toContain('Деталь добавлена');
    expect(rows()[1]).toContain('Гость');
    expect(document.querySelector('time')?.textContent).toBe('1 минуту назад');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Empty room activity', () => {
  beforeEach(() => {
    render(<RoomActivity entries={entries} now={now} locale="ru" />, document.body);
    render(<RoomActivity entries={[]} now={now} />, document.body);
  });

  it('says no edits happened yet', () => {
    expect(document.body.textContent).toContain('No edits yet.');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
