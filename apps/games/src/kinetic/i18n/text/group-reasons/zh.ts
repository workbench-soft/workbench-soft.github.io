import type en from './en.ts';

export default {
  invalid: '请为此操作选择有效且不重复的零件。',
  locked: '选中的零件已锁定、缺失或已更改。请检查选区后重试。',
  incompatible: '选区包含不兼容的连接。',
  duplicate: '选区包含重复的连接。',
  wires: '复制选区会超出信号导线预算。',
  hoses: '复制选区会超出气管预算。',
  springs: '复制选区会超出弹簧预算。',
  joints: '复制选区会超出刚性连接预算。',
  drives: '复制选区会超出传动连接预算。',
  ropes: '复制选区会超出绳索预算。',
} satisfies typeof en;
