import type { RetouchCopy } from './retouch-copy-en';

export const zh: RetouchCopy = {
  group: '修饰',
  strength: '强度',
  range: '范围',
  aligned: '对齐',
  tones: { all: '全部色调', shadows: '阴影', midtones: '中间调', highlights: '高光' },
  tools: {
    smudge: ['涂抹', '涂抹：拖动以混合附近的颜色'],
    spotHealing: ['污点修复', '污点修复：点按或涂抹小瑕疵'],
    healing: ['修复画笔', '修复画笔：按住 Alt/Option 单击取样点，然后涂抹'],
    smoothing: ['平滑', '皮肤平滑：拖动以柔化细微纹理'],
    dodge: ['减淡', '减淡：拖动以提亮'],
    burn: ['加深', '加深：拖动以压暗'],
  },
};
export const ja: RetouchCopy = {
  group: 'レタッチ',
  strength: '強さ',
  range: '範囲',
  aligned: '調整あり',
  tones: { all: 'すべての階調', shadows: 'シャドウ', midtones: '中間調', highlights: 'ハイライト' },
  tools: {
    smudge: ['指先', '指先：ドラッグして周りの色をなじませます'],
    spotHealing: ['スポット修復', 'スポット修復：小さなシミをタップするかなぞります'],
    healing: ['修復ブラシ', '修復ブラシ：Alt/Option + クリックでソースを選び、塗ります'],
    smoothing: ['スムージング', '肌のスムージング：ドラッグして細かい質感をやわらげます'],
    dodge: ['覆い焼き', '覆い焼き：ドラッグして明るくします'],
    burn: ['焼き込み', '焼き込み：ドラッグして暗くします'],
  },
};
export const ko: RetouchCopy = {
  group: '리터치',
  strength: '강도',
  range: '범위',
  aligned: '정렬',
  tones: { all: '전체 톤', shadows: '그림자', midtones: '중간톤', highlights: '하이라이트' },
  tools: {
    smudge: ['손가락', '손가락: 드래그해 주변 색을 섞습니다'],
    spotHealing: ['스폿 복구', '스폿 복구: 작은 잡티를 탭하거나 문지릅니다'],
    healing: ['복구 브러시', '복구 브러시: Alt/Option + 클릭으로 소스를 고른 뒤 칠합니다'],
    smoothing: ['스무딩', '피부 스무딩: 드래그해 미세한 질감을 부드럽게 합니다'],
    dodge: ['닷지', '닷지: 드래그해 밝게 합니다'],
    burn: ['번', '번: 드래그해 어둡게 합니다'],
  },
};
