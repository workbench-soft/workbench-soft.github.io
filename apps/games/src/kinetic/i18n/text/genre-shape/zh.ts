import type en from './en.ts';

export default {
  length: '长度（px）',
  mirrored: '已镜像',
  resized: '长度 {length} px。松开即可应用。',
  applied: '长度已设为 {length} px。',
  cancelled: '已取消长度更改。',
  notSent: '长度未发送。请重新连接后再试。',
} satisfies typeof en;
