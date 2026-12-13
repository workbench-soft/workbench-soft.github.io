import type en from './en.ts';

export default {
  slowRun: '设备跟不上，模拟已暂停。继续即可从已保存的帧接着运行。',
  otherMission: '此项目使用了不同的任务或物理版本。可以放心导出或编辑设计；运行前请选择当前任务。',
  fixedParts: '此设计与任务的固定零件、库存或连接规则不符。请导出，或在运行前选择新的任务。',
  incompatible: '已保存的运行不兼容。你的蓝图完好无损。请开始新的运行。',
  restoredPaused: '本地运行已恢复，停在最后一个检查点。',
  notRestored: '无法恢复已保存的运行。你的蓝图完好无损；复制此项目即可重新开始。',
  reloadFirst: '请先重新加载或复制项目，再保存新的运行。',
  otherTab: '另一个标签页保存了此项目的运行。请重新加载以恢复最新检查点。',
  suspended: '此标签页被挂起，模拟已暂停。准备好后继续即可。',
  changed: '模拟已更改。请查看当前状态后重试。',
  actionGone: '该模拟操作已不可用。',
  resetFirst: '请先重置此运行，再重新开始。',
  switchGone: '该开关操作已不可用。',
  notSaved: '无法保存模拟操作。',
  waitSaved: '请等待已保存的模拟操作完成。',
} satisfies typeof en;
