import type { Arch } from '../types';
import design from './fragments/zh-design';
import features from './fragments/zh-features';

const arch: Arch = {
  summary:
    '一个由 Vite 构建的 React 静态网站，在浏览器里完成整个计算，由 Cloudflare 提供。Android 上的 Java WebView 应用显示在线网站，iPhone 上的 Capacitor 应用把网站装在里面。',
  parts: [
    { name: 'React and Vite', role: '计算器页面，构建时用默认数字预先渲染。' },
    { name: '规则和费用模块', role: '纯 TypeScript，含税务规则、规则来源和每个方案的算法。' },
    { name: 'localStorage', role: '改过的字段、主题和语言，只存在这个浏览器里。' },
    { name: 'Service worker', role: '缓存页面和文件，之后的访问可以离线使用。' },
    { name: 'i18next', role: '9 个语言包，用户选中时才加载。' },
    { name: 'Cloudflare', role: '提供构建好的文件、重定向和 Web Analytics。' },
    { name: 'Android WebView app', role: '用 Java 包住在线网站，带 AdMob 横幅和 Google Play 购买。' },
    { name: 'Capacitor', role: '把网站文件装进 iPhone 应用，再用 Swift 处理广告、StoreKit 和分享。' },
  ],
  flow: [
    'Cloudflare 发来带默认数字的预渲染页面。',
    '页面从 localStorage 读取保存的字段。',
    '每次修改都在浏览器里重新比较，并保存字段。',
    '页面显示 3 个总额、各自的组成和计算过程。',
    'Service worker 缓存文件，下次访问可以离线。',
  ],
  links: [
    { to: 'Cloudflare', text: '托管网站，并负责重定向和 Web Analytics。' },
    { to: 'Google AdSense', text: '网站上的自动广告。应用里不加载 AdSense。' },
    { to: 'Google Play', text: 'Android 应用里的 AdMob 横幅和去广告购买。' },
    { to: 'App Store', text: 'iPhone 应用上架 App Store 后，由 StoreKit 出售去广告。' },
  ],
  design,
  features,
};

export default arch;
