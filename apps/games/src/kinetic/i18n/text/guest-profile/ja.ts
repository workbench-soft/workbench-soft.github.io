import type en from './en.ts';

export default {
  requestFailed: 'プロフィールのリクエストに失敗しました（{status}）。',
  progressUnavailable: 'プロフィールの進行状況を取得できません。',
  invalidProfile: 'プロフィールの応答が無効です。',
  enterCode: '引き継ぎコードをすべて入力してください。',
  invalidIdentity: 'プロフィールの識別子が無効です。',
  invalidDeletion: 'プロフィール削除の確認応答が無効です。',
  invalidTransfer: '引き継ぎの応答が無効です。',
  linkChanged: '工房のリンクかプロフィールのセッションが変わりました。更新してもう一度お試しください。',
  unlinkUnavailable: '今は工房のリンクを解除できません（{status}）。',
  invalidUnlink: '工房のリンク解除の応答が無効です。',
  invalidLink: '工房のリンクの応答が無効です。',
  linkLimit: '工房またはプロフィールのリンク上限に達しました。既存のリンクはそのまま使えます。',
  alreadyLinked: '工房はすでにリンク済みか、プロフィールのセッションが変わりました。更新してもう一度お試しください。',
  linkUnavailable: '今は工房をリンクできません（{status}）。',
} satisfies typeof en;
