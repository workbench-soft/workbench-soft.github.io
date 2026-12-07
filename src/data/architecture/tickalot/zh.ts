import type { Arch } from '../types';
import design from './fragments/zh-design';
import features from './fragments/zh-features';

const arch: Arch = {
  summary:
    '一个 Expo 应用跑在 Android 和网页上，把每个清单存在设备上的 SQLite 里。共享的清单还会存到 Firestore，应用没有自己的服务器。',
  parts: [
    { name: 'Expo and React Native', role: '一套代码做出 Android 应用和网站，网站由 Firebase Hosting 提供。' },
    { name: 'SQLite', role: '通过 expo-sqlite 在设备上存每个清单和条目，浏览器里跑在 wasm 上。' },
    { name: 'Firestore', role: '存共享清单、商店货架和店内路线，前面是匿名登录。' },
    { name: '短语解析器和表情词典', role: '手机上的规则，把一句话拆成条目，并选出表情和分区。' },
    { name: 'OpenStreetMap', role: '商店搜索，以及手机此刻所在的商店。' },
    { name: 'Wikipedia and Wikidata', role: '城市和景点，Tripforge 的 Worker 有响应时经由它读取。' },
    { name: 'Coles and Woolworths', role: '单位价格，从各家网站的搜索里读取。' },
    { name: 'Google Play', role: 'AdMob 广告，以及经由 expo-iap 的去广告和 Pro 购买。' },
  ],
  flow: [
    '用户输入或说出条目，解析器把它们拆开。',
    '手机立刻把每个条目存进 SQLite。',
    '分享把清单发到 Firestore，并打开一条链接。',
    '另一部手机打开链接，在 Firestore 里跟随这个清单。',
    '一部手机上的勾选，一两秒内出现在另一部上。',
  ],
  links: [
    {
      to: 'tripforge',
      text: '来自 Tripforge 的行程链接会生成景点清单和打包清单。景点清单也能链回去规划航班。',
    },
    { to: 'guitar-upscale', text: '要学的歌里的一首歌，可以在 Guitar Upscale 里打开跟着弹。' },
    { to: 'Firebase', text: 'Firestore 同步共享清单，Hosting 提供网站。' },
    { to: 'OpenStreetMap', text: 'Nominatim 按名称找商店，Overpass 找附近的商店。' },
    { to: 'Google Play', text: 'AdMob 显示广告，Play Billing 出售去广告和 Pro。' },
  ],
  design,
  features,
};

export default arch;
