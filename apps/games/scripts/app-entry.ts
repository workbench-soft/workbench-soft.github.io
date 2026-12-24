// The first page of the Android and iOS apps. Capacitor also serves it for each address without a file
// extension, so a link to /games/clue-duel/ lands here and goes on to the page in that folder.
type Address = Pick<Location, 'pathname' | 'search' | 'hash'>;

/** The bundled page an app address stands for. The entry page runs this function as text, so it uses no imports. */
export function appPage({ pathname, search, hash }: Address): string {
  const start = pathname === '/' || pathname === '/index.html';
  return (start ? '/games/index.html' : pathname.replace(/\/?$/, '/index.html')) + search + hash;
}

export const appEntry = `<!doctype html><meta charset="utf-8"><title>Workbench Games</title>
<script>location.replace((${appPage.toString()})(location));</script>
`;
