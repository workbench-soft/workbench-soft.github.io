// `fetch` returns the spatial determinism report. Each entry picks its own Rapier build first.
import { loadRapier } from '../src/shared/spatial/rapier-load.ts';
import { determinismReport } from '../src/shared/spatial/spatial-determinism-report.ts';

export default {
  async fetch(): Promise<Response> {
    await loadRapier();
    return Response.json(determinismReport());
  },
};
