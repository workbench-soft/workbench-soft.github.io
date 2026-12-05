import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';

const hooks = vi.hoisted(() => ({
  launch: vi.fn<(options: unknown) => Promise<object>>(async () => ({})),
  configure: vi.fn<(browser: unknown, origin: string, localTLS: boolean) => void>(),
}));
vi.mock('playwright', () => ({
  chromium: { launch: hooks.launch },
  firefox: { launch: hooks.launch },
  webkit: { launch: hooks.launch },
}));
vi.mock('./kinetic-audio-context.ts', () => ({ configureAudioContexts: hooks.configure }));
import { audioBrowser } from './kinetic-audio-browser.ts';

const certificate = fileURLToPath(new URL('./fixtures/kinetic-audio-local-cert.pem', import.meta.url));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe('Audio fixture certificate launch boundary', () => {
  it.each([undefined, ''])('rejects missing Chromium fixture certificate %s before launch', async (value) => {
    vi.stubEnv('KINETIC_AUDIO_TLS_CERT', value);
    await expect(audioBrowser('chromium', 'https://127.0.0.1:8787')).rejects.toThrow('requires KINETIC_AUDIO_TLS_CERT');
    expect(hooks.launch).not.toHaveBeenCalled();
    expect(hooks.configure).not.toHaveBeenCalled();
  });
  it('keeps local Chromium HTTP available without a certificate', async () => {
    vi.stubEnv('KINETIC_AUDIO_TLS_CERT', undefined);
    await audioBrowser('chromium', 'http://127.0.0.1:8787');
    expect(hooks.launch).toHaveBeenCalledWith({ args: ['--enable-unsafe-swiftshader'] });
    expect(hooks.configure).toHaveBeenCalledWith({}, 'http://127.0.0.1:8787', false);
  });
  it('keeps Chromium context verification enabled with only the exact-key exception', async () => {
    vi.stubEnv('KINETIC_AUDIO_TLS_CERT', certificate);
    await audioBrowser('chromium', 'https://127.0.0.1:8787');
    expect(hooks.launch).toHaveBeenCalledWith({
      args: [
        '--enable-unsafe-swiftshader',
        '--ignore-certificate-errors-spki-list=DyHdHQ5TZxn98QFyFHPMVDdtLuo1PatIoNV3oFkVnFM=',
      ],
    });
    expect(hooks.configure).toHaveBeenCalledWith({}, 'https://127.0.0.1:8787', false);
  });
  it.each(['firefox', 'webkit'])('retains the fresh loopback context handling for %s', async (name) => {
    vi.stubEnv('KINETIC_AUDIO_TLS_CERT', certificate);
    await audioBrowser(name, 'https://127.0.0.1:8787');
    expect(hooks.launch.mock.calls[0]).not.toContainEqual(expect.objectContaining({ args: expect.anything() }));
    expect(hooks.configure).toHaveBeenCalledWith({}, 'https://127.0.0.1:8787', true);
  });
  it.each(['firefox', 'webkit'])('keeps %s local HTTPS available without a Chromium pin', async (name) => {
    vi.stubEnv('KINETIC_AUDIO_TLS_CERT', undefined);
    await audioBrowser(name, 'https://127.0.0.1:8787');
    expect(hooks.launch).toHaveBeenCalledOnce();
    expect(hooks.configure).toHaveBeenCalledWith({}, 'https://127.0.0.1:8787', true);
  });
  it.each(['chromium', 'firefox', 'webkit'])(
    'rejects a fixture certificate on a %s release before launch',
    async (name) => {
      vi.stubEnv('KINETIC_AUDIO_TLS_CERT', certificate);
      await expect(audioBrowser(name, 'https://games.workbench-soft.com', 'a'.repeat(40))).rejects.toThrow('release');
      expect(hooks.launch).not.toHaveBeenCalled();
    },
  );
  it('keeps production Chromium strict without any certificate exception', async () => {
    vi.stubEnv('KINETIC_AUDIO_TLS_CERT', '');
    await audioBrowser('chromium', 'https://games.workbench-soft.com', 'a'.repeat(40));
    expect(hooks.launch).toHaveBeenCalledWith({ args: ['--enable-unsafe-swiftshader'] });
    expect(hooks.configure).toHaveBeenCalledWith({}, 'https://games.workbench-soft.com', false);
  });
});
