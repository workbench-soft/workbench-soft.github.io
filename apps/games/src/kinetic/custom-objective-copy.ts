type Label =
  | 'legend'
  | 'help'
  | 'add'
  | 'remove'
  | 'kind'
  | 'deliver'
  | 'topple'
  | 'part'
  | 'choose'
  | 'destX'
  | 'destY'
  | 'also'
  | 'deliverLine'
  | 'toppleLine';
type Copy = Record<Label, string>;

const en: Copy = {
  legend: 'Additional objectives',
  help: 'Up to three. Each objective part becomes a locked starting part. All objectives must be met at the same moment.',
  add: 'Add objective',
  remove: 'Remove objective {n}',
  kind: 'Objective {n} type',
  deliver: 'Deliver a payload',
  topple: 'Knock over a part',
  part: 'Objective {n} starting part',
  choose: 'Choose a part',
  destX: 'Objective {n} destination X',
  destY: 'Objective {n} destination Y',
  also: 'Also required at the same moment:',
  deliverLine: 'Deliver {part} to ({x}, {y})',
  toppleLine: 'Knock over {part} at ({x}, {y})',
};

const copy: Record<string, Copy> = {
  en,
  ru: {
    legend: 'Дополнительные цели',
    help: 'До трёх. Деталь каждой цели становится закреплённой стартовой деталью. Все цели должны выполниться одновременно.',
    add: 'Добавить цель',
    remove: 'Удалить цель {n}',
    kind: 'Тип цели {n}',
    deliver: 'Доставить груз',
    topple: 'Опрокинуть деталь',
    part: 'Стартовая деталь цели {n}',
    choose: 'Выберите деталь',
    destX: 'Цель {n}: место X',
    destY: 'Цель {n}: место Y',
    also: 'Одновременно нужно также:',
    deliverLine: 'Доставить {part} в ({x}, {y})',
    toppleLine: 'Опрокинуть {part} в ({x}, {y})',
  },
  de: {
    legend: 'Weitere Ziele',
    help: 'Bis zu drei. Das Teil jedes Ziels wird ein fixiertes Startteil. Alle Ziele müssen gleichzeitig erfüllt sein.',
    add: 'Ziel hinzufügen',
    remove: 'Ziel {n} entfernen',
    kind: 'Art von Ziel {n}',
    deliver: 'Fracht liefern',
    topple: 'Teil umwerfen',
    part: 'Startteil von Ziel {n}',
    choose: 'Teil wählen',
    destX: 'Ziel {n}: Zielpunkt X',
    destY: 'Ziel {n}: Zielpunkt Y',
    also: 'Gleichzeitig außerdem nötig:',
    deliverLine: '{part} nach ({x}, {y}) liefern',
    toppleLine: '{part} bei ({x}, {y}) umwerfen',
  },
  fr: {
    legend: 'Objectifs supplémentaires',
    help: 'Jusqu’à trois. La pièce de chaque objectif devient une pièce de départ fixe. Tous les objectifs doivent être atteints en même temps.',
    add: 'Ajouter un objectif',
    remove: 'Retirer l’objectif {n}',
    kind: 'Type de l’objectif {n}',
    deliver: 'Livrer une charge',
    topple: 'Renverser une pièce',
    part: 'Pièce de départ de l’objectif {n}',
    choose: 'Choisir une pièce',
    destX: 'Objectif {n} : destination X',
    destY: 'Objectif {n} : destination Y',
    also: 'À réussir aussi au même moment :',
    deliverLine: 'Livrer {part} en ({x}, {y})',
    toppleLine: 'Renverser {part} en ({x}, {y})',
  },
};

export { copy as objectiveCopyBase };
