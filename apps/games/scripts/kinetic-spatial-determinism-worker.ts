// The workerd bundle of the determinism report, on the precompiled Rapier build.
import { chooseWorkerdRapier } from '../worker/rapier-workerd-loader.ts';
import handler from './kinetic-spatial-determinism-handler.ts';

chooseWorkerdRapier();
export default handler;
