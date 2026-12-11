import type en from './en.ts';

export default {
  runnerWheel: '松鼠跑轮',
  bumpRunner: '碰撞启动的老鼠马达',
  drumTreadmill: '跑步滚筒',
  windmill: '风车',
  handCrank: '手摇曲柄',
  beltGenerator: '皮带发电机',
  beltFan: '皮带风扇',
  detail: {
    runnerWheel: '松鼠缇娜不停奔跑，带动皮带。超过 12 N m 时皮带打滑。',
    bumpRunner: '一推就把老鼠叫醒。它带动皮带 4 秒，然后等下一次推动。',
    drumTreadmill: '玩具或动物在顶上奔跑，靠摩擦转动滚筒。滚筒的皮带带动下一个滑轮。',
    windmill: '运转的风扇或风箱吹出的气流转动叶片。皮带把转动传下去。',
    handCrank: '扳动曲柄拨杆，它就转动皮带。扳回去就停止。拨杆还会发出 HIGH。',
    beltGenerator: '皮带让它转得快于 1.2 rad/s 时发出 HIGH。线圈会轻微制动转轴。',
    beltFan: '沿箭头方向吹风。皮带转得越快，风越强，最高到 3 rad/s。',
  },
  wheel: {
    title: '松鼠动力',
    description: '把软木球从架子上吹到角落。缇娜已经在轮子里跑了。',
    hint: '把皮带风扇放在轮子和球之间，箭头朝右，再用皮带连到轮子上。',
  },
  wind: {
    title: '风力接力',
    description: '鼓风机离软木球太远。用皮带把它的风传过去。',
    hint: '把风车放进鼓风机的气流里，再用皮带连到球旁边的风扇。',
  },
  bump: {
    title: '老鼠警报',
    description: '下落的球要启动传送带，把软木球送到角落。',
    hint: '把老鼠马达放在下落的球下面，用皮带连到发电机，再用导线把发电机连到传送带。',
  },
  drum: {
    title: '滚筒上的玩具',
    description: '玩具车只会原地奔跑。把它的奔跑变成吹软木球的风。',
    hint: '把跑步滚筒放在玩具车下面，再用皮带把滚筒连到球旁边的风扇。',
  },
  crank: {
    title: '摇动曲柄',
    description: '用手把软木球吹到角落。',
    hint: '放下手摇曲柄，用皮带连到风扇，再打开它的拨杆。',
  },
} satisfies typeof en;
