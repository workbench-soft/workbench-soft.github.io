import type { CampaignNotebookText } from '../../../campaign-notebook-copy.ts';

export default {
  loading: '正在加载此设备上的进度…',
  partial: '部分已保存的进度不可用。请重新打开战役后重试。',
  stored: '进度保存在此设备上。共享胜利由服务器记录。',
  hintUnavailable: '无法获取搭建提示。',
  hintInvalid: '搭建提示的响应无效。',
  hintNotSaved: '已显示提示。无法在此设备上保存提示记录。',
  hintFailed: '无法加载搭建提示。请重试。',
  invalidIdentity: '任务标识无效',
  invalidRecord: '战役笔记记录无效',
  mismatchedBest: '战役最佳成绩不一致',
  mismatchedVersions: '战役版本不一致',
  invalidResult: '战役成绩无效',
  invalidInventory: '战役成绩中的零件清单无效',
  inventoryCount: '战役成绩中的零件清单与零件数量不符',
  invalidRun: '记录的运行无效',
  invalidHintStage: '提示阶段无效',
} satisfies CampaignNotebookText;
