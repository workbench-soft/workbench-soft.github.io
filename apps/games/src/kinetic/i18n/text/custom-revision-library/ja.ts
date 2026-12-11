import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  summary: '検証済みの非公開ミッション',
  intro: '検証済みのリビジョンを名前で探せます。プレイヤー用リンクを作るまで非公開のままです。',
  refresh: '非公開ミッションのライブラリを更新',
  load: '保存したリビジョンを読み込む',
  select: '保存したリビジョンを選択',
  selected: '選択中の非公開リビジョン',
  budget: 'プレイヤーの部品予算: {n}',
  download: 'プレイヤー用チャレンジをダウンロード',
  loading: '保存したリビジョンを読み込み中…',
  opening: '選択したミッションを読み込み中…',
  loaded: forms('検証済みリビジョンを {n} 件読み込みました。', '検証済みリビジョンを {n} 件読み込みました。'),
  none: '検証済みの非公開ミッションはまだありません。',
  downloaded: '非公開の参考解答を除いてプレイヤー用チャレンジをダウンロードしました。',
} satisfies typeof en;
