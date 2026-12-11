import type { GuidanceText } from '../../tutorial-guidance-copy.ts';

/** Chinese, Japanese and Korean text for `tutorial-guidance-copy.ts`. */
export const guidanceAsia: Record<'zh' | 'ja' | 'ko', GuidanceText> = {
  zh: {
    pauseBeforeLeaving: '返回或重新开始前，请先选择“暂停模拟”。',
    runFirst: '请先选择“运行机器”，再继续此任务。',
    resetFirst: '选择“重置模拟”回到编辑，再继续此任务。',
    missingStarter: '启动开关或电机不见了。请重新开始，打开新的练习工坊。',
    missingPlatform: '请先放置平台，再在“选择已放置的零件”中选中它。',
    choosePlatform: '放置前，请在 Parts 库中选择“平台”。',
    wireFirst: '请先把“手动开关”连接到“开关控制电机轮”。选中每个零件并使用“连接所选零件”。',
    storageError: '浏览器无法保存返回路径。请释放存储空间或允许网站存储，然后重试。',
    savedAction: '操作已确认',
    lessonReady: '按任务操作，确认后选择“下一步”。',
    illustration: '交互式示意图；练习使用真实物理。',
  },
  ja: {
    pauseBeforeLeaving: '戻るかやり直す前に「シミュレーションを一時停止」を選んでください。',
    runFirst: '先に「機械を動かす」を選んでから、このタスクを続けてください。',
    resetFirst: '「シミュレーションをリセット」で編集に戻ってから、このタスクを続けてください。',
    missingStarter: '始動用のスイッチかモーターがありません。やり直して新しい練習用の工房を開いてください。',
    missingPlatform: '先にプラットフォームを置き、「配置済みの部品を選択」で選んでください。',
    choosePlatform: '置く前に、Parts ライブラリで「プラットフォーム」を選んでください。',
    wireFirst:
      '先に「手動スイッチ」と「スイッチ式モーター車輪」を接続してください。それぞれの部品を選び、「選択した部品を接続」を使います。',
    storageError:
      'ブラウザーが戻り先を保存できませんでした。空き容量を確保するかサイトの保存を許可して、もう一度お試しください。',
    savedAction: '操作を確認しました',
    lessonReady: 'タスクを進め、確認されたら「次へ」を選んでください。',
    illustration: 'インタラクティブな図です。練習では本物の物理を使います。',
  },
  ko: {
    pauseBeforeLeaving: '돌아가거나 다시 시작하기 전에 ‘시뮬레이션 일시 정지’를 누르세요.',
    runFirst: '먼저 ‘기계 실행’을 누른 뒤 이 과제를 계속하세요.',
    resetFirst: '‘시뮬레이션 초기화’로 편집으로 돌아간 뒤 이 과제를 계속하세요.',
    missingStarter: '시작용 스위치나 모터가 없습니다. 다시 시작해 새 연습 작업실을 여세요.',
    missingPlatform: '먼저 플랫폼을 놓고 ‘배치된 부품 선택’에서 고르세요.',
    choosePlatform: '놓기 전에 Parts 라이브러리에서 ‘플랫폼’을 고르세요.',
    wireFirst:
      '먼저 ‘수동 스위치’를 ‘스위치식 모터 바퀴’에 연결하세요. 각 부품을 고르고 ‘선택한 부품 연결’을 누르세요.',
    storageError:
      '브라우저가 돌아갈 경로를 저장하지 못했습니다. 저장 공간을 비우거나 사이트 저장을 허용한 뒤 다시 시도하세요.',
    savedAction: '동작 확인됨',
    lessonReady: '과제를 따라 한 뒤 확인되면 ‘다음’을 누르세요.',
    illustration: '인터랙티브 그림이며, 연습에는 실제 물리가 쓰입니다.',
  },
};
