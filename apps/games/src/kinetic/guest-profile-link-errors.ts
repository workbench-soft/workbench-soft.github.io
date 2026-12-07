export function assertWorkshopLinkResponse(response: Response) {
  if (response.status === 429) throw Error('Workshop or profile link limit reached. Existing links remain available.');
  if (response.status === 409)
    throw Error('Workshop already linked or profile session changed. Refresh and retry.');
  if (!response.ok) throw Error('Workshop link unavailable (' + response.status + ').');
}
