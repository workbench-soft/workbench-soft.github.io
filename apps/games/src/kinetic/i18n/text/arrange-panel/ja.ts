import type en from './en.ts';

export default {
  summary: '選択範囲を整列',
  selected: '{n} 個を選択中。接続は元の設定と自然長を保ちます。',
  align: '部品を揃える',
  alignNote: '2 個以上の部品を選択範囲の端または中心に揃えます。',
  spaced: '中心を等間隔に',
  horizontal: '水平方向',
  vertical: '垂直方向',
  spacedNote: '3 個以上の部品を選んでください。最初と最後の中心は固定されます。',
  rotationNote:
    '回転は選択範囲全体をまとめて動かします。いずれかの部品が作業領域から出る場合、操作全体が取り消されます。',
  cancelled: '選択が変わりました。未送信の回転は取り消されました。',
  rotateLeft: '選択範囲を反時計回りに 15 度回転',
  rotateRight: '選択範囲を時計回りに 15 度回転',
  badAngle: '桁区切りのない有限の小数で角度を入力してください。',
  limited: '角度を {deg}° に制限しました。',
  angle: '回転角度（度）',
  rotate: '選択範囲を回転',
  rotateHelp:
    '選択範囲の中心を軸に回転します。R：時計回りに 15°、Shift+R：反時計回りに 15°。小数の角度は −360°…360° に制限されます。キャンバス上の丸いハンドルをドラッグし、Shift を押すと 15° 刻みになります。Esc でキャンセル。',
} satisfies typeof en;
