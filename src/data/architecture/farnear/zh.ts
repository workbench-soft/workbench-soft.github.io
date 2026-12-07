import type { Arch } from '../types';
import design from './fragments/zh-design';
import features from './fragments/zh-features';

const arch: Arch = {
  summary:
    'Farnear 是一个 React 网页应用，Android 版用 Kotlin 包装，iPhone 版用 Capacitor 包装。Cloudflare 上的 Rust Worker 转发房间的加密消息，通话本身直接在设备之间进行。',
  parts: [
    { name: 'React 和 Vite', role: '各个界面、房间页，以及预先渲染成 9 种语言的首页。' },
    { name: 'WebRTC', role: '声音、视频和白板的数据通道，在最多 4 台设备之间直连。' },
    { name: 'Rust Worker 和 Durable Object', role: '每个房间一个对象，转发加密消息并发放中继设置。' },
    { name: 'TURN 中继', role: '两个网络之间直连失败时，负责传送加密的音视频。' },
    { name: '白板模块', role: '纯 TypeScript 在 React 之外保存线条、已擦除的线条和文件传输。' },
    { name: 'Whisper 和 MediaPipe', role: '语音转文字和视频背景，都在设备上运行。' },
    { name: 'Kotlin 外壳', role: '包住线上网站的 Android 应用，带 AdMob、Play Billing 和来电提醒。' },
    { name: 'Capacitor 和 Swift', role: '包住同一网站的 iPhone 应用，带 StoreKit 和分享菜单。' },
  ],
  flow: [
    '房间链接里带着密钥，页面用它打开房间。',
    '页面通过 WebSocket 加入 Worker 上的房间。',
    '设备经 Worker 交换加密的连接请求和网络路径。',
    'WebRTC 直接连通设备，或经过中继连通。',
    '视频、声音、白板线条和文件在设备之间传送。',
  ],
  links: [
    { to: 'Cloudflare', text: 'Worker、Durable Object 和一个 TURN 中继都在免费套餐内运行。' },
    { to: 'consdr', text: 'Android 外壳把 Consdr 的 AdMob 和 Play Billing 代码移植到 Kotlin。' },
    { to: 'Google Play', text: 'Play Billing 出售“去除广告”和 Farnear Pro，AdMob 显示 Android 广告。' },
    { to: 'app-updater', text: 'WBS Updater 把已安装的版本与 GitHub 上最新的发布做比较。' },
    { to: 'Hugging Face', text: '记录员从这里下载一次 Whisper 的权重。' },
  ],
  design,
  features,
};

export default arch;
