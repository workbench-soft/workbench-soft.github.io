import type en from './en.ts';

export default {
  laser: 'レーザー',
  flashlight: '懐中電灯',
  sunWindow: '日差しの窓',
  mirror: '鏡',
  prism: 'プリズム',
  lightSensor: '光センサー',
  solarPanel: 'ソーラーパネル',
  magnifier: '虫めがね',
  detail: {
    laser: '電気が来ている間、まっすぐな光を出します。',
    flashlight: '3本の光で円すい状に照らします。動く物がボタンに当たると、ずっと点いたままになります。',
    sunWindow: '窓から日光が3本の平行な光で差し込みます。',
    mirror: 'どちらの面でも光を反射します。',
    prism: '光を2本に分け、元の道から {split} ラジアンずつずらします。',
    lightSensor: '光が当たっている間、信号を出します。',
    solarPanel: '光が当たっている間、配線した機器に電気を送ります。',
    magnifier: '光を {focal} px 先の焦点に集めます。焦点の燃える部品は {seconds} 秒で火がつきます。',
  },
  mirrorTrick: {
    title: '鏡のトリック',
    description: '壁の向こうのセンサーを光らせましょう。コンセントはもう入っています。',
    hint: 'レーザーを置いてコンセントから配線し、鏡をセンサーに向けましょう。',
  },
  burningGlass: {
    title: '虫めがねの火',
    description: '日光で導火線に火をつけましょう。',
    hint: '焦点が導火線に来るように、虫めがねを上に置きましょう。',
  },
  torchButton: {
    title: 'ライトのボタン',
    description: 'ボールが懐中電灯をつけます。その光を役立てましょう。',
    hint: '懐中電灯の光が届く場所に光センサーを置きましょう。',
  },
  solarRelay: {
    title: '太陽のリレー',
    description: 'コルクの玉を棚から吹き飛ばしましょう。落ちるボールがレーザーのコンセントを入れます。',
    hint: 'プリズムの光の1本にソーラーパネルを置き、モーターに配線しましょう。',
  },
} satisfies typeof en;
