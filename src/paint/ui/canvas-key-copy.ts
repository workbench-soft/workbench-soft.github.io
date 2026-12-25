import { browserLocale, paintLanguage, type PaintLanguage } from './paint-language';

type CanvasKeyCopy = { ready: string; started: string; ended: string; cancelled: string };

export const canvasKeyLocales: Record<PaintLanguage, CanvasKeyCopy> = {
  en: {
    ready: 'Target. Arrows move it, Enter clicks or starts a drag.',
    started: 'Drag started. Arrows draw, Enter finishes, Escape cancels.',
    ended: 'Drag finished.',
    cancelled: 'Drag cancelled.',
  },
  ru: {
    ready: 'Прицел. Стрелки двигают его, Enter щёлкает или начинает линию.',
    started: 'Линия начата. Стрелки ведут её, Enter завершает, Escape отменяет.',
    ended: 'Линия завершена.',
    cancelled: 'Линия отменена.',
  },
  de: {
    ready: 'Zielpunkt. Pfeiltasten bewegen ihn, Enter klickt oder beginnt einen Zug.',
    started: 'Zug begonnen. Pfeiltasten ziehen, Enter beendet, Escape bricht ab.',
    ended: 'Zug beendet.',
    cancelled: 'Zug abgebrochen.',
  },
  fr: {
    ready: 'Cible. Les flèches la déplacent, Entrée clique ou commence un tracé.',
    started: 'Tracé commencé. Les flèches dessinent, Entrée termine, Échap annule.',
    ended: 'Tracé terminé.',
    cancelled: 'Tracé annulé.',
  },
  es: {
    ready: 'Punto de mira. Las flechas lo mueven, Intro hace clic o empieza un trazo.',
    started: 'Trazo iniciado. Las flechas dibujan, Intro termina, Escape cancela.',
    ended: 'Trazo terminado.',
    cancelled: 'Trazo cancelado.',
  },
  zh: {
    ready: '目标点。方向键移动，Enter 单击或开始拖动。',
    started: '已开始拖动。方向键绘制，Enter 完成，Escape 取消。',
    ended: '拖动已完成。',
    cancelled: '拖动已取消。',
  },
  ja: {
    ready: 'ターゲット。矢印キーで移動、Enter でクリックまたはドラッグ開始。',
    started: 'ドラッグを開始しました。矢印キーで描画、Enter で完了、Escape でキャンセル。',
    ended: 'ドラッグを完了しました。',
    cancelled: 'ドラッグをキャンセルしました。',
  },
  ko: {
    ready: '대상 지점. 화살표 키로 이동하고 Enter로 클릭하거나 드래그를 시작합니다.',
    started: '드래그를 시작했습니다. 화살표 키로 그리고 Enter로 완료, Escape로 취소합니다.',
    ended: '드래그를 완료했습니다.',
    cancelled: '드래그를 취소했습니다.',
  },
  nb: {
    ready: 'Siktepunkt. Piltastene flytter det, Enter klikker eller starter et drag.',
    started: 'Drag startet. Piltastene tegner, Enter fullfører, Escape avbryter.',
    ended: 'Drag fullført.',
    cancelled: 'Drag avbrutt.',
  },
};

export function canvasKeyCopy(locale = browserLocale()) {
  return canvasKeyLocales[paintLanguage(locale)];
}
