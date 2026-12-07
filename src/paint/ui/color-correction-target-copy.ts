const targets = {
  en: [
    'Active layer / selection',
    'Whole visible composition',
    'Composition preview',
    'Adjust the visible composition without changing any source layer pixels.',
  ],
  ru: [
    'Активный слой / выделение',
    'Вся видимая композиция',
    'Предпросмотр композиции',
    'Настройте видимую композицию без изменения исходных пикселей слоёв.',
  ],
  de: [
    'Aktive Ebene / Auswahl',
    'Gesamte sichtbare Komposition',
    'Kompositionsvorschau',
    'Passe die sichtbare Komposition an, ohne die Originalpixel der Ebenen zu ändern.',
  ],
  fr: [
    'Calque actif / sélection',
    'Composition visible entière',
    'Aperçu de la composition',
    'Ajustez la composition visible sans modifier les pixels des calques sources.',
  ],
  es: [
    'Capa activa / selección',
    'Composición visible completa',
    'Vista previa de la composición',
    'Ajusta la composición visible sin cambiar los píxeles originales de las capas.',
  ],
  zh: ['活动图层 / 选区', '整个可见合成图像', '合成图像预览', '调整可见合成图像，而不更改源图层的像素。'],
  ja: [
    'アクティブレイヤー / 選択範囲',
    '表示中の合成画像全体',
    '合成画像のプレビュー',
    '元のレイヤーのピクセルを変更せずに、表示中の合成画像を調整します。',
  ],
  ko: [
    '활성 레이어 / 선택 영역',
    '전체 표시 합성 이미지',
    '합성 이미지 미리보기',
    '원본 레이어의 픽셀을 변경하지 않고 표시된 합성 이미지를 조정합니다.',
  ],
  nb: [
    'Aktivt lag / utvalg',
    'Hele den synlige komposisjonen',
    'Forhåndsvisning av komposisjon',
    'Juster den synlige komposisjonen uten å endre lagenes originalpiksler.',
  ],
} as const;

export function correctionTargetCopy(locale = 'en') {
  const language = locale.toLowerCase().split(/[-_]/)[0];
  const key = language === 'no' ? 'nb' : language;
  const [layer, composition, preview, description] = Object.hasOwn(targets, key)
    ? targets[key as keyof typeof targets]
    : targets.en;
  return { layer, composition, preview, description };
}
