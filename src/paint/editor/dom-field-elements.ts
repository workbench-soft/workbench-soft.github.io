export type FieldElements = Record<
  | 'file'
  | 'layerOpacity'
  | 'layerFile'
  | 'projectFile'
  | 'color'
  | 'size'
  | 'opacity'
  | 'textFont'
  | 'textBold'
  | 'textItalic'
  | 'selectionFeather'
  | 'inpaintFeather'
  | 'brushFeather'
  | 'feather'
  | 'tolerance'
  | 'moveAutoSelect'
  | 'smartX'
  | 'smartY'
  | 'contiguous'
  | 'filled'
  | 'aligned'
  | 'snapEnabled'
  | 'rulersEnabled'
  | 'guidesEnabled'
  | 'snapMargin'
  | 'guidePosition'
  | 'liftFill'
  | 'liftColor'
  | 'recoveryEnabled'
  | 'seedvr2Resolution'
  | 'seedvr2Maximum'
  | 'seedvr2Half'
  | 'exportName'
  | 'exportWidth'
  | 'exportHeight'
  | 'exportLock'
  | 'exportQuality'
  | 'exportTransparent'
  | 'exportBackground',
  HTMLElementTagNameMap['input']
> &
  Record<
    | 'layerBlend'
    | 'selectionMode'
    | 'inpaintMaskMode'
    | 'retouchTone'
    | 'smartMethod'
    | 'guideAxis'
    | 'aiMode'
    | 'aiBlend'
    | 'upscaleModel'
    | 'upscaleFactor'
    | 'exportFormat',
    HTMLElementTagNameMap['select']
  > &
  Record<
    | 'layerOpacityValue'
    | 'sizeValue'
    | 'opacityValue'
    | 'inpaintFeatherValue'
    | 'brushFeatherValue'
    | 'featherValue'
    | 'toleranceValue'
    | 'exportQualityValue',
    HTMLElementTagNameMap['output']
  > &
  Record<'textContent' | 'aiPrompt', HTMLElementTagNameMap['textarea']> &
  Record<'textFonts', HTMLElementTagNameMap['datalist']>;
