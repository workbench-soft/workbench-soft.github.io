import { beforeEach, describe, expect, it, vi } from 'vitest';

type Press = (event: { canGoBack: boolean }) => void;
const app = vi.hoisted(() => ({ press: (() => {}) as Press, exitApp: vi.fn<() => Promise<void>>(async () => {}) }));
vi.mock('@capacitor/app', () => ({
  App: { exitApp: app.exitApp, addListener: async (_: string, listener: Press) => void (app.press = listener) },
}));

const { followBackButton } = await import('./back-button.ts');
const back = vi.fn<() => void>();
const replace = vi.fn<(url: string) => void>();

async function press(pathname: string, canGoBack: boolean, lang = 'en') {
  vi.stubGlobal('location', { pathname, replace });
  vi.stubGlobal('document', { documentElement: { lang } });
  await followBackButton();
  app.press({ canGoBack });
}

describe('Android Back', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('Capacitor', { isNativePlatform: () => true });
    vi.stubGlobal('history', { back });
  });

  it('goes home from a room that started the app', async () => {
    await press('/games/room/index.html', false);
    expect(replace).toHaveBeenCalledWith('/games/');
    await press('/games/room/index.html', false, 'ru');
    expect(replace).toHaveBeenCalledWith('/games/ru/');
    expect(app.exitApp).not.toHaveBeenCalled();
  });

  it('goes back a page where there is one', async () => {
    await press('/games/clue-duel/index.html', true);
    expect(back).toHaveBeenCalledTimes(1);
    expect(replace).not.toHaveBeenCalled();
  });

  it('closes the app from the home page, also after other pages', async () => {
    for (const home of ['/games/index.html', '/games/', '/games/ru/index.html']) await press(home, true);
    expect(app.exitApp).toHaveBeenCalledTimes(3);
    expect(back).not.toHaveBeenCalled();
  });
});
