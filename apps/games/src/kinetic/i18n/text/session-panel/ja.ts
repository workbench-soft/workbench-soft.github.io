import type { SessionPanelText } from './en.ts';

/** Japanese text for `session-panel-copy.ts`. */
export default {
  undo: '元に戻す',
  redo: 'やり直す',
  retained: {
    one: '却下された編集 {n} 件をローカルに保持しています。',
    few: '却下された編集 {n} 件をローカルに保持しています。',
    many: '却下された編集 {n} 件をローカルに保持しています。',
    other: '却下された編集 {n} 件をローカルに保持しています。',
  },
  noneSaved: '保存された却下済みの編集はありません。',
  readFailed: '保存された編集を読み込めませんでした。もう一度お試しください。',
  rejectedTitle: '保存された却下済みの編集',
  loading: '読み込み中…',
  load: '保存された編集を読み込む',
  chooseSaved: '保存された編集を選択',
  chooseEdit: '編集を選択',
  historyAction: '保存された履歴操作',
  connectionOrPart: '接続または部品',
  reviewHistory: '履歴操作を確認',
  reviewRetry: '確認して再試行',
  original: '元の編集データ（選択してコピーするとバックアップを残せます）',
  speedSummary: '{speed}×、シミュレーション速度と時間',
  timing: 'シミュレーション時間',
  speed: 'シミュレーション速度',
  quarter: '4分の1速',
  half: '半速',
  normal: '通常速度',
  double: '2倍速',
  physics: '物理演算はシミュレーション1秒あたり60の固定ステップで動きます。',
  stepHelp:
    '一時停止中は「ステップ」で1/60秒進みます。実行はアクティブまたはシミュレーションで120秒経つと終わります。「リセット」で1×速度の編集に戻ります。',
  notice: '作業台のお知らせ',
  openAria: '共有ミッションを開く',
  sharedIntro: 'アカウントなしで確認済みのカスタムミッションを開けます。挑戦はこの端末にだけ残ります。',
  linkLabel: 'ミッションのアクセスリンクまたはコード',
  open: '共有ミッションを開く',
  secretNote:
    'ここでリンクを開いた場合、その秘密はアドレスバーから削除されています。もう一度開くには元のリンクを保管してください。',
} satisfies SessionPanelText;
