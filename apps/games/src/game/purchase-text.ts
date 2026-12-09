// The texts of the Remove ads restore button, in the 9 app languages.
import { lang } from './i18n.ts';
import type { Lang } from '../shared/protocol.ts';

type PurchaseKey = 'restore' | 'restoring' | 'restored' | 'none' | 'failed';

export const PURCHASE_TEXT: Record<Lang, Record<PurchaseKey, string>> = {
  en: {
    restore: 'Restore purchase',
    restoring: 'Checking your purchases…',
    restored: 'Purchase restored. The ads are gone.',
    none: 'No Remove ads purchase on this account.',
    failed: 'The store did not answer. Try again.',
  },
  ru: {
    restore: 'Восстановить покупку',
    restoring: 'Проверяем покупки…',
    restored: 'Покупка восстановлена. Рекламы больше нет.',
    none: 'На этом аккаунте нет покупки «Убрать рекламу».',
    failed: 'Магазин не ответил. Попробуйте ещё раз.',
  },
  de: {
    restore: 'Kauf wiederherstellen',
    restoring: 'Käufe werden geprüft…',
    restored: 'Kauf wiederhergestellt. Die Werbung ist weg.',
    none: 'Kein Kauf von „Werbung entfernen“ auf diesem Konto.',
    failed: 'Der Store hat nicht geantwortet. Versuch es noch einmal.',
  },
  fr: {
    restore: 'Restaurer l’achat',
    restoring: 'Vérification des achats…',
    restored: 'Achat restauré. Les pubs ont disparu.',
    none: 'Aucun achat « Retirer les pubs » sur ce compte.',
    failed: 'La boutique n’a pas répondu. Réessaie.',
  },
  es: {
    restore: 'Restaurar compra',
    restoring: 'Comprobando tus compras…',
    restored: 'Compra restaurada. Ya no hay anuncios.',
    none: 'Esta cuenta no tiene la compra «Quitar anuncios».',
    failed: 'La tienda no respondió. Inténtalo de nuevo.',
  },
  zh: {
    restore: '恢复购买',
    restoring: '正在检查你的购买…',
    restored: '已恢复购买，广告已移除。',
    none: '此账户没有“移除广告”的购买记录。',
    failed: '商店没有响应，请重试。',
  },
  ja: {
    restore: '購入を復元',
    restoring: '購入を確認しています…',
    restored: '購入を復元しました。広告は表示されません。',
    none: 'このアカウントに「広告を削除」の購入はありません。',
    failed: 'ストアから応答がありません。もう一度お試しください。',
  },
  ko: {
    restore: '구매 복원',
    restoring: '구매 내역을 확인하는 중…',
    restored: '구매를 복원했습니다. 광고가 사라졌습니다.',
    none: '이 계정에는 ‘광고 제거’ 구매가 없습니다.',
    failed: '스토어가 응답하지 않습니다. 다시 시도하세요.',
  },
  nb: {
    restore: 'Gjenopprett kjøp',
    restoring: 'Sjekker kjøpene dine…',
    restored: 'Kjøpet er gjenopprettet. Reklamen er borte.',
    none: 'Ingen kjøp av «Fjern reklame» på denne kontoen.',
    failed: 'Butikken svarte ikke. Prøv igjen.',
  },
};

export const purchaseText = (key: PurchaseKey): string => PURCHASE_TEXT[lang.value][key];
