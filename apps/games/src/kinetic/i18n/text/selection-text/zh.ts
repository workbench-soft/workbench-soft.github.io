import type en from './en.ts';

export default {
  chooseDestination: '在机械上选择目标',
  connect: '在机械上连接',
  connectHelp: '在工作台上选择匹配的零件，或使用下方的精确端口选择器。',
  summary: '以文本复制或粘贴所选内容',
  help: '浏览器无法访问剪贴板时使用此字段。复制会把所选内容填入此处。最多 128 KiB 的 UTF-8 文本。',
  json: 'Kinetic 所选内容 JSON',
  select: '选择文本',
  paste: '粘贴文本',
} satisfies typeof en;
