import type en from './en.ts';

export default {
  wallSocket: '墙壁插座',
  powerStrip: '插线板',
  deskLamp: '台灯',
  toaster: '烤面包机',
  toastSlice: '吐司片',
  vacuumCleaner: '吸尘器',
  kitchenMixer: '厨房搅拌器',
  electricMotor: '电动机',
  detail: {
    wallSocket: '开关打开时供电。移动的物体撞到插座会拨动开关。',
    powerStrip: '把任一输入导线的电送给所有接上的电器。',
    deskLamp: '通电且开关打开时，从灯罩发光。绳子猛地拉紧拉绳会切换开关。光传感器能看到光束。',
    toaster: '通电 1 秒后，把放在上面的东西向上弹起。上面没有东西时，会弹出一片自己的吐司，只有一次。',
    toastSlice: '一片很轻的吐司。烤面包机也会弹出自己的一片。',
    vacuumCleaner: '通电时把轻的松散物体吸向吸嘴。',
    kitchenMixer: '通电时轴转得快但力气小。用皮带把它连到滑轮上。',
    electricMotor: '通电时以很大的力慢慢转动皮带。',
  },
  toast: {
    title: '吐司弹起',
    description: '把砖块送上高处的架子。钢球落下时会撞到插座。',
    hint: '把烤面包机放在砖块下面，并从插座接线到它。',
  },
  slices: {
    title: '双份吐司',
    description: '把两片吐司都送进篮子。',
    hint: '空的烤面包机会弹出自己的吐司。让它朝篮子倾斜，再把插座连接到两台烤面包机。',
  },
  sweep: {
    title: '大扫除',
    description: '一个插座要同时带动吸尘器和搅拌器风扇。把软木球送到吸尘器旁。',
    hint: '放下插线板，从插座接线到它，再从它接线到吸尘器和搅拌器。',
  },
  plant: {
    title: '松鼠发电站',
    description: '蒂娜带动发电机。用它的电把软木球从架子吹进角落。',
    hint: '放下电动机，用皮带连到风扇，用导线连到插线板。',
  },
  cord: {
    title: '拉一下灯绳',
    description: '台灯关着。打开它，让灯光照到光传感器。',
    hint: '从插座接线到台灯，再用绳子把钢球挂在台灯上。钢球落下会拉动灯绳。',
  },
} satisfies typeof en;
