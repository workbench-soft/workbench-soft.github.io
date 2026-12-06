import { describe, expect, it } from 'vitest';
import { shareCreationInput, sharedBytes, sharedProjectName } from './shared-room-input';
import { sharedRoomErrorCode, sharedRoomErrorMessage } from './shared-room-errors';
import { roomPreview } from './shared-room-fixture';

const identity = { name: '  Painter  ', color: '#AABBCC', role: 'owner', token: 'never-send' };

describe('shared artwork upload consent', () => {
  it('requires affirmative consent to a valid reviewed snapshot and valid identity', () => {
    expect(shareCreationInput(roomPreview, 'Artwork', identity, false)).toBeNull();
    expect(shareCreationInput(null, 'Artwork', identity, true)).toBeNull();
    expect(shareCreationInput({ ...roomPreview, reason: 'unsupported' }, 'Artwork', identity, true)).toBeNull();
    expect(shareCreationInput({ ...roomPreview, width: Number.NaN }, 'Artwork', identity, true)).toBeNull();
    expect(shareCreationInput({ ...roomPreview, bytes: -1 }, 'Artwork', identity, true)).toBeNull();
    expect(shareCreationInput(roomPreview, ' ', identity, true)).toBeNull();
    expect(shareCreationInput(roomPreview, 'Artwork', { name: '', color: '#aabbcc' }, true)).toBeNull();
  });

  it('sends only the selected snapshot and explicit public identity, with no authority fields', () => {
    const result = shareCreationInput(roomPreview, '  Watercolor  ', identity, true);
    expect(result).toEqual({
      previewId: 'snapshot-1',
      name: 'Watercolor',
      identity: { name: 'Painter', color: '#aabbcc' },
      consent: true,
    });
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result?.identity)).toBe(true);
    expect(JSON.stringify(result)).not.toContain('never-send');
  });

  it('bounds the human-readable project name and accurately identifies the upload size', () => {
    expect(sharedProjectName('a'.repeat(120))).toHaveLength(120);
    expect(sharedProjectName('a'.repeat(121))).toBeNull();
    expect(sharedProjectName('bad\nname')).toBeNull();
    expect(sharedBytes(2048)).toBe('2.0 KiB');
    expect(sharedBytes(Number.NaN)).toBe('Unavailable');
  });

  it('uses fixed recovery text without exposing transport error messages or hostile getters', () => {
    const error = { code: 'changed', message: 'secret-token' };
    expect(sharedRoomErrorMessage(error)).toContain('Refresh the preview');
    expect(sharedRoomErrorMessage(error)).not.toContain('secret-token');
    expect(sharedRoomErrorCode({ code: '__proto__' })).toBe('operation');
    expect(
      sharedRoomErrorCode({
        get code() {
          throw new Error('secret-token');
        },
      }),
    ).toBe('operation');
    expect(sharedRoomErrorMessage(new Error('secret-token'))).not.toContain('secret-token');
  });
});
