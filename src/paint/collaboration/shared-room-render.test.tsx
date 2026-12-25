import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderDocument } from '../../test/accessibility';
import { SharedRoomControls } from '../ui/SharedRoomControls';
import { SharedRoomButtons } from '../ui/SharedRoomButtons';
import { sharedRoomFixture } from './shared-room-fixture';

describe('room controls of a local project', () => {
  let body: HTMLElement;
  beforeEach(() => {
    const local = <SharedRoomControls target={new EventTarget()} />;
    body = renderDocument(
      renderToStaticMarkup(
        <header>
          <h1>Paint</h1>
          {local}
        </header>,
      ),
    ).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('leaves the local markup unchanged', () => {
    expect(body.querySelector('header')?.innerHTML).toBe('<h1>Paint</h1>');
  });
});

describe('room buttons of an owner', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(
      <SharedRoomButtons
        port={sharedRoomFixture()}
        busy={false}
        dialog={null}
        open={vi.fn()}
        reconnect={vi.fn()}
        state={{ mode: 'shared', busy: false, role: 'owner' }}
      />,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('offer management in a dialog', () => {
    expect(html).toContain('Manage sharing');
    expect(html).toContain('aria-haspopup="dialog"');
  });
});

describe('room buttons of a viewer', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(
      <header>
        <h1>Paint</h1>
        <SharedRoomButtons
          port={sharedRoomFixture()}
          busy={false}
          dialog={null}
          open={vi.fn()}
          reconnect={vi.fn()}
          state={{ mode: 'shared', busy: false, role: 'viewer' }}
        />
      </header>,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('offer no management', () => {
    expect(html).not.toContain('Manage sharing');
    expect(html).not.toContain('Share</button>');
  });
});
