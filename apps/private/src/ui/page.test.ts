import { beforeEach, describe, expect, it } from 'vitest';
import { page } from '../page.ts';
import { renderDocument } from './accessibility.ts';

describe('page for an email with markup', () => {
  let html: string;
  let subject: HTMLElement;
  beforeEach(() => {
    html = page('en', '<b>@x');
    subject = renderDocument(html).body;
  });

  it('keeps out of search and escapes the email', () => {
    expect(html).toContain('name="robots" content="noindex,nofollow"');
    expect(html).toContain('&lt;b&gt;@x');
    expect(html).toContain('href="download/suno-download?lang=en"');
    expect(html).not.toContain('github.com');
  });

  it('is accessible', async () => {
    await expect(subject).toBeAccessible();
  });
});
