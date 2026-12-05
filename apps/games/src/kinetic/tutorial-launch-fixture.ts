import { vi } from 'vitest';

export const createdTutorialRoom = 'p-cccccccccccccccccccccccc';
export function tutorialForkResponse() {
  return Response.json({
    room: createdTutorialRoom.slice(2),
    member: { participantId: '00000000-0000-4000-8000-000000000000', role: 'owner' },
  });
}

export function tutorialForkRequest() {
  const request = vi.fn<typeof fetch>().mockResolvedValue(tutorialForkResponse());
  vi.stubGlobal('fetch', request);
  return request;
}

export function holdTutorialFork() {
  let release!: (value: Response) => void;
  const promise = new Promise<Response>((resolve) => {
    release = resolve;
  });
  const request = vi.fn<typeof fetch>(() => promise);
  vi.stubGlobal('fetch', request);
  return { request, release: () => release(tutorialForkResponse()) };
}
