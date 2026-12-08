import { creationSource } from './machine-profile-creation-source.ts';
import { CREATION_OBJECT_NAME, CREATION_PATH } from './machine-profile-creation-http.ts';

export async function admitProfileCreation(request: Request, binding: DurableObjectNamespace, secret: unknown) {
  try {
    const source = await creationSource(request, secret);
    const stub = binding.get(binding.idFromName(CREATION_OBJECT_NAME));
    const response = await stub.fetch(
      new Request(CREATION_PATH, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source }),
      }),
    );
    return response.status === 204 ? 204 : response.status === 429 ? 429 : 503;
  } catch {
    return 503;
  }
}
