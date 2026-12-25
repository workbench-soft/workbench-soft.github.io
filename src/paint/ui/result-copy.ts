import { browserLocale, paintLanguage, type PaintLanguage } from './paint-language';

type ResultCopy = Record<
  'undone' | 'redone' | 'selected' | 'deselected' | 'deleted' | 'zoom' | 'layer',
  // {0} and {1} hold the numbers of the message.
  string
>;

/** The English texts are what the engine reports, so a change there needs the same change here. */
export const resultLocales: Record<PaintLanguage, ResultCopy> = {
  en: {
    undone: 'Undone. Steps left: {0}',
    redone: 'Redone. Steps left: {0}',
    selected: 'Selection: {0} × {1} px',
    deselected: 'Selection cleared.',
    deleted: 'Selected pixels deleted.',
    zoom: 'Zoom {0}%',
    layer: 'Layer moved to position {0} of {1}',
  },
  ru: {
    undone: 'Отменено. Осталось шагов: {0}',
    redone: 'Повторено. Осталось шагов: {0}',
    selected: 'Выделение: {0} × {1} px',
    deselected: 'Выделение снято.',
    deleted: 'Выделенные пиксели удалены.',
    zoom: 'Масштаб {0}%',
    layer: 'Слой на месте {0} из {1}',
  },
  de: {
    undone: 'Rückgängig gemacht. Verbleibende Schritte: {0}',
    redone: 'Wiederholt. Verbleibende Schritte: {0}',
    selected: 'Auswahl: {0} × {1} px',
    deselected: 'Auswahl aufgehoben.',
    deleted: 'Ausgewählte Pixel gelöscht.',
    zoom: 'Zoomstufe {0} %',
    layer: 'Ebene an Position {0} von {1}',
  },
  fr: {
    undone: 'Annulé. Étapes restantes : {0}',
    redone: 'Rétabli. Étapes restantes : {0}',
    selected: 'Sélection : {0} × {1} px',
    deselected: 'Sélection effacée.',
    deleted: 'Pixels sélectionnés supprimés.',
    zoom: 'Zoom à {0} %',
    layer: 'Calque en position {0} sur {1}',
  },
  es: {
    undone: 'Deshecho. Pasos restantes: {0}',
    redone: 'Rehecho. Pasos restantes: {0}',
    selected: 'Selección: {0} × {1} px',
    deselected: 'Selección quitada.',
    deleted: 'Píxeles seleccionados eliminados.',
    zoom: 'Zoom al {0} %',
    layer: 'Capa en la posición {0} de {1}',
  },
  zh: {
    undone: '已撤销。剩余步骤：{0}',
    redone: '已重做。剩余步骤：{0}',
    selected: '选区：{0} × {1} px',
    deselected: '已取消选区。',
    deleted: '已删除所选像素。',
    zoom: '缩放 {0}%',
    layer: '图层位于第 {0} 位，共 {1} 层',
  },
  ja: {
    undone: '元に戻しました。残りのステップ：{0}',
    redone: 'やり直しました。残りのステップ：{0}',
    selected: '選択範囲：{0} × {1} px',
    deselected: '選択を解除しました。',
    deleted: '選択したピクセルを削除しました。',
    zoom: '表示倍率 {0}%',
    layer: 'レイヤーの位置：{0} / {1}',
  },
  ko: {
    undone: '실행을 취소했습니다. 남은 단계: {0}',
    redone: '다시 실행했습니다. 남은 단계: {0}',
    selected: '선택 영역: {0} × {1} px',
    deselected: '선택을 해제했습니다.',
    deleted: '선택한 픽셀을 삭제했습니다.',
    zoom: '확대/축소 {0}%',
    layer: '레이어 위치: {1}개 중 {0}번째',
  },
  nb: {
    undone: 'Angret. Trinn igjen: {0}',
    redone: 'Gjort om. Trinn igjen: {0}',
    selected: 'Utvalg: {0} × {1} px',
    deselected: 'Utvalget er fjernet.',
    deleted: 'Valgte piksler er slettet.',
    zoom: 'Zoomnivå {0} %',
    layer: 'Laget er på plass {0} av {1}',
  },
};

export function resultCopy(locale = browserLocale()) {
  return resultLocales[paintLanguage(locale)];
}
