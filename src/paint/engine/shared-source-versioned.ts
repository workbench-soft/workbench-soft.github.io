import { createShareSource } from './share-source.js';
import { captureSharedSource, sharedSourceSummary, type SharedSourceCache } from './shared-source-capture.js';
import {
  captureCorrectedSource,
  correctedSourceSummary,
  hasSourceCorrections,
  type VersionedSourceState,
} from './shared-source-v3.js';

export function createVersionedShareSource(ports: {
  busy: () => boolean;
  local: () => boolean;
  revision: () => unknown;
  settle: () => void;
  id: () => string;
  name: () => string;
  state: () => VersionedSourceState;
  cache: SharedSourceCache;
}) {
  const captureLegacy = () => {
    const state = ports.state();
    if (hasSourceCorrections(state)) throw new Error('Cannot share corrections in a legacy room.');
    return captureSharedSource(state, ports.cache);
  };
  return {
    ...createShareSource({
      ...ports,
      summary(version) {
        const state = ports.state();
        return {
          name: ports.name(),
          width: state.width,
          height: state.height,
          layers: state.layers.length,
          ...(version === 3 ? correctedSourceSummary(state, ports.cache) : sharedSourceSummary(state, ports.cache)),
          ...(version !== 3 && hasSourceCorrections(state) ? { reason: 'unsupported' as const } : {}),
        };
      },
      capture: (version) => (version === 3 ? captureCorrectedSource(ports.state(), ports.cache) : captureLegacy()),
    }),
    captureCurrent: captureLegacy,
  };
}
