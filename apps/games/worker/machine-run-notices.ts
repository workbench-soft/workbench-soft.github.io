import SERVER_TEXT from '../src/kinetic/i18n/text/server/en.ts';

export { SERVER_TEXT };

/** A notice with its stable code; the English stays for clients that predate the code. */
export const serverNotice = (code: keyof typeof SERVER_TEXT) => ({
  t: 'notice' as const,
  code,
  message: SERVER_TEXT[code],
});

/** The code of a known English text, for errors thrown as plain text. */
export const serverCode = (text: string) =>
  (Object.keys(SERVER_TEXT) as (keyof typeof SERVER_TEXT)[]).find((code) => SERVER_TEXT[code] === text);

export const TIMEOUT_NOTICE = serverNotice('timeLimit');
export const OVERLOAD_NOTICE = serverNotice('fellBehind');
