import { defineCopy } from './i18n/define.ts';

// Inspector summary for the gravity release latch.
export const latchCopy = defineCopy(
  'release-latch',
  { gravityLatch: 'Gravity latch · held until HIGH release · rearm on Reset' },
  {
    ru: { gravityLatch: 'Гравитационная защёлка · держит до сигнала HIGH · взводится при сбросе' },
    de: { gravityLatch: 'Schwerkraftriegel · hält bis zur HIGH-Auslösung · spannt beim Zurücksetzen' },
    fr: { gravityLatch: 'Loquet à gravité · tient jusqu’au signal HIGH · réarmé à la réinitialisation' },
    es: { gravityLatch: 'Pestillo por gravedad · sujeta hasta la señal HIGH · se rearma al reiniciar' },
    zh: { gravityLatch: '重力闩锁 · 收到 HIGH 释放前保持 · 重置时复位' },
    ja: { gravityLatch: '重力ラッチ · HIGH で解放 · リセットで再装填' },
    ko: { gravityLatch: '중력 걸쇠 · HIGH 해제 신호까지 고정 · 초기화 시 재장전' },
    nb: { gravityLatch: 'Tyngdekraftlås · holder til HIGH-utløsning · spennes ved tilbakestilling' },
  },
);
