// The browser bundle of the determinism report, on the base64 Rapier build.
import { chooseCompatRapier } from '../src/shared/spatial/rapier-compat.ts';
import handler from './kinetic-spatial-determinism-handler.ts';

chooseCompatRapier();
export default handler;
