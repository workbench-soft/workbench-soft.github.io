// The wasm-bindgen glue ships without types; the Worker uses only these two names.
declare module '@dimforge/rapier3d-deterministic/rapier_wasm3d_bg.js' {
  export function __wbg_set_wasm(exports: WebAssembly.Exports): void;
}
