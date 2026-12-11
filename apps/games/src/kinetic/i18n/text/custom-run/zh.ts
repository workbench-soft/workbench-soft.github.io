import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  checking: '正在检查附近的支撑位置…',
  simulating: '正在模拟你的装置…',
  solved: forms('已在本地用 {n} 帧完成！', '已在本地用 {n} 帧完成！'),
  trivial: '挑战无效：初始场景已经获胜。',
  missed: '未达成目标。调整你的装置后再试一次。',
  cancelled: '模拟已取消。你的装置没有改变。',
  autoSave: '修改会自动保存在此设备上。',
  savingRecovery: '正在保存恢复…',
  recoverySaved: '恢复已保存在此设备上。',
  notSaved: '恢复未保存。{detail}',
} satisfies typeof en;
