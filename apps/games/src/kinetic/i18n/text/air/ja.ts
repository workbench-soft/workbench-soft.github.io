import type en from './en.ts';

export default {
  bellows: 'ふいご',
  hotAirBalloon: '熱気球',
  kettle: 'やかん',
  detail: {
    bellows: '動く物が上に落ちると、口から {seconds} 秒間空気を吹き出します。',
    hotAirBalloon: '下の炎が中の空気を温めます。{seconds} 秒で温まると上昇し、その後ゆっくり冷めます。',
    kettle: '下の炎が {seconds} 秒でお湯を沸かします。そのあと炎が燃えている間、注ぎ口から蒸気が噴き出します。',
  },
  bellowsPuff: {
    title: 'ふいごのひと吹き',
    description: 'ろうそくを吹き消しましょう。ボールは自然に落ちます。',
    hint: 'ボールの下にふいごを置き、口をろうそくに向けましょう。',
  },
  warmLift: {
    title: '温かい上昇',
    description: '熱気球を印のゾーンまで上げましょう。',
    hint: '気球の真下にろうそくを置き、温まるのを待ちましょう。',
  },
  steamRelay: {
    title: '蒸気リレー',
    description: '遠くのろうそくを吹き消しましょう。近くのろうそくはもう燃えています。',
    hint: 'やかんの蒸気がボールを棚から押し出します。ふいごで受け止めましょう。',
  },
} satisfies typeof en;
