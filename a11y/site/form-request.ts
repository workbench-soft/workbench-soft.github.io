import { expect } from 'vitest';
import type { Request } from 'playwright';

export async function verifyFormRequest(request: Request, origin: string) {
  expect(await request.headerValue('content-type')).toBe('application/json');
  expect(await request.headerValue('accept')).toBe('application/json');
  const body: unknown = request.postDataJSON();
  expect(body).toEqual({
    email: 'audit@example.test',
    name: 'Accessibility audit',
    _honey: '',
    lang: 'en',
    _replyto: 'audit@example.test',
    _subject: 'Order from workbench-soft.com',
    _template: 'table',
    _captcha: 'false',
    page: origin + '/',
    message: 'This is an isolated accessibility fixture.',
  });
  return body;
}
