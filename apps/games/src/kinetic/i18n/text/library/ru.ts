import type { LibraryText } from './en.ts';

/** Russian text for `library-copy.ts`. */
export default {
  lessonParts: 'Это детали из вашего текущего урока.',
  showAll: {
    one: 'Показать все {n} деталь',
    few: 'Показать все {n} детали',
    many: 'Показать все {n} деталей',
    other: 'Показать все {n} детали',
  },
  availableOnly: 'Только доступные',
  showUnavailable: 'Показать недоступные детали',
  findOrFilter: 'Найти или отфильтровать детали',
  category: 'Категория деталей',
  allCategories: 'Все категории',
  categories: {
    Payload: 'Груз',
    Structure: 'Конструкция',
    Power: 'Привод',
  },
  collection: 'Набор деталей',
  lesson: 'Детали урока',
  all: 'Все детали',
  favorites: 'Избранное',
  recent: 'Недавние',
  find: 'Поиск деталей',
  placeholder: 'Название, материал или назначение',
  searchHelp: 'Ищите по-английски, например «wood», «cog» или «lift». Размер указан в пикселях сцены.',
  expandAll: 'Развернуть все',
  collapseAll: 'Свернуть все',
  connect: '＋ Соединить детали',
} satisfies LibraryText;
