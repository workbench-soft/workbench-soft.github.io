import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Rooms by link': 'Worker 把每个房间码对应到它自己的 Durable Object。浏览器里的随机令牌代表玩家，房间只保存它的哈希。',
  'Kids mode': '浏览器的语音朗读每个词。儿童词表在 9 种语言里各为 80 个词配上图片。',
  'Guess the drawing': '房间对象选词，并在服务器上检查每次猜测。闹钟结束每一轮，得分取决于猜中的速度。',
  'Drawing telephone': '房间按计时把每句话和每幅画交给下一位玩家。每个故事都存进房间的存储，供相册使用。',
  'Clue duel': '房间发出一块 12 个词的公共棋盘，每队 2 个秘密词。服务器分开计算本队的词和抢到的词。',
  'Drawing tools': '画布绘制器把每一笔变成固定网格上的操作。房间每 80 毫秒把它们发给其他玩家，撤销会去掉最后一个操作。',
  Languages: '房间应用把文字放在 9 个语言文件里，词表也有 9 种语言。Astro 用英语和俄语构建页面。',
  Ads: 'AdSense 在网站页面上放横幅。在应用里由 Capacitor 的 AdMob 插件显示，法律要求时先弹出同意表单。',
  'Android and iOS apps':
    'Capacitor 把构建好的页面打包成原生应用，从本地文件加载页面。应用在游戏 Worker 上打开它们的连接。',
  'Party look': '共享的 CSS 设定夜间光晕、浅色粉彩和每个游戏的颜色。开启减少动态效果时动画会停下。',
  'Kinetic first-run choices': '启动选择器打开练习、战役或私有可编辑工坊。直接链接绕过选择器，创建失败时保留原有设计。',
  'Kinetic sound mixer':
    '五个战役各自拥有从48段录音中分配的专属播放列表。菜单和自由工坊保留原有列表。点击音符按钮可关闭音乐，拖动滑块可调节音量。',
  'Kinetic friction clutches': '物理引擎限制离合器轴处每条皮带传递的扭矩；超载允许打滑，脱开时移除耦合。',
  'Kinetic mechanical parts': 'Planck 的碰撞形状确定通道开口，原生关节限制弹簧缓冲器的行程。',
  'Kinetic saved part groups': '蓝图会保存零件、连接和组成员。对组的修改会记入共享房间的编辑历史。',
  'Kinetic 2D and 3D worlds':
    '菜单创建所选空间的蓝图。徽标读取任务数据或当前蓝图，房间复制接口使用相应的蓝图架构版本。 轴手柄将指针射线投影到单个世界轴，并复用经过验证的移动与撤销操作。 固定步长的倒计时驱动三维延时继电器；v3 快照恢复剩余仿真步数。 SET/RESET 锁存器复用已保存的活动标志和 SET 信号来源。 脉冲按钮将剩余步数存入零件的开关字节。 Rapier 求得的接触载荷决定传送带表面的摩擦力。 寄存器快照同时保存当前输出和下一拍待输出的采样值。',
};

export default features;
