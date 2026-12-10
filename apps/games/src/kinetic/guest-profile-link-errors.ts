import { guestProfileCopy } from './guest-profile-copy.ts';
import { fill } from './i18n/define.ts';
export function assertWorkshopLinkResponse(response: Response) {
  if (response.status === 429) throw Error(guestProfileCopy().linkLimit);
  if (response.status === 409) throw Error(guestProfileCopy().alreadyLinked);
  if (!response.ok) throw Error(fill(guestProfileCopy().linkUnavailable, { status: response.status }));
}
