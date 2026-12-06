const bucket = 'workbench-paint-private';

export async function provisionPaintBucket({ account, credential, request = fetch }) {
  if (!/^[a-f0-9]{32}$/.test(account ?? '') || !/^[A-Za-z0-9_.-]{20,512}$/.test(credential ?? ''))
    throw new Error(
      'Cloudflare deployment requires a valid CLOUDFLARE_ACCOUNT_ID variable and CLOUDFLARE_API_TOKEN secret.',
    );
  const root = 'https://api.cloudflare.com/client/v4/accounts/' + account + '/r2/buckets';
  async function api(path, method = 'GET', body) {
    let response;
    try {
      response = await request(root + path, {
        method,
        redirect: 'error',
        signal: AbortSignal.timeout(10_000),
        headers: { Authorization: 'Bearer ' + credential, 'Content-Type': 'application/json' },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
    } catch {
      throw new Error('Cloudflare resource request failed. No credential or response payload has been logged.');
    }
    let result;
    try {
      result = await response.json();
    } catch {
      throw new Error('Cloudflare returned an invalid resource response.');
    }
    return {
      status: response.status,
      ok: response.ok && result.success === true,
      result: result.result,
      codes: (result.errors ?? [])
        .map((error) => error.code)
        .filter((code) => Number.isSafeInteger(code) && code >= 0 && code < 1_000_000_000)
        .slice(0, 8),
    };
  }
  function requireSuccess(result, action) {
    if (!result.ok)
      throw new Error(
        action +
          ' failed (HTTP ' +
          result.status +
          ', API codes ' +
          result.codes.join(',') +
          '). Check that R2 is enabled and the existing deployment token has Workers R2 Storage Write permission.',
      );
    return result.result;
  }
  let found = await api('/' + bucket);
  if (found.status === 404) {
    const created = await api('', 'POST', { name: bucket });
    if (!created.ok) requireSuccess(await api('/' + bucket), 'Create private Paint bucket');
    found = await api('/' + bucket);
  }
  requireSuccess(found, 'Read private Paint bucket');
  const managed = requireSuccess(await api('/' + bucket + '/domains/managed'), 'Verify managed bucket access');
  if (!managed || managed.enabled !== false)
    throw new Error(
      'Paint asset bucket has public or unrecognized r2.dev access. Disable public access before deploying this private service.',
    );
  const custom = requireSuccess(await api('/' + bucket + '/domains/custom'), 'Verify custom bucket domains');
  if (!custom || !Array.isArray(custom.domains) || custom.domains.some((domain) => domain.enabled !== false))
    throw new Error(
      'Paint asset bucket has a public custom domain or an unrecognized domain policy. Remove public bucket access before deployment.',
    );
  return { bucket };
}

if (import.meta.main) {
  await provisionPaintBucket({
    account: process.env.CLOUDFLARE_ACCOUNT_ID,
    credential: process.env.CLOUDFLARE_API_TOKEN,
  });
  console.log('Private Paint asset bucket is present and has no public domain access.');
}
