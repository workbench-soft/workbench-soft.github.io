import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import type { Page, Worker } from 'playwright';
import { nativeBrowserState, waitNativeWindow } from './kinetic-a11y-native.ts';
import { accessibilityDirectory, saveAccessibilityEvidence, viewportEvidence } from './kinetic-a11y-evidence.ts';

export function nativeWindowKeys(keys: string[]) {
  const window = execFileSync('xdotool', ['getactivewindow'], { encoding: 'utf8' }).trim();
  assert.match(window, /^\d+$/);
  const chrome = execFileSync('xdotool', ['search', '--onlyvisible', '--class', 'chromium'], { encoding: 'utf8' });
  assert.ok(chrome.trim().split('\n').includes(window), 'Native input targets the isolated Chromium window');
  execFileSync('xdotool', ['windowactivate', '--sync', window]);
  execFileSync('xdotool', ['windowfocus', '--sync', window]);
  execFileSync('xdotool', ['key', '--clearmodifiers', ...keys]);
}

export async function nativeWindowTransition(worker: Worker, state: 'normal' | 'fullscreen') {
  nativeWindowKeys(['F11']);
  try {
    return { observed: await waitNativeWindow(worker, state), mechanism: 'F11' };
  } catch (error) {
    await nativeBrowserState(worker, { windowState: state });
    return {
      observed: await waitNativeWindow(worker, state),
      mechanism: 'chrome.windows.update',
      shortcutError: String(error),
    };
  }
}

export async function nativeWindowEvidence(page: Page, worker: Worker, name: string) {
  assert.match(name, /^[a-z0-9-]+$/);
  const active = execFileSync('xdotool', ['getactivewindow'], { encoding: 'utf8' }).trim();
  const focus = execFileSync('xdotool', ['getwindowfocus'], { encoding: 'utf8' }).trim();
  const state = execFileSync('xprop', ['-id', active, '_NET_WM_STATE', 'WM_CLASS'], { encoding: 'utf8' });
  // The root is the harness's private Xvfb display, containing only its disposable browser.
  execFileSync('import', ['-window', 'root', join(accessibilityDirectory, name + '-desktop.png')]);
  await saveAccessibilityEvidence(name + '-window', {
    active,
    focus,
    state,
    native: await nativeBrowserState(worker),
    viewport: await viewportEvidence(page),
  });
}
