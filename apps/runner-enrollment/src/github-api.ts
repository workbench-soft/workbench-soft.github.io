export class GitHubFailure extends Error {
  readonly status: number;
  constructor(status: number) {
    super('GitHub request failed.');
    this.status = status;
  }
}
export async function github<T>(path: string, token: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2026-03-10',
      'User-Agent': 'workbench-runner-enrollment',
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
    // Never follow redirects carrying GitHub credentials; reject non-2xx below.
    redirect: 'manual',
  });
  if (!response.ok) throw new GitHubFailure(response.status);
  return response.json<T>();
}
