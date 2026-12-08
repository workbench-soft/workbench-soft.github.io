import { validToken } from './machine-member-capability.ts';

// CF-Connecting-IP is supplied by the Cloudflare ingress, not a client ID.
// Normalize IPv6 to its /64 network so address rotation within a subnet
// cannot reset the source quota. Never persist or forward the raw address.
function sourceNetwork(raw: string) {
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(raw)) {
    const host = new URL('https://' + raw).hostname;
    if (host !== raw) throw Error('Invalid source address.');
    return host;
  }
  if (!/^[a-f0-9:]{2,39}$/i.test(raw) || !raw.includes(':')) throw Error('Invalid source address.');
  const host = new URL('https://[' + raw + ']').hostname.slice(1, -1);
  const [left, right] = host.split('::');
  const prefix = left ? left.split(':') : [];
  const suffix = right ? right.split(':') : [];
  const words =
    right === undefined
      ? prefix
      : [...prefix, ...Array<string>(8 - prefix.length - suffix.length).fill('0'), ...suffix];
  return (
    words
      .slice(0, 4)
      .map((word) => word.padStart(4, '0'))
      .join(':') + '::/64'
  );
}

async function profileSource(request: Request, secret: unknown, scope: 'creation' | 'ingress') {
  if (!validToken(secret)) throw Error('Profile creation admission not configured.');
  const raw = request.headers.get('CF-Connecting-IP');
  if (!raw) throw Error('Profile creation source unavailable.');
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
  ]);
  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode('kinetic-profile-' + scope + '-v1:' + sourceNetwork(raw)),
  );
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export const creationSource = (request: Request, secret: unknown) => profileSource(request, secret, 'creation');
export const ingressSource = (request: Request, secret: unknown) => profileSource(request, secret, 'ingress');
