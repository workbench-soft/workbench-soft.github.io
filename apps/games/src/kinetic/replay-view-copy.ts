import { defineCopy } from './i18n/define.ts';

/** Replay preview drawing and studio loading errors that reach the screen as they are. */
export const replayViewCopy = defineCopy(
  'replay.view',
  {
    drawFailed: 'Preview could not be drawn.',
    noCanvas: 'Canvas preview is unavailable. You can still export this replay.',
    studioFailed: 'Replay studio could not load. Reconnect and try again.',
  },
  {
    ru: {
      drawFailed: 'Не удалось нарисовать предпросмотр.',
      noCanvas: 'Предпросмотр на холсте недоступен. Повтор всё равно можно экспортировать.',
      studioFailed: 'Студия повторов не загрузилась. Переподключитесь и попробуйте снова.',
    },
    de: {
      drawFailed: 'Die Vorschau konnte nicht gezeichnet werden.',
      noCanvas: 'Die Canvas-Vorschau ist nicht verfügbar. Du kannst diese Wiederholung trotzdem exportieren.',
      studioFailed: 'Das Wiederholungsstudio konnte nicht laden. Verbinde dich neu und versuche es erneut.',
    },
    fr: {
      drawFailed: 'Impossible de dessiner l’aperçu.',
      noCanvas: 'L’aperçu sur canevas est indisponible. Vous pouvez quand même exporter cette rediffusion.',
      studioFailed: 'Le studio de rediffusion n’a pas pu se charger. Reconnectez-vous et réessayez.',
    },
    es: {
      drawFailed: 'No se pudo dibujar la vista previa.',
      noCanvas: 'La vista previa en lienzo no está disponible. Aun así puedes exportar esta repetición.',
      studioFailed: 'El estudio de repeticiones no se pudo cargar. Vuelve a conectarte e inténtalo de nuevo.',
    },
    zh: {
      drawFailed: '无法绘制预览。',
      noCanvas: '画布预览不可用。你仍然可以导出这段回放。',
      studioFailed: '回放工作室无法加载。请重新连接后再试。',
    },
    ja: {
      drawFailed: 'プレビューを描画できませんでした。',
      noCanvas: 'キャンバスのプレビューを使えません。このリプレイの書き出しはできます。',
      studioFailed: 'リプレイスタジオを読み込めませんでした。再接続してもう一度試してください。',
    },
    ko: {
      drawFailed: '미리보기를 그리지 못했습니다.',
      noCanvas: '캔버스 미리보기를 쓸 수 없습니다. 그래도 이 리플레이는 내보낼 수 있습니다.',
      studioFailed: '리플레이 스튜디오를 불러오지 못했습니다. 다시 연결한 뒤 다시 시도하세요.',
    },
    nb: {
      drawFailed: 'Forhåndsvisningen kunne ikke tegnes.',
      noCanvas: 'Forhåndsvisning på lerret er ikke tilgjengelig. Du kan fortsatt eksportere denne reprisen.',
      studioFailed: 'Reprisestudioet kunne ikke lastes. Koble til på nytt og prøv igjen.',
    },
  },
);
