import { fail, objectBody } from './http.ts';
import type { Machine } from './types.ts';
export async function machine(request: Request): Promise<Machine> {
  const body = await objectBody(request);
  const fields = Object.keys(body).sort().join(',');
  if (
    fields !== 'arch,clientSecretHash,machineName,platform' &&
    fields !== 'arch,clientSecretHash,machineName,platform,tier'
  )
    fail(400, 'Invalid enrollment fields.');
  if (typeof body.clientSecretHash !== 'string' || !/^[a-fA-F0-9]{64}$/.test(body.clientSecretHash))
    fail(400, 'Invalid client proof.');
  if (
    typeof body.machineName !== 'string' ||
    !/^[\p{L}\p{N} ._()-]{1,64}$/u.test(body.machineName) ||
    !body.machineName.trim()
  )
    fail(400, 'Invalid computer name.');
  if (body.platform !== 'osx' && body.platform !== 'win') fail(400, 'Unsupported operating system.');
  if (body.arch !== 'x64' && body.arch !== 'arm64') fail(400, 'Unsupported architecture.');
  if (body.tier !== undefined && body.tier !== 'lite' && body.tier !== 'full') fail(400, 'Invalid runner tier.');
  return {
    tier: body.tier === 'lite' ? 'lite' : 'full',
    clientSecretHash: body.clientSecretHash.toLowerCase(),
    machineName: body.machineName,
    platform: body.platform,
    arch: body.arch,
  };
}
export async function completion(request: Request) {
  const body = await objectBody(request);
  if (
    Object.keys(body).sort().join(',') !== 'runnerId,runnerName' ||
    typeof body.runnerId !== 'number' ||
    !Number.isSafeInteger(body.runnerId) ||
    body.runnerId <= 0 ||
    typeof body.runnerName !== 'string' ||
    !/^[A-Za-z0-9_.-]{1,64}$/.test(body.runnerName)
  ) {
    fail(400, 'Invalid runner confirmation.');
  }
  return { runnerId: body.runnerId, runnerName: body.runnerName };
}
