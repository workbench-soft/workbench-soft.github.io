import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  reconnect: '保存した編集履歴を使うには再接続してください。',
  membership: '編集履歴を使うにはルームへの参加が必要です。',
  viewer: '閲覧専用メンバーは編集を元に戻したりやり直したりできません。',
  runBlocked: 'シミュレーション操作が保存されるまで待ってから、編集履歴を使ってください。',
  reset: '元に戻す・やり直す前にシミュレーションをリセットしてください。',
  unsupported: 'このルームでは元に戻す・やり直しを使えません。再接続して対応状況を確認してください。',
  storageError: 'ローカルの編集ストレージが使えません。再読み込みしてから履歴を使ってください。',
  storageLoading: '履歴を使う前に、ローカルの編集ストレージを開いています。',
  pending: '保留中の編集が確定するまで待ってから、履歴を使ってください。',
  waiting: '保存した編集履歴を待っています。',
  undo: '元に戻す',
  redo: 'やり直す',
  nothingUndo: '保存した履歴に元に戻せる操作はありません。',
  nothingRedo: '保存した履歴にやり直せる操作はありません。',
  limitsUndo: '現在のシーンの上限内では、この変更を元に戻せません。',
  limitsRedo: '現在のシーンの上限内では、この変更をやり直せません。',
  changedUndo: 'これらの部品か接続が変わったため、元に戻せません。',
  changedRedo: 'これらの部品か接続が変わったため、やり直せません。',
  undoSteps: forms('元に戻す {n} 件', '元に戻す {n} 件'),
  redoSteps: forms('やり直し {n} 件', 'やり直し {n} 件'),
  title: '編集履歴',
  changed: '保存した履歴が変わりました。最新の操作を確認してからもう一度お試しください。',
} satisfies typeof en;
