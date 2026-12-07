const copy = {
  en: {
    hint: 'Choose a part, then click the workbench or drag it onto the scene.',
    limited: 'This mission limits the available parts.',
    sandbox: 'Free workshop',
    place: 'Place',
    placeTitle: 'Place selected part at centre',
    addParts: 'Add parts',
  },
  ru: {
    hint: 'Выберите деталь, затем нажмите на рабочее поле или перетащите её туда.',
    limited: 'В этой миссии набор деталей ограничен.',
    sandbox: 'Свободная мастерская',
    place: 'Добавить',
    placeTitle: 'Разместить выбранную деталь в центре',
    addParts: 'Добавить детали',
  },
  de: {
    hint: 'Bauteil wählen, dann auf die Werkbank klicken oder es dorthin ziehen.',
    limited: 'Diese Mission begrenzt die verfügbaren Bauteile.',
    sandbox: 'Freie Werkstatt',
    place: 'Platzieren',
    placeTitle: 'Gewähltes Bauteil mittig platzieren',
    addParts: 'Bauteile hinzufügen',
  },
  fr: {
    hint: 'Choisissez une pièce, puis cliquez sur l’atelier ou faites-la glisser.',
    limited: 'Cette mission limite les pièces disponibles.',
    sandbox: 'Atelier libre',
    place: 'Placer',
    placeTitle: 'Placer la pièce choisie au centre',
    addParts: 'Ajouter des pièces',
  },
  es: {
    hint: 'Elige una pieza y pulsa el taller o arrástrala hasta él.',
    limited: 'Esta misión limita las piezas disponibles.',
    sandbox: 'Taller libre',
    place: 'Colocar',
    placeTitle: 'Colocar la pieza elegida en el centro',
    addParts: 'Añadir piezas',
  },
  zh: {
    hint: '选择零件，然后点击工作区或将其拖入场景。',
    limited: '此任务限制可用零件。',
    sandbox: '自由工坊',
    place: '放置',
    placeTitle: '将选定零件放在中心',
    addParts: '添加零件',
  },
  ja: {
    hint: '部品を選び、作業台をクリックするかドラッグしてください。',
    limited: 'このミッションでは使える部品が限られています。',
    sandbox: '自由工作室',
    place: '配置',
    placeTitle: '選択した部品を中央に配置',
    addParts: '部品を追加',
  },
  ko: {
    hint: '부품을 선택한 뒤 작업대를 누르거나 그곳으로 끌어 놓으세요.',
    limited: '이 미션은 사용할 수 있는 부품을 제한합니다.',
    sandbox: '자유 작업실',
    place: '배치',
    placeTitle: '선택한 부품을 중앙에 배치',
    addParts: '부품 추가',
  },
  nb: {
    hint: 'Velg en del, og trykk på arbeidsbenken eller dra delen dit.',
    limited: 'Dette oppdraget begrenser tilgjengelige deler.',
    sandbox: 'Fritt verksted',
    place: 'Plasser',
    placeTitle: 'Plasser valgt del i midten',
    addParts: 'Legg til deler',
  },
} as const;

export function libraryEntryCopy(locale = typeof navigator === 'undefined' ? 'en' : navigator.language) {
  const prefix = locale.toLowerCase().split('-')[0];
  const key = prefix === 'no' ? 'nb' : prefix;
  const lang = Object.hasOwn(copy, key) ? (key as keyof typeof copy) : 'en';
  return { lang, ...copy[lang] };
}
