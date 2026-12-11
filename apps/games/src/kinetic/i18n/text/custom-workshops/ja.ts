import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  heading: 'あなたの工作室',
  intro: '保存した組み立てを再開するか、ローカルの設計図を復元するか、共有の工作室で自由に組み立てましょう。',
  openFree: '自由工作室を開く',
  openSaved: '保存した設計図を開く',
  free: '自由工作室',
  current: '現在の工作室',
  resume: '再開',
  empty: '接続すると、保存した工作室のリンクがここに表示されます。',
  viewer: '確認済みミッション（閲覧のみ）',
  access: '閲覧者アクセス · 閲覧のみ',
  remixOf: 'リミックス元のリビジョン: {id}',
  summary: forms(
    '届け先: ({x}, {y})。最大 {n} 秒。部品の予算: {budget}。',
    '届け先: ({x}, {y})。最大 {n} 秒。部品の予算: {budget}。',
  ),
  stock: '使える部品の在庫',
  askOwner:
    '組み立てるには、オーナーにプレイヤー用リンクを頼んでください。閲覧者アクセスに非公開の解答は含まれません。',
  close: 'ミッション表示を閉じる',
} satisfies typeof en;
