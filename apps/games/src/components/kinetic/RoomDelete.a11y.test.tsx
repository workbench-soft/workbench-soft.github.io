// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RoomDelete } from './RoomDelete.tsx';
import { roomDeleteCopy } from '../../kinetic/room-delete-copy.ts';

const text = roomDeleteCopy('en');
const remove = vi.fn<(room: string) => Promise<void>>();
const onDeleted = vi.fn<() => void>();
const press = (name: string) =>
  act(async () => {
    [...document.querySelectorAll('button')].find((button) => button.textContent === name)!.click();
  });

beforeEach(async () => {
  vi.clearAllMocks();
  await act(() => render(<RoomDelete room="p-1" onDeleted={onDeleted} remove={remove} />, document.body));
  await press(text.remove);
});
afterEach(() => render(null, document.body));

describe('Room deletion confirmation', () => {
  it('asks first, with focus on the safe choice', () => {
    expect(remove).not.toHaveBeenCalled();
    expect(document.activeElement?.textContent).toBe(text.cancel);
    expect(document.body.textContent).toContain(text.warn);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });

  it('keeps the room', async () => {
    await press(text.cancel);
    expect(remove).not.toHaveBeenCalled();
    expect(document.querySelector('fieldset')).toBeNull();
  });

  it('leaves the page only after the server confirmed', async () => {
    remove.mockRejectedValueOnce(new Error('offline'));
    await press(text.confirm);
    expect(onDeleted).not.toHaveBeenCalled();
    expect(document.querySelector('output')?.textContent).toBe(text.failed);
    remove.mockResolvedValueOnce();
    await press(text.confirm);
    expect(remove).toHaveBeenLastCalledWith('p-1');
    expect(onDeleted).toHaveBeenCalledOnce();
  });
});
