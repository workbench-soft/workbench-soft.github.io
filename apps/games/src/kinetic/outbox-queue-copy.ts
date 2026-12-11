import { defineCopy } from './i18n/define.ts';
import { forms } from './i18n/count-text.ts';

// queued: the save status count of design edits waiting in the local outbox.
// ambiguous: a waiting edit older than the room's receipt horizon after a reconnect.
// dependent: a waiting edit queued behind one the room refused.
export const outboxQueueCopy = defineCopy(
  'outbox-queue',
  {
    queued: forms('{n} edit waiting to send.', '{n} edits waiting to send.'),
    full: 'Too many edits are waiting to send. Wait for them to save, then try again.',
    ambiguous:
      'The room no longer remembers whether an edit was saved. It was kept as a draft: check the workshop before you try it again.',
    dependent: 'Kept as a draft because an earlier edit in the queue was not saved.',
  },
  {
    ru: {
      queued: forms(
        '{n} правка ждёт отправки.',
        '{n} правки ждут отправки.',
        '{n} правки ждут отправки.',
        '{n} правок ждут отправки.',
      ),
      full: 'Слишком много правок ждут отправки. Дождитесь сохранения и попробуйте снова.',
      ambiguous:
        'Комната уже не помнит, сохранилась ли правка. Она сохранена как черновик: проверьте мастерскую, прежде чем повторить.',
      dependent: 'Сохранено как черновик, потому что более ранняя правка в очереди не сохранилась.',
    },
    de: {
      queued: forms('{n} Änderung wartet auf das Senden.', '{n} Änderungen warten auf das Senden.'),
      full: 'Zu viele Änderungen warten auf das Senden. Warte, bis sie gespeichert sind, und versuche es erneut.',
      ambiguous:
        'Der Raum weiß nicht mehr, ob eine Änderung gespeichert wurde. Sie bleibt als Entwurf: Prüfe die Werkstatt, bevor du es erneut versuchst.',
      dependent: 'Als Entwurf behalten, weil eine frühere Änderung in der Warteschlange nicht gespeichert wurde.',
    },
    fr: {
      queued: forms('{n} modification en attente d’envoi.', '{n} modifications en attente d’envoi.'),
      full: 'Trop de modifications attendent l’envoi. Attends qu’elles soient enregistrées, puis réessaie.',
      ambiguous:
        'La salle ne sait plus si une modification a été enregistrée. Elle est gardée comme brouillon : vérifie l’atelier avant de réessayer.',
      dependent: 'Gardée comme brouillon, car une modification précédente de la file n’a pas été enregistrée.',
    },
    es: {
      queued: forms('{n} cambio pendiente de enviar.', '{n} cambios pendientes de enviar.'),
      full: 'Hay demasiados cambios pendientes de enviar. Espera a que se guarden y vuelve a intentarlo.',
      ambiguous:
        'La sala ya no recuerda si un cambio se guardó. Se conserva como borrador: revisa el taller antes de intentarlo de nuevo.',
      dependent: 'Se conserva como borrador porque un cambio anterior de la cola no se guardó.',
    },
    zh: {
      queued: forms('{n} 项修改等待发送。', '{n} 项修改等待发送。'),
      full: '等待发送的修改过多。请等它们保存后再试。',
      ambiguous: '房间已无法确认某项修改是否已保存。它已保留为草稿：请先检查工作台再重试。',
      dependent: '已保留为草稿，因为队列中较早的一项修改未能保存。',
    },
    ja: {
      queued: forms('{n} 件の変更が送信待ちです。', '{n} 件の変更が送信待ちです。'),
      full: '送信待ちの変更が多すぎます。保存されるまで待ってから、もう一度試してください。',
      ambiguous:
        'ルームは変更が保存されたかどうかを覚えていません。下書きとして残しました。もう一度試す前に作業台を確認してください。',
      dependent: 'キュー内の前の変更が保存されなかったため、下書きとして残しました。',
    },
    ko: {
      queued: forms('변경 {n}개가 전송을 기다리고 있습니다.', '변경 {n}개가 전송을 기다리고 있습니다.'),
      full: '전송을 기다리는 변경이 너무 많습니다. 저장될 때까지 기다린 뒤 다시 시도하세요.',
      ambiguous:
        '방이 변경 저장 여부를 더 이상 기억하지 못합니다. 초안으로 보관했으니 다시 시도하기 전에 작업대를 확인하세요.',
      dependent: '대기열의 앞선 변경이 저장되지 않아 초안으로 보관했습니다.',
    },
    nb: {
      queued: forms('{n} endring venter på å bli sendt.', '{n} endringer venter på å bli sendt.'),
      full: 'For mange endringer venter på å bli sendt. Vent til de er lagret, og prøv igjen.',
      ambiguous:
        'Rommet husker ikke lenger om en endring ble lagret. Den er beholdt som utkast: sjekk verkstedet før du prøver igjen.',
      dependent: 'Beholdt som utkast fordi en tidligere endring i køen ikke ble lagret.',
    },
  },
);
