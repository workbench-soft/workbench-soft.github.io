import type { Arch } from '../types';
import design from './fragments/ja-design';
import features from './fragments/ja-features';

const arch: Arch = {
  summary:
    '1 つの Expo アプリが Android とウェブで動き、各リストを端末の SQLite に保存します。共有したリストは Firestore にも送られ、アプリ専用のサーバーはありません。',
  parts: [
    {
      name: 'Expo and React Native',
      role: 'Android アプリとウェブサイトを 1 つのコードから作り、サイトは Firebase Hosting が配信します。',
    },
    { name: 'SQLite', role: 'expo-sqlite で各リストと項目を端末に保存し、ブラウザでは wasm で動きます。' },
    { name: 'Firestore', role: '共有リスト、店の通路、店内の順路を、匿名ログインの後ろで保存します。' },
    {
      name: '文のパーサーと絵文字辞書',
      role: 'スマホ上のルールで、文を項目に分け、絵文字と売り場を選びます。',
    },
    { name: 'OpenStreetMap', role: '店の検索と、スマホがいま居る店。' },
    { name: 'Wikipedia and Wikidata', role: '町とその名所。Tripforge の Worker が答えるときはそこから読みます。' },
    { name: 'Coles and Woolworths', role: '各店のサイト検索から読む単価。' },
    { name: 'Google Play', role: 'AdMob の広告と、expo-iap による「広告を削除」と Pro の購入。' },
  ],
  flow: [
    '項目を入力するか話すと、パーサーが分けます。',
    'スマホは各項目をすぐ SQLite に保存します。',
    '共有で、リストが Firestore に送られ、リンクが開きます。',
    'もう 1 台がリンクを開き、Firestore のリストを追います。',
    '片方のチェックが、1、2 秒でもう片方に出ます。',
  ],
  links: [
    {
      to: 'tripforge',
      text: 'Tripforge の旅のリンクから、見どころリストと荷造りリストができます。見どころリストからはフライトを計画しに戻れます。',
    },
    { to: 'guitar-upscale', text: '練習する曲のリストの曲は、Guitar Upscale で開いて一緒に弾けます。' },
    { to: 'Firebase', text: 'Firestore が共有リストを同期し、Hosting がサイトを配信します。' },
    { to: 'OpenStreetMap', text: 'Nominatim が店名で店を探し、Overpass が近くの店を見つけます。' },
    { to: 'Google Play', text: 'AdMob が広告を出し、Play Billing が「広告を削除」と Pro を売ります。' },
  ],
  design,
  features,
};

export default arch;
