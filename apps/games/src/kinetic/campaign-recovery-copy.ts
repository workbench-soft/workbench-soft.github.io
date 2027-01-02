import { defineCopy } from './i18n/define.ts';

export const recoveryCopy = defineCopy(
  'kinetic.campaign-recovery',
  {
    ask: 'Room access denied. Open this mission on this device? Your local draft will open if available. Otherwise you start from scratch. Room changes will not transfer.',
  },
  {
    ru: {
      ask: 'Нет доступа к комнате. Открыть миссию на этом устройстве? Если есть локальный черновик, он откроется. Иначе миссия начнётся сначала. Изменения из комнаты не перенесутся.',
    },
    de: {
      ask: 'Kein Raumzugriff. Mission auf diesem Gerät öffnen? Ein lokaler Entwurf wird geöffnet, falls vorhanden. Sonst beginnst du von vorn. Änderungen aus dem Raum werden nicht übernommen.',
    },
    fr: {
      ask: 'Accès à la salle refusé. Ouvrir la mission sur cet appareil ? Le brouillon local sera ouvert si disponible. Sinon vous recommencerez au début. Les modifications de la salle ne seront pas transférées.',
    },
    es: {
      ask: 'Acceso denegado. ¿Abrir la misión en este dispositivo? Se abrirá el borrador local si existe. Si no, empezarás de cero. Los cambios de la sala no se transferirán.',
    },
    zh: {
      ask: '无法进入房间。要在此设备上打开任务吗？如有本地草稿，将打开草稿，否则将重新开始。房间中的更改不会转移。',
    },
    ja: {
      ask: 'ルームに入れません。この端末でミッションを開きますか？下書きがあれば開き、なければ最初から始めます。ルームの変更は引き継がれません。',
    },
    ko: {
      ask: '방에 들어갈 수 없습니다. 이 기기에서 미션을 열까요? 저장된 초안이 있으면 열고, 없으면 처음부터 시작합니다. 방의 변경 사항은 반영되지 않습니다.',
    },
    nb: {
      ask: 'Ingen tilgang til rommet. Åpne oppdraget på denne enheten? Et lokalt utkast åpnes hvis det finnes. Ellers starter du på nytt. Endringer fra rommet overføres ikke.',
    },
  },
);
