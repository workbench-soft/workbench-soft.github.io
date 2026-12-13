import type { PartTerms } from '../../../part-terms-copy.ts';

export default {
  parameters: {
    delayTicks: 'Задержка (60 тиков = 1 секунда)',
    switchOn: 'Начальное положение выключателя',
    driveSpeed: 'Скорость привода (rad/s)',
    driveTorque: 'Максимальный момент (N m)',
    springFrequency: 'Частота пружины (Hz)',
    springDamping: 'Коэффициент демпфирования пружины',
    slideTravel: 'Максимальный ход (px)',
    slideSpeed: 'Скорость хода (px/s)',
    slideForce: 'Максимальная сила (N)',
    winchSpeed: 'Скорость троса (px/s)',
    winchForce: 'Максимальная сила тяги (N)',
    winchMinimum: 'Минимальная длина троса (px)',
    clutchTorque: 'Максимальный момент муфты на ремень (N m)',
  },
  materials: {
    Brass: 'Латунь',
    Wood: 'Дерево',
    Glass: 'Стекло',
    Steel: 'Сталь',
    Rubber: 'Резина',
    Cork: 'Пробка',
    Iron: 'Железо',
    Brick: 'Кирпич',
    Foam: 'Поролон',
    Ice: 'Лёд',
    Felt: 'Войлок',
  },
} satisfies PartTerms;
