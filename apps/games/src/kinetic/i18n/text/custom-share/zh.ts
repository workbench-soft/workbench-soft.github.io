import type en from './en.ts';

export default {
  manage: '管理任务分享',
  note: '链接在七天内可访问这个修订版。参考解法保持私密。',
  legend: '分享已验证的修订版',
  revision: '要分享的修订版',
  mode: '访问模式',
  options: {
    player: '玩家：在本地搭建和测试',
    viewer: '查看者：仅查看',
    editor: '编辑者：创建私密改编版',
  },
  modes: { player: '玩家', viewer: '查看者', editor: '编辑者' },
  generate: '生成或替换{mode}链接',
  revoke: '撤销{mode}链接',
  copy: '复制此{mode}链接',
  expires: '到期时间：{time}。',
  keep: '请妥善保存此链接。服务器不会以明文保存它。',
  generating: '正在生成{mode}链接…',
  revoking: '正在撤销访问…',
  ready: '链接已就绪。此修订版和模式的旧链接已失效。',
  revoked: '链接已撤销。已下载的副本仍然保留。',
  editorRegion: '共享任务编辑器',
  editorIntro: '编辑者权限 · 用你的搭建创建自己的私密草稿。原任务无法更改。',
} satisfies typeof en;
