export type ContentElements = Record<
  | 'recoveryStatus'
  | 'toolGuide'
  | 'canvasHelp'
  | 'smartHelp'
  | 'smartProgress'
  | 'recentMessage'
  | 'aiModeGuide'
  | 'aiStatus'
  | 'modelStorageInfo'
  | 'modelDownloadStatus'
  | 'seedvr2Availability'
  | 'upscaleDimensions'
  | 'upscaleStatus'
  | 'upscalePreviewLabel'
  | 'exportError',
  HTMLElementTagNameMap['p']
> &
  Record<'toolName' | 'recentTitle' | 'aiTitle' | 'upscaleTitle' | 'exportTitle', HTMLElementTagNameMap['h2']> &
  Record<
    | 'colorOption'
    | 'sizeOption'
    | 'opacityOption'
    | 'selectionModeOption'
    | 'selectionFeatherOption'
    | 'brushFeatherOption'
    | 'featherOption'
    | 'strengthOption'
    | 'retouchToneOption'
    | 'toleranceOption'
    | 'moveAutoSelectOption'
    | 'contiguousOption'
    | 'filledOption'
    | 'alignedOption'
    | 'liftColorOption'
    | 'aiBlendField'
    | 'aiPromptField'
    | 'upscaleFactorField'
    | 'exportQualityOption'
    | 'exportBackgroundOption',
    HTMLElementTagNameMap['label']
  > &
  Record<'status' | 'dimensions', HTMLElementTagNameMap['span']>;
