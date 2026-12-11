import type en from './en.ts';

export default {
  manage: 'ミッションの共有を管理',
  note: 'リンクで、このリビジョンに7日間アクセスできます。参考解答は非公開のままです。',
  legend: '検証済みリビジョンを共有',
  revision: '共有するリビジョン',
  mode: 'アクセスモード',
  options: {
    player: 'プレイヤー: ローカルで組み立ててテスト',
    viewer: '閲覧者: 見るだけ',
    editor: '編集者: 非公開のリミックスを作成',
  },
  modes: { player: 'プレイヤー', viewer: '閲覧者', editor: '編集者' },
  generate: '{mode}用リンクを作成または置き換え',
  revoke: '{mode}用リンクを取り消す',
  copy: 'この{mode}用リンクをコピー',
  expires: '有効期限: {time}。',
  keep: 'このリンクは安全な場所に保管してください。サーバーには平文で保存されません。',
  generating: '{mode}用リンクを作成中…',
  revoking: 'アクセスを取り消し中…',
  ready: 'リンクの準備ができました。このリビジョンとモードの以前のリンクは無効になりました。',
  revoked: 'リンクを取り消しました。ダウンロード済みのコピーは残ります。',
  editorRegion: '共有ミッションエディター',
  editorIntro: '編集者アクセス · 自分の組み立てから非公開の下書きを作成できます。元のミッションは変更できません。',
} satisfies typeof en;
