import type { CampaignNotebookText } from '../../../campaign-notebook-copy.ts';

export default {
  loading: 'この端末の進行状況を読み込み中…',
  partial: '保存された進行状況の一部を利用できません。キャンペーンを開き直して再試行してください。',
  stored: '進行状況はこの端末に保存されます。共有の勝利はサーバーが記録します。',
  hintUnavailable: '組み立てヒントを利用できません。',
  hintInvalid: '組み立てヒントの応答が無効です。',
  hintNotSaved: 'ヒントを表示しました。この端末にヒント履歴を保存できませんでした。',
  hintFailed: '組み立てヒントを読み込めませんでした。もう一度お試しください。',
  invalidIdentity: 'ミッションの識別情報が無効です',
  invalidRecord: 'キャンペーンノートの記録が無効です',
  mismatchedBest: 'キャンペーンの最高記録が一致しません',
  mismatchedVersions: 'キャンペーンのバージョンが一致しません',
  invalidResult: 'キャンペーンの結果が無効です',
  invalidInventory: 'キャンペーン結果の部品構成が無効です',
  inventoryCount: 'キャンペーン結果の部品構成が部品数と一致しません',
  invalidRun: '記録された実行が無効です',
  invalidHintStage: 'ヒントの段階が無効です',
} satisfies CampaignNotebookText;
