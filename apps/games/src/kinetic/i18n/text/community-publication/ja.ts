import type en from './en.ts';

export default {
  states: {
    pending: 'モデレーターの審査待ち',
    approved: '承認済み、コミュニティに表示中',
    flagged: '追加の審査まで非表示',
    rejected: '却下、非公開',
    withdrawn: '取り下げ済み、非公開',
  },
  summary: 'コミュニティに公開',
  intro: '審査されるのは選んだ変更不可のリビジョンだけです。非公開の参照とヒントは非公開のままです。',
  check: 'コミュニティの状態を確認',
  refresh: 'コミュニティの状態を更新',
  status: 'コミュニティの状態: {state}',
  private: '非公開、未提出',
  expiry: 'コミュニティの審査記録は 30 日後に消えます。その後に再提出すると新しい審査になります。',
  confirmLegend: '公開提出の確認',
  approvalNote: '承認されると、このチャレンジとそのタイトル・説明が誰でも見られるようになります。',
  consent: '公開テキストを確認し、このリビジョンを提出します。',
  submit: 'コミュニティの審査に提出',
  removeLegend: 'コミュニティから外す',
  withdrawNote:
    '取り下げるとこの掲載はすぐに非表示になります。コミュニティのコピーと審査履歴は 30 日後に削除されます。ダウンロード済みのチャレンジは取り戻せません。',
  confirmWithdraw: 'この掲載の取り下げを確認します。',
  withdraw: 'コミュニティ掲載を取り下げる',
  checking: 'コミュニティの公開状態を確認しています…',
  updated: '公開状態を更新しました。',
  disabled: 'コミュニティへの公開は有効になっていません。',
  submitting: 'リビジョンを審査に提出しています…',
  received: '提出を受け付けました。現在の審査状態は下で確認できます。',
  withdrawing: 'コミュニティ掲載を取り下げています…',
  withdrawn: 'コミュニティ掲載を取り下げました。非公開のリビジョンはそのままです。',
} satisfies typeof en;
