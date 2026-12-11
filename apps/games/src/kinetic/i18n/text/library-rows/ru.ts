import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  families: {
    balls: 'Шары',
    planks: 'Доски и рельсы',
    blocks: 'Блоки и грузы',
    motors: 'Моторы и приводы',
    linkages: 'Механические связи',
    electricity: 'Электричество',
    air: 'Воздух и магниты',
    targets: 'Цели и контейнеры',
    toys: 'Игрушки',
  },
  notInMission: 'Нет в этой миссии',
  left: forms('Осталась {n}', 'Осталось {n}', 'Осталось {n}', 'Осталось {n}'),
  sceneLimit: 'Достигнут предел сцены',
  dragCancelled: 'Перетаскивание отменено: мастерская или предпросмотр изменились.',
} satisfies typeof en;
