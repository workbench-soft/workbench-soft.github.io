import type { RevealText } from '../custom-reveal-copy.ts';

/** Chinese, Japanese, Korean and Norwegian Bokmål text for `custom-reveal-copy.ts`. */
export const revealAsia: Record<'zh' | 'ja' | 'ko' | 'nb', RevealText> = {
  zh: {
    legend: '玩家帮助',
    label: '玩家可以查看',
    none: '不公开，提示和解法保持私密',
    hint: '提示',
    solution: '提示和完整解法',
    help: '玩家自行决定何时打开。服务器会在发布版本前重放共享的解法。',
    showHint: '显示作者的提示',
    loadSolution: '载入作者的解法',
    loaded: '已载入作者的解法。可以测试或修改。',
  },
  ja: {
    legend: 'プレイヤーへのヘルプ',
    label: 'プレイヤーが見られるもの',
    none: 'なし。ヒントと解答は非公開',
    hint: 'ヒント',
    solution: 'ヒントと完全な解答',
    help: 'いつ開くかはプレイヤーが決めます。共有した解答は公開前にサーバーが再生して確認します。',
    showHint: '作者のヒントを見る',
    loadSolution: '作者の解答を読み込む',
    loaded: '作者の解答を読み込みました。テストや変更ができます。',
  },
  ko: {
    legend: '플레이어 도움말',
    label: '플레이어가 볼 수 있는 것',
    none: '없음, 힌트와 해답은 비공개',
    hint: '힌트',
    solution: '힌트와 전체 해답',
    help: '언제 열지는 플레이어가 정합니다. 공유한 해답은 공개 전에 서버가 다시 실행해 확인합니다.',
    showHint: '작성자의 힌트 보기',
    loadSolution: '작성자의 해답 불러오기',
    loaded: '작성자의 해답을 불러왔습니다. 테스트하거나 바꿔 보세요.',
  },
  nb: {
    legend: 'Hjelp til spillere',
    label: 'Spillere kan vise',
    none: 'Ingenting, hintet og løsningen er private',
    hint: 'Hintet',
    solution: 'Hintet og hele løsningen',
    help: 'Spillerne velger når de åpner det. Serveren spiller av en delt løsning før versjonen publiseres.',
    showHint: 'Vis forfatterens hint',
    loadSolution: 'Last inn forfatterens løsning',
    loaded: 'Forfatterens løsning er lastet inn. Test eller endre den.',
  },
};
