import { defineCopy } from './i18n/define.ts';

// limit: the Worker answered 429 to a new private room or fork from this network (worker/machine-room-ingress.ts).
export const privateRoomLimitCopy = defineCopy(
  'private-room-limit',
  { limit: 'Too many new rooms from this network. Try again in a minute.' },
  {
    ru: { limit: 'Из этой сети создано слишком много комнат. Попробуйте через минуту.' },
    de: { limit: 'Zu viele neue Räume aus diesem Netzwerk. In einer Minute erneut versuchen.' },
    fr: { limit: 'Trop de nouvelles salles depuis ce réseau. Réessayez dans une minute.' },
    es: { limit: 'Demasiadas salas nuevas desde esta red. Inténtalo de nuevo en un minuto.' },
    zh: { limit: '此网络创建的新房间过多。请一分钟后再试。' },
    ja: { limit: 'このネットワークから作成された新しいルームが多すぎます。1 分後にもう一度お試しください。' },
    ko: { limit: '이 네트워크에서 새 방을 너무 많이 만들었습니다. 1분 후에 다시 시도하세요.' },
    nb: { limit: 'For mange nye rom fra dette nettverket. Prøv igjen om et minutt.' },
  },
);
