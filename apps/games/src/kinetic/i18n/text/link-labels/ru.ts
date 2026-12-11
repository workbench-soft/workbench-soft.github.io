import type en from './en.ts';

export default {
  missing: 'Деталь отсутствует',
  hoseOut: 'Шланг ВЫХОД ВОЗДУХА к {name}',
  hoseIn: 'Шланг ВХОД ВОЗДУХА от {name}',
  wireTo: 'Провод к {name}',
  wireFrom: 'Провод от {name}',
  hoistLeft: 'Левый порт подъёмника к {name}',
  hoistRight: 'Правый порт подъёмника к {name}',
  weld: 'Жёсткое соединение с {name}',
  rack: 'Реечный привод к {name}',
  rope: 'Верёвка ({length} px) к {name}',
  gear: 'Шестерня к {name}',
  belt: 'Ремень к {name}',
  spring: 'Пружина к {name}',
  choose: 'Выберите связь, которую нужно удалить.',
} satisfies typeof en;
