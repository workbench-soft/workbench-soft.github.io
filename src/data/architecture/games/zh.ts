import type { Arch } from '../types';
import design from './fragments/zh-design';
import features from './fragments/zh-features';

const arch: Arch = {
  summary:
    'Astro 构建静态页面，Preact 应用在浏览器里运行房间。一个 Cloudflare Worker 提供页面，并给每个房间一个自己的 Durable Object。',
  parts: [
    { name: 'Astro', role: '首页、游戏页和说明页，以静态 HTML 提供给搜索引擎。' },
    { name: 'Preact', role: '带大厅、游戏和聊天的房间应用。' },
    { name: 'Cloudflare Worker', role: '提供页面并为每个房间打开 WebSocket。' },
    { name: 'Durable Objects', role: '每个房间码对应一个对象，它把状态存在自己的 SQLite 里并管理计时器。' },
    { name: 'TypeScript 游戏规则', role: '房间和 3 个游戏的普通类，脱离 Cloudflare 进行测试。' },
    { name: '共享画布模块', role: '把一幅画存成 800 乘 600 网格上的一串操作。' },
    { name: 'Capacitor', role: '把同样的页面连同 AdMob 横幅打包进 Android 和 iOS 应用。' },
  ],
  flow: [
    '房主创建房间并发出链接。',
    '每位玩家与房间的 Durable Object 建立 WebSocket 连接。',
    '房间执行游戏规则并把状态发给每位玩家。',
    '画作以小操作的形式每 80 毫秒发送一次。',
    '闹钟结束每一轮，空房间 30 分钟后清除。',
  ],
  links: [
    { to: 'Cloudflare', text: 'Workers Free 托管页面和房间。' },
    { to: 'Google AdSense', text: 'AdSense 在网站上显示横幅。' },
    { to: 'Google AdMob', text: 'AdMob 在 Android 和 iOS 应用里显示横幅。' },
  ],
  design,
  features,
};

export default arch;
