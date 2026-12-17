import { defineCopy } from './i18n/define.ts';

export const runEndCopy = defineCopy(
  'run-end',
  {
    settled: 'The machine has stopped moving before completing the objective.',
    fallen: 'All moving parts fell below the construction area.',
  },
  {
    ru: {
      settled: 'Механизм остановился, не выполнив цель.',
      fallen: 'Все подвижные детали упали ниже области постройки.',
    },
    de: {
      settled: 'Die Maschine steht still, bevor das Ziel erreicht wurde.',
      fallen: 'Alle beweglichen Teile sind unter den Baubereich gefallen.',
    },
    fr: {
      settled: 'La machine s’est immobilisée avant d’atteindre l’objectif.',
      fallen: 'Toutes les pièces mobiles sont tombées sous la zone de construction.',
    },
    es: {
      settled: 'La máquina se ha detenido antes de cumplir el objetivo.',
      fallen: 'Todas las piezas móviles cayeron por debajo de la zona de construcción.',
    },
    zh: {
      settled: '机器在完成目标之前停止了运动。',
      fallen: '所有活动部件都掉到了建造区域下方。',
    },
    ja: {
      settled: '目標を達成する前に装置が停止しました。',
      fallen: 'すべての可動部品が建設エリアの下に落ちました。',
    },
    ko: {
      settled: '목표를 달성하기 전에 장치가 멈췄습니다.',
      fallen: '모든 움직이는 부품이 건설 영역 아래로 떨어졌습니다.',
    },
    nb: {
      settled: 'Maskinen stoppet før målet var nådd.',
      fallen: 'Alle bevegelige deler falt nedenfor byggeområdet.',
    },
  },
);
