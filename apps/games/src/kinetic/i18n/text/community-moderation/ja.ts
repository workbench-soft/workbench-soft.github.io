import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  title: 'コミュニティの審査',
  intro:
    'ミッションの正確なリビジョンと安全上の報告を審査します。公開カタログには承認済みのミッションだけが表示されます。',
  refresh: '審査キューを更新',
  awaiting: forms('審査待ちのミッション {n} 件', '審査待ちのミッション {n} 件'),
  none: '審査待ちのミッションはありません。',
  flagged: '報告あり、非表示',
  pending: '審査待ち',
  reports: forms('報告 {n} 件', '報告 {n} 件'),
  inspect: 'ミッションを確認',
  inspectLabel: '{title} を確認',
  loading: '審査キューを読み込んでいます…',
  checking: '変更不可のミッションリビジョンを確認しています…',
  deciding: '審査結果を送信しています…',
  approved: 'ミッションをコミュニティカタログに承認しました。',
  rejected: 'ミッションを却下しました。非公開のままです。',
  detail: {
    label: '審査用にミッションを確認',
    revision: 'リビジョン: {id}',
    remix: 'リミックス元のリビジョン: {id}',
    flagged: '報告により非表示',
    pending: '初回審査待ち',
    concerns: '報告された問題（{n}）',
    noReports: '報告はありません。',
    scene: 'スタートの場面と目標',
    objective: '{seconds} 秒以内に ({x}, {y}) へ届ける。部品の予算: {budget}。',
    stock: '使える部品',
    legend: 'このリビジョンを審査',
    confirm: '公開テキスト、ミッション、報告された問題を確認しました。',
    approve: 'コミュニティに承認',
    reject: 'ミッションを却下',
    back: '審査キューに戻る',
  },
} satisfies typeof en;
