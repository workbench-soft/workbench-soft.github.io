import type { DrawnPathText } from '../../drawn-path-copy.ts';

export const drawnPathAsiaNordic = {
  zh: {
    drawnChute: '绘制滑槽',
    detail: { drawnChute: '在 3D 工坊中放置多个点，让滑槽穿过它们。两侧挡边会让球留在轨道上。' },
    start: '放置滑槽的第一个点。Page Up、Page Down 或 Shift + 滚轮可改变高度。',
    next: '点数：{n}。继续添加，或按 Enter 完成。按 Backspace 或点按最后一个点可将其删除。',
    second: '请先添加第二个点。',
    bend: '弯道太急。请把点移远一些，或减小转角。',
    full: '一条滑槽最多有 {n} 个点。请先完成这条，再开始新的。',
    finish: '完成滑槽',
  },
  ja: {
    drawnChute: '描いたシュート',
    detail: { drawnChute: '3D 工房で点を置き、その点を通るシュートを作ります。両側の縁が玉をコースに保ちます。' },
    start: 'シュートの最初の点を置きます。Page Up、Page Down、または Shift + ホイールで高さを変えます。',
    next: '点の数：{n}。続けて追加するか、Enter で完成します。Backspace か最後の点のタップで取り消します。',
    second: '先に 2 つ目の点を追加してください。',
    bend: 'カーブがきつすぎます。点を遠ざけるか、曲がりを小さくしてください。',
    full: 'シュートの点は最大 {n} 個です。完成させてから新しく始めてください。',
    finish: 'シュートを完成させる',
  },
  ko: {
    drawnChute: '그린 활송로',
    detail: {
      drawnChute: '3D 작업실에서 점을 놓아 그 점들을 지나는 활송로를 만드세요. 양쪽 턱이 공을 트랙에 붙잡아 둡니다.',
    },
    start: '활송로의 첫 점을 놓으세요. Page Up, Page Down 또는 Shift + 휠로 높이를 바꿉니다.',
    next: '점: {n}. 더 추가하거나 Enter로 마치세요. Backspace를 누르거나 마지막 점을 탭하면 지워집니다.',
    second: '먼저 두 번째 점을 추가하세요.',
    bend: '굽이가 너무 급합니다. 점을 더 멀리 옮기거나 덜 꺾으세요.',
    full: '활송로에는 점이 최대 {n}개입니다. 이것을 마치고 새로 시작하세요.',
    finish: '활송로 완성',
  },
  nb: {
    drawnChute: 'Tegnet renne',
    detail: { drawnChute: 'Legg en renne gjennom punkter i 3D-verkstedet. Kantene holder en kule på banen.' },
    start: 'Sett det første punktet på rennen. Page Up, Page Down eller Shift + hjul endrer høyden.',
    next: 'Punkter: {n}. Legg til flere, eller trykk Enter for å fullføre. Backspace eller et trykk på det siste punktet fjerner det.',
    second: 'Legg til et punkt nummer to først.',
    bend: 'Svingen er for krapp. Flytt punktet lenger unna eller sving mindre.',
    full: 'En renne har opptil {n} punkter. Fullfør denne og start på en ny.',
    finish: 'Fullfør rennen',
  },
} satisfies Record<string, DrawnPathText>;
