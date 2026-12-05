import { describe, expect, it } from 'vitest';
import { captureRoomInvitation, parseRoomInvitation, roomInvitationUrl } from './room-invitation';

const room = 'a'.repeat(32),
  token = 'b'.repeat(64);
describe('private invitation fragments', () => {
  it('accepts only the pinned Paint page and removes secrets before redemption', () => {
    const url = roomInvitationUrl(room, token);
    expect(parseRoomInvitation(url)).toEqual({ room, invite: token });
    const replacements: unknown[][] = [];
    expect(
      captureRoomInvitation(
        { hash: new URL(url).hash, pathname: '/paint/', search: '' },
        {
          state: { local: true },
          replaceState: (...args) => {
            replacements.push(args);
          },
        },
      ),
    ).toBe(url);
    expect(replacements).toEqual([[{ local: true }, '', '/paint/']]);
  });
  it.each([
    `https://evil.example/paint/#room=${room}&invite=${token}`,
    `https://workbench-soft.com/paint/?invite=${token}#room=${room}`,
    `https://workbench-soft.com/paint/#room=${room}&invite=${token}&endpoint=wss://evil.example`,
    `https://workbench-soft.com/paint/#room=${room}&invite=${token}&invite=${token}`,
    `https://user:secret@workbench-soft.com/paint/#room=${room}&invite=${token}`,
    `https://workbench-soft.com/paint/#room=${room}&invite=invalid`,
  ])('rejects untrusted service selection or malformed capabilities (%#)', (url) => {
    expect(() => parseRoomInvitation(url)).toThrow();
  });
  it.each([
    { hash: `#room=${room}&invite=${token}`, search: `?invite=${token}` },
    { hash: `#anchor=bad&%72oom=${room}&%69nvite=${token}`, search: '' },
    { hash: '', search: `?invite=${token}` },
  ])('clears malformed or query-carried credentials before rejecting them (%#)', ({ hash, search }) => {
    const replacements: unknown[][] = [];
    expect(() =>
      captureRoomInvitation(
        { hash, search, pathname: '/paint/' },
        {
          state: null,
          replaceState: (...args) => {
            replacements.push(args);
          },
        },
      ),
    ).toThrow();
    expect(replacements).toEqual([[null, '', '/paint/']]);
  });
});
