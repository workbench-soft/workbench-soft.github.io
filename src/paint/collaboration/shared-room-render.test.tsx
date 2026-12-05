import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { SharedRoomControls } from '../ui/SharedRoomControls';
import { SharedRoomButtons } from '../ui/SharedRoomButtons';
import { ShareProjectForm } from '../ui/ShareProjectForm';
import { JoinProjectForm } from '../ui/JoinProjectForm';
import { SharedUploadPreview } from '../ui/SharedUploadPreview';
import { SharedRecoveryRows } from '../ui/SharedRecoveryRows';
import { SharedInviteLink } from '../ui/SharedInviteLink';
import { roomPreview, sharedRoomFixture } from './shared-room-fixture';
import { renderDocument } from '../accessibility-fixture';

describe('shared-room accessible presentation', () => {
  it('is accessible', async () => {
    const document = renderDocument(
      renderToStaticMarkup(<ShareProjectForm port={sharedRoomFixture()} busy={false} close={vi.fn()} />),
    );
    await expect(document.body).toBeAccessible();
  });
  it('keeps ordinary local markup unchanged and only gives owners management controls', () => {
    expect(renderToStaticMarkup(<SharedRoomControls target={new EventTarget()} />)).toBe('');
    const props = { port: sharedRoomFixture(), busy: false, dialog: null, open: vi.fn(), reconnect: vi.fn() };
    const owner = renderToStaticMarkup(
      <SharedRoomButtons {...props} state={{ mode: 'shared', busy: false, role: 'owner' }} />,
    );
    const viewer = renderToStaticMarkup(
      <SharedRoomButtons {...props} state={{ mode: 'shared', busy: false, role: 'viewer' }} />,
    );
    expect(owner).toContain('Manage sharing');
    expect(owner).toContain('aria-haspopup="dialog"');
    expect(viewer).not.toContain('Manage sharing');
    expect(viewer).not.toContain('Share</button>');
  });

  it('shows hidden layer scope and size before consent, which starts unchecked and blocked', () => {
    const preview = renderToStaticMarkup(<SharedUploadPreview preview={roomPreview} />);
    expect(preview).toContain('600 × 400 pixels');
    expect(preview).toContain('3, including hidden layers');
    expect(preview).toContain('2.0 KiB');
    const form = renderToStaticMarkup(<ShareProjectForm port={sharedRoomFixture()} busy={false} close={vi.fn()} />);
    expect(form).toContain('type="checkbox"');
    expect(form).toContain('aria-describedby=');
    expect(form).not.toContain('checked=""');
    expect(form).toContain('disabled="">Upload and create');
    expect(form).toContain('Display name');
  });

  it('accepts an invitation without exposing a provider or owner capability field', () => {
    const form = renderToStaticMarkup(<JoinProjectForm port={sharedRoomFixture()} busy={false} close={vi.fn()} />);
    expect(form).toContain('Invitation link');
    expect(form).toContain('autoComplete="off"');
    expect(form).toContain('maxLength="2048"');
    expect(form).not.toContain('Provider URL');
    expect(form).not.toContain('Owner token');
  });

  it('keeps access, storage and rejected-change recovery export-only with explicit local deletion', () => {
    const props = { port: sharedRoomFixture(), busy: false, open: vi.fn(), forget: vi.fn() };
    for (const reason of ['access', 'storage', 'commit'] as const) {
      const output = renderToStaticMarkup(
        <SharedRecoveryRows
          {...props}
          items={[{ id: 'opaque-id', projectName: '<Private>', pendingOperations: 2, reason }]}
        />,
      );
      expect(output).toContain('&lt;Private&gt;');
      expect(output).toContain('Open cached copy for export');
      expect(output).not.toContain('Reconnect and retry changes');
      expect(output).toContain('Forget local shared project');
      expect(output).not.toContain('Delete local copy and pending changes');
    }
    const online = renderToStaticMarkup(
      <SharedRecoveryRows
        {...props}
        items={[{ id: 'network-room', projectName: 'Offline room', pendingOperations: 2, reason: 'network' }]}
      />,
    );
    expect(online).toContain('Reconnect and retry changes');
  });

  it('shows a freshly issued invitation as a copyable value with expiry and single-use scope', () => {
    const output = renderToStaticMarkup(
      <SharedInviteLink
        invite={{
          id: 'opaque',
          role: 'viewer',
          url: 'https://workbench-soft.com/paint/#room=opaque&invite=secret',
          expiresAt: 2000000000000,
        }}
      />,
    );
    expect(output).toContain('Viewer invitation link');
    expect(output).toContain('readOnly=""');
    expect(output).toContain('single-use');
    expect(output).toContain('Copy invitation');
    expect(output).not.toContain('<a ');
  });
});
