// Names the failed deploy check in the CI log without API bodies, tool output or secret values.
const OWN_MESSAGE = /^[A-Z][A-Za-z0-9 ,.'()-]{2,160}$/;
const LONG_TOKEN = /[A-Za-z0-9]{24,}/;
const ERROR_NAME = /^[A-Za-z]{1,40}$/;
const ERROR_CODE = /^[A-Z][A-Z0-9_]{1,40}$/;

export function deployFailureReason(error: unknown): string {
  if (!(error instanceof Error)) return 'non-error value thrown';
  // The deploy checks throw a plain Error with a fixed, reviewed message.
  if (error.constructor === Error && OWN_MESSAGE.test(error.message) && !LONG_TOKEN.test(error.message)) {
    return error.message;
  }
  // Tool, network and parser errors can quote responses or paths: report only their kind.
  const name = ERROR_NAME.test(error.name) ? error.name : 'Error';
  const cause: unknown = error.cause;
  const code = cause && typeof cause === 'object' && 'code' in cause ? cause.code : undefined;
  const safeCode = typeof code === 'string' && ERROR_CODE.test(code) ? ' ' + code : '';
  return name + safeCode + ' (details withheld)';
}

export function reportDeployFailure(error: unknown) {
  console.error('Games deployment or profile binding verification failed: ' + deployFailureReason(error));
  process.exitCode = 1;
}
