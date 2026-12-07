import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Share by link':
    'Firestore が共有リストのコピーを持ち、リンクにはランダムな id が入ります。各スマホは変更をまず SQLite に保存し、回線が戻ると送ります。',
  'Base list':
    '基本リストから作ったリストは各項目をコピーし、どの項目に従うかを覚えます。基本リストの変更は、手を加えていないコピーに届きます。',
  'Typing and dictating':
    'スマホ上のルールベースのパーサーが、絵文字辞書と数字で文を分けます。expo-speech-recognition がスマホの音声サービスで声を文字にします。',
  Pictures:
    'アプリ内の辞書が名前に絵文字と売り場を割り当てます。英語とロシア語に対応します。写真は小さな JPEG になり、項目と一緒に運ばれます。',
  'The store and the walk through it':
    'OpenStreetMap の Overpass と Nominatim が店を見つけます。アプリはチェックの順から売り場の順番を覚え、SQLite に保存します。',
  'Shared aisles':
    '通路と順路は、店の OpenStreetMap id ごとに Firestore にあります。その店を選んだスマホが読み、入力した通路はすぐ送られます。',
  'Prices at Coles and Woolworths':
    'スマホが各店のサイト検索を読み、最初の商品を SQLite に 1 日保存します。安いほうの単価が緑で出ます。',
  'Packing for a trip':
    '荷造りリストは、SQLite にある基本の荷造りリストのコピーです。共有はほかのリストと同じく Firestore を通ります。',
  'Things to see':
    '町は Wikipedia から、名所は Tripforge の Worker か Wikidata から来ます。スマホ上の k-means が日ごとに振り分けます。',
  'Lists that are done':
    'スマホのタイマーが、最後のチェックから 3 時間後か、2 週間変更がないと、リストをアーカイブに移します。',
  'Light and dark': 'テーマは React Native でスマホに合わせるか、設定で選びます。選択は端末に残ります。',
  Updates:
    'GitHub 版は GitHub の releases に新しい APK を尋ね、Android のインストーラーを開きます。Google Play 版にはこのモジュールがありません。',
  Ads: 'AdMob が Google の同意フォームのあとにバナーと全画面広告を出します。「広告を削除」は Google Play Billing が売ります。',
  'Tick-a-Lot Pro':
    'Google Play Billing が expo-iap で Pro を売り、アプリは起動のたびに Play に確かめます。ロックの判断は 1 つのモジュールです。',
  'The weekly shop for two':
    '1 台が基本リストからリストを作り、Firestore で共有します。もう 1 台がチェックし、各チェックは数秒で戻ります。',
  'Songs to learn':
    '曲のパーサーはカンマでだけ分けます。各曲に、Guitar Upscale とコード、タブ譜、動画のサイトへの検索リンクが付きます。',
  'Changing and deleting':
    '各欄は、離れたときに SQLite に書かれます。削除は行に印を付けるだけなので、元に戻すも、もう 1 台への反映も動きます。',
  Languages:
    'i18next が 9 言語のカタログを持ち、expo-localization がスマホの言語を読みます。リストの文字は入力したままです。',
  'Finding Tick-a-Lot in search':
    'Expo の書き出しのあと、ビルドスクリプトがガイド、About、サイトマップを素の HTML で書きます。アプリのページは個人のリストなので noindex です。',
  'Open source licences':
    'ビルドのタスクが各パッケージのライセンス文をアプリ内の 1 つのファイルに集めます。設定画面はそのファイルから一覧を出します。',
  'Long lists':
    'スタジオ共通の fast-scroll パッケージが長いリストを包みます。リストは毎フレームつまみに追従し、隠れたつまみはタップを通します。',
  'Saving edits and recovering Undo':
    'フォームは保存処理の確認が届くまで最新の編集内容を保持します。画面遷移は保留中の書き込みを待ち、取り消しバーは失敗した操作を再試行できるよう保持します。',
};

export default features;
