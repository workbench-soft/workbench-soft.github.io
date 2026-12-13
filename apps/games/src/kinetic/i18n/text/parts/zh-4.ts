import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  limitSwitch: ['限位开关', '实心开关。有移动的物理物体压住它时输出 HIGH。'],
  adjustableTimer: ['可调计时器', '运行前在检查面板中设置 1 到 600 个模拟刻的延迟。'],
  manualSwitch: ['手动开关', '在编辑模式中设置初始状态，或在运行时通过检查面板切换实时开关。'],
  relay: ['继电器 · 0 s', '立即传递已连接的输入。输入变为 LOW 时关闭。'],
  timerFast: ['计时器 · 0.1 s', '需要输入持续 HIGH 0.1 秒。变为 LOW 时立即重置。'],
  timerSecond: ['计时器 · 1 s', '需要输入持续 HIGH 1 秒。变为 LOW 时立即重置。'],
  timerLong: ['计时器 · 2 s', '需要输入持续 HIGH 2 秒。变为 LOW 时立即重置。'],
  setResetLatch: [
    '置位/复位闩锁',
    '分别连接 SET 和 RESET。初始为 LOW，两者都为 LOW 时保持状态。两者都为 HIGH 时 RESET 优先。',
  ],
  tickRegister: ['刻寄存器', '输出上一刻采样到的输入。初始为 LOW。反馈只能经过寄存器。'],
  clock: ['时钟 · 1 Hz', '生成方波：HIGH 0.5 s，LOW 0.5 s。'],
  edgeDetector: ['上升沿检测器', '每个上升沿输出 HIGH，持续一个模拟刻。'],
  pulseGenerator: ['脉冲 · 0.1 s', '每个上升沿生成 6 刻的脉冲。再次触发会延长脉冲。'],
  toggleLatch: ['翻转闩锁', '初始为 LOW，每个上升沿翻转一次。重置会清除闩锁。'],
  counterThree: ['计数器 · 3', '统计上升沿，第三次之后保持 HIGH，直到重置。'],
  debounce: ['消抖 · 0.1 s', '新输入需连续采样 6 次后才改变输出。'],
  sensor: ['光电传感器', '有移动物体穿过光束时锁定为开启。'],
  contactSensor: ['瞬时接触传感器', '只在至少有一个移动物体与感应区域重叠时发送信号。'],
  timer: ['延时继电器 · 0.35 s', '收到电信号 0.35 秒后将其传出。'],
  switchedFan: ['开关式鼓风机', '收到信号后才开始吹风。'],
  switchedMagnet: ['开关式磁铁', '只在通电时吸引铁和钢。'],
} satisfies PartTexts;
