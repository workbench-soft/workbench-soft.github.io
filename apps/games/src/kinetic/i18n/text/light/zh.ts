import type en from './en.ts';

export default {
  laser: '激光器',
  flashlight: '手电筒',
  sunWindow: '阳光窗',
  mirror: '镜子',
  prism: '棱镜',
  lightSensor: '光传感器',
  solarPanel: '太阳能板',
  magnifier: '放大镜',
  detail: {
    laser: '通电时射出一道直光。',
    flashlight: '射出三道光组成的光锥。移动的物体撞到按钮后，它会一直亮着。',
    sunWindow: '阳光从窗口射下三道平行的光。',
    mirror: '两面都能反射光束。',
    prism: '把每道光分成两道，各偏离原路线 {split} 弧度。',
    lightSensor: '有光照到时发出信号。',
    solarPanel: '有光照到时给接线的电器供电。',
    magnifier: '把光聚到 {focal} px 外的焦点。焦点上的可燃部件 {seconds} 秒后着火。',
  },
  mirrorTrick: {
    title: '镜子妙招',
    description: '点亮墙后的传感器。插座已经打开。',
    hint: '放好激光器，从插座接线给它，再把镜子转向传感器。',
  },
  burningGlass: {
    title: '聚光镜',
    description: '用阳光点燃引线。',
    hint: '把放大镜放在引线上方，让焦点落在绳上。',
  },
  torchButton: {
    title: '手电按钮',
    description: '球会打开手电筒。让它的光派上用场。',
    hint: '把光传感器放在手电光落下的地方。',
  },
  solarRelay: {
    title: '阳光接力',
    description: '把软木球从架子上吹下去。落下的球会打开激光器的插座。',
    hint: '把太阳能板放进棱镜的一道光里，再接线到电动机。',
  },
} satisfies typeof en;
