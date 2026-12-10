import type en from './en.ts';

export default {
  cannon: 'Пушка',
  toyGun: 'Игрушечный пистолет',
  springGlove: 'Перчатка на пружине',
  latchHammer: 'Молоток на защёлке',
  cannonDetail: 'Стреляет тяжёлым ядром, когда огонь касается запала или приходит HIGH. При выстреле откатывается.',
  toyGunDetail: 'Стреляет шариком, когда верёвка на спуске натягивается.',
  springGloveDetail: 'Бьёт вперёд на HIGH и возвращается на LOW. Всё, во что попала, считается задетым.',
  latchHammerDetail: 'Держится на защёлке. HIGH отпускает его, и он бьёт по тому, что внизу.',
  launchSpeed: 'Скорость вылета',
  launchAngle: 'Угол подъёма',
} satisfies typeof en;
