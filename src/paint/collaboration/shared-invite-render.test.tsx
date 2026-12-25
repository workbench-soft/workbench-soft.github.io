import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderDocument } from '../../test/accessibility';
import { SharedInviteLink } from '../ui/SharedInviteLink';

describe('freshly issued invitation', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(
      <SharedInviteLink
        invite={{
          id: 'opaque',
          role: 'viewer',
          url: 'https://workbench-soft.com/paint/#room=opaque&invite=secret',
          expiresAt: 2000000000000,
        }}
      />,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('is a copyable value with expiry and single-use scope', () => {
    expect(html).toContain('Viewer invitation link');
    expect(html).toContain('readOnly=""');
    expect(html).toContain('single-use');
    expect(html).toContain('Copy invitation');
    expect(html).not.toContain('<a ');
  });
});
