const messages = {
  en: [
    'Bake adjustments',
    'Bake all saved layer adjustments into its pixels? Editable text becomes raster. Undo restores the original.',
    'Flatten the visible composition into one raster layer? All editable layers and corrections become pixels. Undo restores the original.',
    'Show and unlock every layer to bake the composition.',
    'Bake now',
  ],
  ru: [
    'Запечь корректировки',
    'Запечь все сохранённые корректировки слоя в пиксели? Редактируемый текст станет растром. Отмена действия восстановит оригинал.',
    'Объединить видимую композицию в один растровый слой? Все слои и корректировки станут пикселями. Отмена действия восстановит оригинал.',
    'Покажите и разблокируйте все слои для запекания композиции.',
    'Запечь',
  ],
  de: [
    'Korrekturen einrechnen',
    'Alle gespeicherten Ebenenkorrekturen in die Pixel einrechnen? Editierbarer Text wird gerastert. Rückgängig stellt das Original wieder her.',
    'Die sichtbare Komposition auf eine Rasterebene reduzieren? Alle editierbaren Ebenen und Korrekturen werden zu Pixeln. Rückgängig stellt das Original wieder her.',
    'Alle Ebenen einblenden und entsperren, um die Komposition einzurechnen.',
    'Jetzt einrechnen',
  ],
  fr: [
    'Pixelliser les corrections',
    'Intégrer toutes les corrections enregistrées aux pixels du calque ? Le texte modifiable sera pixellisé. Annuler rétablit l’original.',
    'Aplatir la composition visible en un calque bitmap ? Les calques modifiables et corrections deviennent des pixels. Annuler rétablit l’original.',
    'Affichez et déverrouillez tous les calques pour aplatir la composition.',
    'Pixelliser',
  ],
  es: [
    'Rasterizar ajustes',
    '¿Integrar todos los ajustes guardados en los píxeles de la capa? El texto editable se rasteriza. Deshacer restaura el original.',
    '¿Aplanar la composición visible en una capa rasterizada? Las capas editables y ajustes se convierten en píxeles. Deshacer restaura el original.',
    'Muestra y desbloquea todas las capas para aplanar la composición.',
    'Rasterizar ahora',
  ],
  zh: [
    '固化调整',
    '将图层的所有已保存调整固化为像素？可编辑文字将栅格化。撤销可恢复原始内容。',
    '将可见合成图像拼合为一个栅格图层？所有可编辑图层和调整将变成像素。撤销可恢复原始内容。',
    '请显示并解锁所有图层以固化合成图像。',
    '立即固化',
  ],
  ja: [
    '補正を焼き込む',
    '保存済みのレイヤー補正をピクセルに焼き込みますか？編集可能なテキストはラスタライズされます。元に戻す操作で復元できます。',
    '表示中の合成画像を1枚のラスターレイヤーに統合しますか？編集可能なレイヤーと補正はピクセルになります。元に戻す操作で復元できます。',
    '合成画像を焼き込むには全レイヤーを表示し、ロックを解除してください。',
    '焼き込む',
  ],
  ko: [
    '보정 굽기',
    '저장된 모든 레이어 보정을 픽셀에 적용할까요? 편집 가능한 텍스트는 래스터화됩니다. 실행 취소로 원본을 복원합니다.',
    '표시된 합성 이미지를 하나의 래스터 레이어로 합칠까요? 편집 가능한 레이어와 보정이 픽셀로 변환됩니다. 실행 취소로 원본을 복원합니다.',
    '합성 이미지를 굽기 전에 모든 레이어를 표시하고 잠금을 해제하세요.',
    '지금 굽기',
  ],
  nb: [
    'Brenn inn justeringer',
    'Brenne alle lagets lagrede justeringer inn i pikslene? Redigerbar tekst rasteriseres. Angre gjenoppretter originalen.',
    'Slå sammen den synlige komposisjonen til ett rasterlag? Redigerbare lag og justeringer blir piksler. Angre gjenoppretter originalen.',
    'Vis og lås opp alle lag for å brenne inn komposisjonen.',
    'Brenn inn nå',
  ],
} as const;

export function correctionBakeCopy(locale = 'en') {
  const language = locale.toLowerCase().split(/[-_]/)[0];
  const key = language === 'no' ? 'nb' : language;
  const [bake, layer, composition, blocked, confirm] = Object.hasOwn(messages, key)
    ? messages[key as keyof typeof messages]
    : messages.en;
  return { bake, layer, composition, blocked, confirm };
}
