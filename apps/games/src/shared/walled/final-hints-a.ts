// Construction hints in en, ru, de, fr, es, zh, ja, ko, nb order. Worker only: they hold the reference placements.
export const FINAL_HINTS_A: readonly (readonly string[])[] = [
  // Bent pipe
  [
    'Place the ramp at (420, 430) at 20 degrees. Run the machine.',
    'Поставьте рампу в точку (420, 430) под углом 20 градусов. Запустите машину.',
    'Setze die Rampe auf (420, 430) mit 20 Grad. Starte die Maschine.',
    'Placez la rampe en (420, 430) à 20 degrés. Lancez la machine.',
    'Coloca la rampa en (420, 430) a 20 grados. Pon en marcha la máquina.',
    '把坡道放在 (420, 430)，角度 20 度。启动机器。',
    'スロープを (420, 430) に 20 度で置き、マシンを動かします。',
    '경사로를 (420, 430)에 20도로 놓고 기계를 실행하세요.',
    'Sett rampen på (420, 430) med 20 grader. Start maskinen.',
  ],
  // Pipe from the right
  [
    'Place the ramp at (540, 430) at 20 degrees, sloping down to the left. Run the machine.',
    'Поставьте рампу в точку (540, 430) под углом 20 градусов с наклоном влево. Запустите машину.',
    'Setze die Rampe auf (540, 430) mit 20 Grad, nach links abfallend. Starte die Maschine.',
    'Placez la rampe en (540, 430) à 20 degrés, inclinée vers la gauche. Lancez la machine.',
    'Coloca la rampa en (540, 430) a 20 grados, inclinada hacia la izquierda. Pon en marcha la máquina.',
    '把坡道放在 (540, 430)，向左下倾斜 20 度。启动机器。',
    'スロープを (540, 430) に左下がり 20 度で置き、マシンを動かします。',
    '경사로를 (540, 430)에 왼쪽 아래로 20도 기울여 놓고 기계를 실행하세요.',
    'Sett rampen på (540, 430) med 20 grader, hellende mot venstre. Start maskinen.',
  ],
  // Two-ramp descent
  [
    'Place one ramp at (320, 330) at 20 degrees and the other at (520, 450) at 17 degrees. Run the machine.',
    'Поставьте одну рампу в (320, 330) под углом 20 градусов, другую в (520, 450) под углом 17 градусов. Запустите машину.',
    'Setze eine Rampe auf (320, 330) mit 20 Grad und die andere auf (520, 450) mit 17 Grad. Starte die Maschine.',
    'Placez une rampe en (320, 330) à 20 degrés et l’autre en (520, 450) à 17 degrés. Lancez la machine.',
    'Coloca una rampa en (320, 330) a 20 grados y la otra en (520, 450) a 17 grados. Pon en marcha la máquina.',
    '一块坡道放在 (320, 330)，角度 20 度；另一块放在 (520, 450)，角度 17 度。启动机器。',
    'スロープを (320, 330) に 20 度、もう一つを (520, 450) に 17 度で置き、マシンを動かします。',
    '경사로 하나는 (320, 330)에 20도, 다른 하나는 (520, 450)에 17도로 놓고 기계를 실행하세요.',
    'Sett én rampe på (320, 330) med 20 grader og den andre på (520, 450) med 17 grader. Start maskinen.',
  ],
  // Pick the slot
  [
    'Drop the ramp into the lower slot at (490, 340). It turns to 40 degrees by itself. Run the machine.',
    'Опустите рампу в нижнюю прорезь в точке (490, 340). Она сама повернётся на 40 градусов. Запустите машину.',
    'Lege die Rampe in den unteren Schlitz bei (490, 340). Sie dreht sich selbst auf 40 Grad. Starte die Maschine.',
    'Posez la rampe dans la fente du bas en (490, 340). Elle se tourne seule à 40 degrés. Lancez la machine.',
    'Deja la rampa en la ranura de abajo, en (490, 340). Gira sola a 40 grados. Pon en marcha la máquina.',
    '把坡道放进下方 (490, 340) 的插槽，它会自己转到 40 度。启动机器。',
    'スロープを (490, 340) の下のスロットに入れると、自動で 40 度になります。マシンを動かします。',
    '경사로를 (490, 340)의 아래 홈에 넣으면 저절로 40도가 됩니다. 기계를 실행하세요.',
    'Slipp rampen i det nederste sporet på (490, 340). Den dreier seg selv til 40 grader. Start maskinen.',
  ],
  // Kicker niche
  [
    'Drop the ramp into the floor niche at (582, 247). It seats rising 20 degrees. Run the machine.',
    'Опустите рампу в нишу в полу в точке (582, 247). Она встанет с подъёмом 20 градусов. Запустите машину.',
    'Lege die Rampe in die Bodennische bei (582, 247). Sie sitzt mit 20 Grad Steigung. Starte die Maschine.',
    'Posez la rampe dans la niche en (582, 247). Elle se place en montée de 20 degrés. Lancez la machine.',
    'Deja la rampa en el nicho del suelo en (582, 247). Queda en subida de 20 grados. Pon en marcha la máquina.',
    '把坡道放进 (582, 247) 的底部凹槽，它会以 20 度上扬就位。启动机器。',
    'スロープを (582, 247) の床のくぼみに入れると、20 度の上り坂になります。マシンを動かします。',
    '경사로를 (582, 247)의 바닥 홈에 넣으면 20도 오르막으로 자리 잡습니다. 기계를 실행하세요.',
    'Slipp rampen i bunnnisjen på (582, 247). Den legger seg med 20 graders stigning. Start maskinen.',
  ],
  // Matched slots
  [
    'Drop the ramp into the shaft slot at (490, 340) and the platform into the pit slot at (685, 548). Run the machine.',
    'Опустите рампу в прорезь шахты в (490, 340), а платформу в прорезь над ямой в (685, 548). Запустите машину.',
    'Lege die Rampe in den Schachtschlitz bei (490, 340) und die Plattform in den Grubenschlitz bei (685, 548). Starte die Maschine.',
    'Posez la rampe dans la fente du puits en (490, 340) et la plateforme dans la fente de la fosse en (685, 548). Lancez la machine.',
    'Deja la rampa en la ranura del pozo en (490, 340) y la plataforma en la ranura del foso en (685, 548). Pon en marcha la máquina.',
    '把坡道放进竖井插槽 (490, 340)，把平台放进坑上的插槽 (685, 548)。启动机器。',
    'スロープを縦穴のスロット (490, 340) に、プラットフォームを穴のスロット (685, 548) に入れます。マシンを動かします。',
    '경사로는 수직 통로 홈 (490, 340)에, 플랫폼은 구덩이 홈 (685, 548)에 넣고 기계를 실행하세요.',
    'Slipp rampen i sjaktsporet på (490, 340) og plattformen i gropsporet på (685, 548). Start maskinen.',
  ],
];
