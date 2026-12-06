const copy = {
  en: ['Choose a part, then click the workbench or drag it onto the scene.', 'This mission limits the available parts.', 'Free workshop', 'Place', 'Place selected part at centre', 'Add parts'],
  ru: ['Выберите деталь, затем нажмите на рабочее поле или перетащите её туда.', 'В этой миссии набор деталей ограничен.', 'Свободная мастерская', 'Добавить', 'Разместить выбранную деталь в центре', 'Добавить детали'],
  de: ['Bauteil wählen, dann auf die Werkbank klicken oder es dorthin ziehen.', 'Diese Mission begrenzt die verfügbaren Bauteile.', 'Freie Werkstatt', 'Platzieren', 'Gewähltes Bauteil mittig platzieren', 'Bauteile hinzufügen'],
  fr: ['Choisissez une pièce, puis cliquez sur l’atelier ou faites-la glisser.', 'Cette mission limite les pièces disponibles.', 'Atelier libre', 'Placer', 'Placer la pièce choisie au centre', 'Ajouter des pièces'],
  es: ['Elige una pieza y pulsa el taller o arrástrala hasta él.', 'Esta misión limita las piezas disponibles.', 'Taller libre', 'Colocar', 'Colocar la pieza elegida en el centro', 'Añadir piezas'],
  zh: ['选择零件，然后点击工作区或将其拖入场景。', '此任务限制可用零件。', '自由工坊', '放置', '将选定零件放在中心', '添加零件'],
  ja: ['部品を選び、作業台をクリックするかドラッグしてください。', 'このミッションでは使える部品が限られています。', '自由工作室', '配置', '選択した部品を中央に配置', '部品を追加'],
  ko: ['부품을 선택한 뒤 작업대를 누르거나 그곳으로 끌어 놓으세요.', '이 미션은 사용할 수 있는 부품을 제한합니다.', '자유 작업실', '배치', '선택한 부품을 중앙에 배치', '부품 추가'],
  nb: ['Velg en del, og trykk på arbeidsbenken eller dra delen dit.', 'Dette oppdraget begrenser tilgjengelige deler.', 'Fritt verksted', 'Plasser', 'Plasser valgt del i midten', 'Legg til deler'],
} as const;

export function libraryEntryCopy(locale = typeof navigator === 'undefined' ? 'en' : navigator.language) {
  const prefix = locale.toLowerCase().split('-')[0];
  const lang = Object.hasOwn(copy, prefix) ? (prefix as keyof typeof copy) : 'en';
  const [hint, limited, sandbox, place, placeTitle, addParts] = copy[lang];
  return { lang, hint, limited, sandbox, place, placeTitle, addParts };
}
