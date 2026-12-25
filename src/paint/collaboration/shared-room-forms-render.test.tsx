import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderDocument } from '../../test/accessibility';
import { ShareProjectForm } from '../ui/ShareProjectForm';
import { JoinProjectForm } from '../ui/JoinProjectForm';
import { SharedUploadPreview } from '../ui/SharedUploadPreview';
import { roomPreview, sharedRoomFixture } from './shared-room-fixture';

describe('upload preview', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(<SharedUploadPreview preview={roomPreview} />);
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('shows hidden layer scope and size before consent', () => {
    expect(html).toContain('600 × 400 pixels');
    expect(html).toContain('3, including hidden layers');
    expect(html).toContain('2.0 KiB');
  });
});

describe('share form before consent', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(<ShareProjectForm port={sharedRoomFixture()} busy={false} close={vi.fn()} />);
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('starts unchecked and blocked', () => {
    expect(html).toContain('type="checkbox"');
    expect(html).toContain('aria-describedby=');
    expect(html).not.toContain('checked=""');
    expect(html).toMatch(/<button[^>]* disabled=""[^>]*><span[^>]*>Upload and create/);
    expect(html).toContain('Display name');
  });
});

describe('join form', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(<JoinProjectForm port={sharedRoomFixture()} busy={false} close={vi.fn()} />);
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('accepts an invitation without exposing a provider or owner capability field', () => {
    expect(html).toContain('Invitation link');
    expect(html).toContain('autoComplete="off"');
    expect(html).toContain('maxLength="2048"');
    expect(html).not.toContain('Provider URL');
    expect(html).not.toContain('Owner token');
  });
});
