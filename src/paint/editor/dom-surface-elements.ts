export type SurfaceElements = Record<
  | 'viewport'
  | 'stage'
  | 'rasterSurface'
  | 'selectionHandles'
  | 'transformFrame'
  | 'smartCursor'
  | 'cloneCursor'
  | 'cloneAnchor'
  | 'axisCursor'
  | 'layerList'
  | 'modifierHints'
  | 'cloneState'
  | 'textOptions'
  | 'inpaintOptions'
  | 'smartControls'
  | 'modelCacheList'
  | 'seedvr2Settings',
  HTMLElementTagNameMap['div']
> &
  Record<'image' | 'overlay' | 'upscalePreview', HTMLElementTagNameMap['canvas']> &
  Record<'recoveryPanel' | 'aiDialog' | 'upscaleDialog' | 'exportDialog', HTMLElementTagNameMap['dialog']> &
  Record<'recentList', HTMLElementTagNameMap['ul']> &
  Record<'aiForm' | 'upscaleForm' | 'exportForm', HTMLElementTagNameMap['form']> &
  Record<'aiGeminiOption' | 'seedvr2Option', HTMLElementTagNameMap['option']> &
  Record<'upscaleModelManager', HTMLElementTagNameMap['details']> &
  Record<'modelDownloadProgress' | 'upscaleProgress', HTMLElementTagNameMap['progress']>;
