import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  title: 'コミュニティミッション',
  intro: '審査・検証済みのミッションを遊べます。組み立てとチェックポイントはこのデバイスに残ります。',
  refresh: 'コミュニティミッションを更新',
  shown: forms('{n} 件中 {shown} 件のミッション', '{n} 件中 {shown} 件のミッション'),
  noMatch: 'この条件に合うミッションはありません。',
  empty: '承認されたコミュニティミッションはまだありません。',
  opening: '検証済みミッションを開いています…',
  reporting: '報告を送信しています…',
  result: {
    recorded: '報告を受け付けました。審査が終わるまでミッションを非表示にします。',
    duplicate: 'このミッションはすでに報告済みです。',
    unavailable: 'このミッションはもう利用できません。',
    capacity: '報告の上限に達しました。しばらくしてからもう一度お試しください。',
  },
  meta: forms('部品 {n} 個 · 制限時間 {seconds} 秒', '部品 {n} 個 · 制限時間 {seconds} 秒'),
  play: 'ミッションをプレイ',
  playLabel: 'ミッションをプレイ: {title}',
  filters: {
    search: 'ミッションを検索',
    category: '仕掛けのカテゴリ',
    allCategories: 'すべてのカテゴリ',
    budget: '難しさ（部品の予算）',
    anyBudget: '予算を問わない',
    upTo: forms('部品 {n} 個まで', '部品 {n} 個まで'),
    duration: 'ミッションの最長時間',
    anyDuration: '時間を問わない',
    within: forms('{n} 秒以内', '{n} 秒以内'),
    sort: 'ミッションの並べ替え',
    newest: '新しい投稿順',
    title: 'タイトル A–Z',
    fewest: '部品が少ない順',
    shortest: '制限時間が短い順',
    clear: '条件をクリア',
  },
  report: {
    summary: 'ミッションを報告',
    intro:
      '安全上の問題を報告します。新しい報告があると、審査のためこのミッションが一時的に非表示になることがあります。',
    reason: '報告の理由',
    choose: '理由を選ぶ',
    submit: '報告を送信',
    signIn: 'このミッションを報告するには、ゲストプロフィールにサインインしてください。',
  },
  reasons: {
    'unsafe-text': '危険または攻撃的なテキスト',
    'personal-information': '個人情報',
    'inappropriate-content': '不適切な内容',
    other: 'その他の安全上の問題',
  },
} satisfies typeof en;
