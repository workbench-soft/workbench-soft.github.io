import { defineCopy } from './i18n/define.ts';
import { KINETIC_LANGS } from './i18n/lang.ts';

// busy: the room boundary answered 503 with x-kinetic-room-failure: quota (daily write budget, resets 00:00 UTC).
export const offlineWorkshopCopy = defineCopy(
  'offline-workshop',
  {
    busy: 'Room service busy, try after 00:00 UTC.',
    name: 'Offline workshop',
    opening: 'Room server not answering. Opening a workshop on this device…',
    opened:
      'The room server is not answering, so this workshop saves on this device. Place and run parts as usual. When the server is back, open Local projects and choose Publish private copy.',
    failed: 'The room server is not answering and this browser cannot save a local workshop. Reload to try again.',
  },
  {
    ru: {
      busy: 'Сервис комнат перегружен, попробуйте после 00:00 UTC.',
      name: 'Офлайн-мастерская',
      opening: 'Сервер комнаты не отвечает. Открываем мастерскую на этом устройстве…',
      opened:
        'Сервер комнаты не отвечает, поэтому мастерская сохраняется на этом устройстве. Ставьте и запускайте детали как обычно. Когда сервер вернётся, откройте «Локальные проекты» и выберите «Опубликовать закрытую копию».',
      failed: 'Сервер комнаты не отвечает, а браузер не может сохранить локальную мастерскую. Перезагрузите страницу.',
    },
    de: {
      busy: 'Raumdienst ausgelastet, bitte nach 00:00 UTC erneut versuchen.',
      name: 'Offline-Werkstatt',
      opening: 'Raumserver antwortet nicht. Werkstatt auf diesem Gerät wird geöffnet…',
      opened:
        'Der Raumserver antwortet nicht, daher speichert diese Werkstatt auf diesem Gerät. Teile wie gewohnt platzieren und starten. Sobald der Server zurück ist, „Lokale Projekte“ öffnen und „Private Kopie veröffentlichen“ wählen.',
      failed:
        'Der Raumserver antwortet nicht und dieser Browser kann keine lokale Werkstatt speichern. Neu laden, um es erneut zu versuchen.',
    },
    fr: {
      busy: 'Service de salles saturé, réessayez après 00:00 UTC.',
      name: 'Atelier hors ligne',
      opening: 'Le serveur de salle ne répond pas. Ouverture d’un atelier sur cet appareil…',
      opened:
        'Le serveur de salle ne répond pas : cet atelier s’enregistre sur cet appareil. Placez et lancez les pièces comme d’habitude. Quand le serveur revient, ouvrez « Projets locaux » et choisissez « Publier une copie privée ».',
      failed:
        'Le serveur de salle ne répond pas et ce navigateur ne peut pas enregistrer d’atelier local. Rechargez pour réessayer.',
    },
    es: {
      busy: 'Servicio de salas ocupado, inténtalo después de las 00:00 UTC.',
      name: 'Taller sin conexión',
      opening: 'El servidor de la sala no responde. Abriendo un taller en este dispositivo…',
      opened:
        'El servidor de la sala no responde, así que este taller se guarda en este dispositivo. Coloca y pon en marcha piezas como siempre. Cuando vuelva el servidor, abre «Proyectos locales» y elige «Publicar copia privada».',
      failed:
        'El servidor de la sala no responde y este navegador no puede guardar un taller local. Recarga para intentarlo de nuevo.',
    },
    zh: {
      busy: '房间服务繁忙，请在 UTC 00:00 之后再试。',
      name: '离线工坊',
      opening: '房间服务器无响应。正在此设备上打开工坊…',
      opened:
        '房间服务器无响应，因此此工坊保存在本设备上。照常放置并运行零件。服务器恢复后，打开“本地项目”并选择“发布私人副本”。',
      failed: '房间服务器无响应，且此浏览器无法保存本地工坊。请刷新页面重试。',
    },
    ja: {
      busy: 'ルームサービスが混み合っています。UTC 00:00 以降に再度お試しください。',
      name: 'オフライン工房',
      opening: 'ルームサーバーが応答しません。この端末で工房を開いています…',
      opened:
        'ルームサーバーが応答しないため、この工房はこの端末に保存されます。いつも通り部品を置いて動かせます。サーバーが戻ったら「ローカルプロジェクト」を開き、「非公開コピーを公開」を選んでください。',
      failed: 'ルームサーバーが応答せず、このブラウザーではローカル工房を保存できません。再読み込みしてください。',
    },
    ko: {
      busy: '방 서비스가 혼잡합니다. UTC 00:00 이후에 다시 시도하세요.',
      name: '오프라인 작업실',
      opening: '방 서버가 응답하지 않습니다. 이 기기에서 작업실을 여는 중…',
      opened:
        '방 서버가 응답하지 않아 이 작업실은 이 기기에 저장됩니다. 평소처럼 부품을 놓고 실행하세요. 서버가 돌아오면 ‘로컬 프로젝트’를 열고 ‘비공개 사본 게시’를 고르세요.',
      failed: '방 서버가 응답하지 않고 이 브라우저는 로컬 작업실을 저장할 수 없습니다. 새로고침해 다시 시도하세요.',
    },
    nb: {
      busy: 'Romtjenesten er opptatt, prøv igjen etter 00:00 UTC.',
      name: 'Frakoblet verksted',
      opening: 'Romserveren svarer ikke. Åpner et verksted på denne enheten…',
      opened:
        'Romserveren svarer ikke, så dette verkstedet lagres på denne enheten. Plasser og kjør deler som vanlig. Når serveren er tilbake, åpner du «Lokale prosjekter» og velger «Publiser privat kopi».',
      failed: 'Romserveren svarer ikke, og denne nettleseren kan ikke lagre et lokalt verksted. Last inn på nytt.',
    },
  },
);

export const offlineWorkshopLanguages = [...KINETIC_LANGS];
