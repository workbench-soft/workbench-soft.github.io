import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  checking: '近くの支え位置を確認中…',
  simulating: '装置をシミュレーション中…',
  solved: forms('ローカルで {n} ティックでクリア！', 'ローカルで {n} ティックでクリア！'),
  trivial: '無効なチャレンジ: 初期状態ですでにクリアしています。',
  missed: '目標に届きませんでした。装置を調整してもう一度試そう。',
  cancelled: 'シミュレーションを中止しました。装置は変わっていません。',
  autoSave: '変更はこの端末に自動で保存されます。',
  savingRecovery: '復元を保存中…',
  recoverySaved: '復元をこの端末に保存しました。',
  notSaved: '復元を保存できませんでした。{detail}',
} satisfies typeof en;
