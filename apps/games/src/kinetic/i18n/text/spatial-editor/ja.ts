import type { SpatialEditorText } from '../../../spatial/spatial-copy.ts';

const ja: SpatialEditorText = {
  viewMenu: '立体ビュー',
  views: { perspective: '透視', front: '正面', top: '上面', side: '側面' },
  viewHint: '透視ではカメラを自由に回せます。投影ビューでは、ドラッグでその面の中だけ部品が動きます。',
  refusals: {
    part: '{name}と重なっています。動かすか別の場所を選んでください。',
    wall: 'ミッションの壁に入り込んでいます。別の場所を選んでください。',
    bounds: '組み立てエリアの外です。中央に寄せてください。',
  },
  fields: { x: 'X', y: 'Y', z: 'Z（奥行き）', yaw: 'ヨー', pitch: 'ピッチ', roll: 'ロール' },
  fieldErrors: { number: '数値を入力してください。', range: '{min}から{max}までの値を入力してください。' },
  heightHandle: '選択した部品の X、Y、Z をドラッグすると1軸に沿って移動します。Shift + ホイールで高さを変更できます。',
  depthCut: '奥行きの断面',
  describe: '{name}：高さ {height}、奥行き {depth}、向き {direction}。',
  upright: '真上または真下',
  directions: ['北', '北東', '東', '南東', '南', '南西', '西', '北西'],
  keys: '矢印キーで X と Z に沿って動かします。Page Up と Page Down で高さを変えます。R、T、Y で X、Y、Z 軸まわりに回転し、Shift で逆回転、Alt で 15° 刻みを外します。',
};

export default ja;
