import type { Arch } from '../types';
import design from './fragments/zh-design';
import features from './fragments/zh-features';

const arch: Arch = {
  summary:
    'Cloudflare 上的 Next.js 静态网站显示摄像头地图，Capacitor 把同一批文件封装成 Android 和 iPhone 应用。Kotlin 和 Swift 原生代码负责驾驶功能，一个小型 Worker 保存分享的行程。',
  parts: [
    {
      name: '摄像头数据构建',
      role: 'CI 里的 TypeScript 脚本，每晚把各州和新西兰的摄像头列表合并成一个 JSON 文件。',
    },
    { name: 'OpenStreetMap', role: '每个摄像头的位置、道路限速和学校区域的分时限速。' },
    { name: 'Next.js', role: '静态导出，包含地图、网站页面和每个摄像头点位的页面。' },
    {
      name: 'Leaflet 和 MapLibre',
      role: 'Leaflet 绘制摄像头和行程，MapLibre 在下方绘制 OpenFreeMap 瓦片。',
    },
    { name: 'Cloudflare Worker 和 KV', role: '提供网站文件，并保存用户分享的行程。' },
    {
      name: 'Capacitor 和 Kotlin',
      role: 'Android 外壳，带有车速、提醒、行程、路线和 Hey Spot 的原生服务。',
    },
    { name: 'Photon、Valhalla 和 TomTom', role: '地点搜索、带转向提示的路线和当天路况。' },
    { name: 'Swift 和 StoreKit 2', role: '驾驶和路线代码的 iPhone 移植版，以及 App Store 购买。' },
  ],
  flow: [
    '每晚 CI 任务下载各州和新西兰的摄像头列表。',
    'OpenStreetMap 为每个摄像头补上位置和道路限速。',
    'Next.js 构建网站，Cloudflare 连同摄像头文件一起提供。',
    '浏览器选出当前这一分钟的限速并绘制地图。',
    '手机上的原生服务读取同一文件，提醒前方的摄像头。',
    '行程留在手机上，直到用户分享其中一条。',
  ],
  links: [
    {
      to: 'keeppad',
      text: 'Hey Spot 使用与 keepPad 相同的唤醒词模型。一个应用为两句唤醒词占用麦克风。',
    },
    { to: 'lumiere-player', text: 'Hey Lumi 通过同一个唤醒库与 Hey Spot 共用麦克风。' },
    {
      to: 'Google Maps',
      text: '开始按钮按最佳顺序把各站交给 Google Maps，应用继续发出提醒。',
    },
    { to: 'Google Play', text: 'Play Billing 销售去除广告和 SpotTheCam Pro。AdMob 在应用里显示横幅。' },
    { to: 'GitHub Releases', text: '每次发布都把 APK 放在这里，GitHub 版从这里自行更新。' },
  ],
  design,
  features,
};

export default arch;
