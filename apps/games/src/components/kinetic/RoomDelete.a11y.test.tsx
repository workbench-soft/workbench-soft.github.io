// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RoomDelete } from './RoomDelete.tsx';
import { buttonNamed } from './dom-test-support.ts';
import { roomDeleteCopy } from '../../kinetic/room-delete-copy.ts';

const text = roomDeleteCopy('en');
const remove = vi.fn<(room: string) => Promise<void>>();
const onDeleted = vi.fn<() => void>();
const page = <RoomDelete room="p-1" onDeleted={onDeleted} remove={remove} />;

beforeEach(() => vi.clearAllMocks());
afterEach(() => render(null, document.body));

describe('Room deletion confirmation', () => {
  beforeEach(async () => {
    render(page, document.body);
    await act(() => buttonNamed(text.remove)!.click());
  });

  it('asks first, with focus on the safe choice', () => {
    expect(remove).not.toHaveBeenCalled();
    expect(document.activeElement?.textContent).toBe(text.cancel);
    expect(document.body.textContent).toContain(text.warn);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Room deletion cancelled', () => {
  beforeEach(async () => {
    render(page, document.body);
    await act(() => buttonNamed(text.remove)!.click());
    await act(() => buttonNamed(text.cancel)!.click());
  });

  it('keeps the room', () => {
    expect(remove).not.toHaveBeenCalled();
    expect(document.querySelector('fieldset')).toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Room deletion refused by the server', () => {
  beforeEach(async () => {
    remove.mockRejectedValueOnce(new Error('offline'));
    render(page, document.body);
    await act(() => buttonNamed(text.remove)!.click());
    await act(async () => buttonNamed(text.confirm)!.click());
  });

  it('stays on the page and says why', () => {
    expect(onDeleted).not.toHaveBeenCalled();
    expect(document.querySelector('output')?.textContent).toBe(text.failed);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Room deletion confirmed after a retry', () => {
  beforeEach(async () => {
    remove.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce();
    render(page, document.body);
    await act(() => buttonNamed(text.remove)!.click());
    await act(async () => buttonNamed(text.confirm)!.click());
    await act(async () => buttonNamed(text.confirm)!.click());
  });

  it('leaves the page once', () => {
    expect(remove).toHaveBeenLastCalledWith('p-1');
    expect(onDeleted).toHaveBeenCalledOnce();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
