import { BASE } from '../shared/paths.ts';
import { customError } from '../shared/machine-custom-error.ts';

export const CUSTOM_SHARED_PAGE = BASE + '/kinetic-shared/';
const CODE = /^[a-f0-9]{32}\.[a-f0-9]{64}$/;
export const validCustomShareCode = (value: unknown): value is string => typeof value === 'string' && CODE.test(value);
export const validCustomRevisionId = (value: string) => /^[a-f0-9]{64}$/.test(value);

export function customShareLink(origin: string, code: string) {
  if (!validCustomShareCode(code)) throw customError('shareCode');
  const url = new URL(CUSTOM_SHARED_PAGE, origin);
  url.hash = new URLSearchParams({ mission: code }).toString();
  return url.href;
}

export function customShareCode(input: string, origin: string) {
  const text = input.trim();
  if (validCustomShareCode(text)) return text;
  try {
    const url = new URL(text);
    if (url.origin !== origin || url.pathname !== CUSTOM_SHARED_PAGE || url.search) return;
    const params = new URLSearchParams(url.hash.slice(1));
    const codes = params.getAll('mission');
    if (codes.length === 1 && params.size === 1 && validCustomShareCode(codes[0])) return codes[0];
  } catch {
    return undefined;
  }
}
