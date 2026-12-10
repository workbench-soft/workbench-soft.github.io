// workerd refuses to compile wasm from bytes at run time, so the base64 compat build can't start here.
// The Worker uses the same Rapier release with its .wasm precompiled at upload, then a sync instance.
import * as RAPIER from '@dimforge/rapier3d-deterministic';
import * as glue from '@dimforge/rapier3d-deterministic/rapier_wasm3d_bg.js';
import wasm from '@dimforge/rapier3d-deterministic/rapier_wasm3d_bg.wasm';
import type { RapierApi } from '../src/shared/spatial/rapier-load.ts';

const instance = new WebAssembly.Instance(wasm, {
  './rapier_wasm3d_bg.js': glue as unknown as WebAssembly.ModuleImports,
});
glue.__wbg_set_wasm(instance.exports);

export default { ...RAPIER, init: async () => {} } as unknown as RapierApi;
