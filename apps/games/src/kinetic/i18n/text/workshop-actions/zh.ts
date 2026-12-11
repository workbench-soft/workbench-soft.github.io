import type { WorkshopActionsText } from '../../../workshop-actions-copy.ts';

export default {
  poseRange: '位置或旋转超出支持范围。',
  poseLimit: '零件无法再朝该方向移动。',
  newMissionLocal: '要在此本地项目中开始新任务吗？这会替换当前设计。较早的版本仍可恢复。',
  newMissionShared: '要开始新任务吗？这会为所有人替换共享蓝图。',
  pressChanged: '运行或控制状态已变化。请查看最新状态。',
  pressSent: '已将按下操作发送到服务器。',
  pressNotSent: '按下操作未发送。',
  builder: '建造者 {id}',
  emptyFavorites: '还没有收藏。请选择“全部零件”，然后点星标收藏。',
  emptyRecent: '还没有最近使用的零件。请选择“全部零件”并选一个零件。',
  emptyMatch: '没有匹配的零件。请更改筛选条件。',
  pasteTooLarge: '选区文本过大。请控制在 128 KiB 的 UTF-8 文本以内。',
  pasteUnreadable: '粘贴的内容不是受支持的 Kinetic 选区。',
  pasteChanged: '选区文本已变化。请检查后再粘贴。',
  pasteReading: '正在从剪贴板读取选区…',
  pasteCancelled: '选区、工坊或视图已变化，粘贴已取消。请重试。',
  pasteUnavailable: '无法访问剪贴板。请在下方粘贴选区文本，然后选择“粘贴文本”。',
} satisfies WorkshopActionsText;
