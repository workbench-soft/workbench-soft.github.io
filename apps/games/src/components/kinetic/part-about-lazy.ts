import { lazyContent } from './lazy-content.tsx';

/** One on-demand file for both places that explain a part: the library window and the mission strip. */
const file = () => import('./PartAboutWindow.tsx');
export const AboutWindow = lazyContent(async () => (await file()).PartAboutWindow);
export const AboutDetail = lazyContent(async () => (await file()).PartAboutDetail);
