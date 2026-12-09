import { describe, expect, it, vi } from 'vitest';
import { enrollMember, sameMember, supportsMembership } from './member-connect.ts';

const url = new URL('https://games.example.test/games/kinetic/');
const room = 'a'.repeat(24);
const member = { participantId: '12345678-1234-1234-1234-123456789012', role: 'editor' };

describe('browser membership', () => {
  it('enrolls using same-origin credentials without returning a token', async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ ...member, token: 'ignored' }));
    expect(await enrollMember(room, url, request)).toEqual(member);
    expect(request).toHaveBeenCalledWith(
      '/games/ws/machine/' + room + '/membership',
      expect.objectContaining({ method: 'POST', credentials: 'same-origin', cache: 'no-store' }),
    );
  });

  it('does not use cookie enrollment from native or insecure remote origins', async () => {
    const request = vi.fn<typeof fetch>();
    expect(await enrollMember(room, new URL('capacitor://localhost'), request)).toBeUndefined();
    expect(supportsMembership(new URL('http://example.test'))).toBe(false);
    expect(supportsMembership(new URL('http://127.0.0.1:8787'))).toBe(true);
    expect(request).not.toHaveBeenCalled();
  });

  it('does not fall back to anonymous access on denied enrollment', async () => {
    const request = vi.fn<typeof fetch>();
    request.mockResolvedValueOnce(new Response(null, { status: 403 }));
    await expect(enrollMember(room, url, request)).rejects.toThrow('Room membership is not authorized.');
    request.mockResolvedValueOnce(
      new Response('This participant already has two active room connections.', { status: 429 }),
    );
    await expect(enrollMember(room, url, request)).rejects.toThrow(
      'This participant already has two active room connections.',
    );
  });

  it('retries a malformed enrollment instead of joining anonymously', async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json({ role: 'owner' }));
    await expect(enrollMember(room, url, request)).rejects.toMatchObject({
      message: 'Invalid room membership response.',
      retryable: true,
    });
    request.mockResolvedValueOnce(new Response('<html>deploying</html>', { status: 200 }));
    await expect(enrollMember(room, url, request)).rejects.toMatchObject({ retryable: true });
  });

  it('marks temporary server errors as retryable', async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 503 }));
    await expect(enrollMember(room, url, request)).rejects.toMatchObject({ retryable: true });
  });
  it('names the daily write quota as a busy room service', async () => {
    const headers = { 'x-kinetic-room-failure': 'quota' };
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 503, headers }));
    await expect(enrollMember(room, url, request)).rejects.toMatchObject({
      retryable: true,
      busy: true,
      message: 'Room service busy, try after 00:00 UTC.',
    });
  });

  it('requires a matching verified identity when membership is expected', async () => {
    const expected = await enrollMember(room, url, vi.fn<typeof fetch>().mockResolvedValue(Response.json(member)));
    expect(sameMember(expected, member)).toBe(true);
    expect(sameMember(expected, undefined)).toBe(false);
    expect(sameMember(expected, { ...member, role: 'owner' })).toBe(false);
    expect(sameMember(expected, { ...member, participantId: 'wrong' })).toBe(false);
  });
});
