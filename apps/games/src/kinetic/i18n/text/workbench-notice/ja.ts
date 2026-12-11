import type { WorkbenchNoticeText } from '../../../workbench-notice-copy.ts';

export default {
  connecting: 'ルームに接続しています。接続してからもう一度試してください。',
  helpFailed: 'ヘルプを読み込めませんでした。接続を確認して、もう一度ヘルプを開いてください。',
  moveBeforeMode: 'シミュレーションのモードを変える前に移動を取り消しました。',
  moveResized: '作業台の大きさが変わったため、移動を取り消しました。',
  offline: 'オフライン',
  fixLinks: '接続を直してください',
  phases: { edit: '編集', running: '実行中', paused: '一時停止', victory: '成功', timeout: '時間切れ' },
  run: '装置を動かす',
  resume: '再開',
  runAgain: 'もう一度動かす',
  checkingProfile: 'プロフィールを確認しています…',
  profileUnavailable: 'プロフィールを使えません。もう一度試してください。',
  invalidShare: '正しいミッションのリンクかアクセスコードを入力してください。',
} satisfies WorkbenchNoticeText;
