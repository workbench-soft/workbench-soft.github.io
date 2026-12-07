import type { Arch } from '../types';
import design from './fragments/zh-design';
import features from './fragments/zh-features';

const arch: Arch = {
  summary:
    '一个 Next.js 应用运行在浏览器和 Cloudflare Workers 上。Capacitor 把同一份构建打包进 Android 和 iPhone 应用，声音引擎在设备上运行。',
  parts: [
    { name: 'Next.js 和 React', role: '包含每项功能的单一页面，由服务器渲染一次后在浏览器里运行。' },
    { name: '声音引擎', role: 'React 之外的播放器和录制器，通过 RxJS 事件总线相连。' },
    { name: 'Web Workers', role: '在主线程之外运行节拍时钟、指法搜索和和弦识别。' },
    { name: 'smplr 和 Web Audio', role: '采样的 General MIDI 乐器，带混响和延迟总线。' },
    { name: 'Redux Toolkit', role: '保存在浏览器里的设置和界面状态。' },
    { name: 'Konva', role: '指板、钢琴卷帘和六线谱的画布。' },
    { name: 'Capacitor', role: '把静态构建连同原生插件打包进 Android 和 iPhone 应用。' },
    { name: 'Cloudflare Workers 和 KV', role: '通过 OpenNext 托管服务端构建，代理歌曲网站并存放内置歌曲。' },
  ],
  flow: [
    '一次点按、一个和弦或一首载入的歌曲把音符送上事件总线。',
    'Web Worker 里的时钟让播放、扫弦和循环器跟上节拍。',
    'smplr 库让每个音符经过混响和延迟发声。',
    '录制器按 tick 记录每个音符，供钢琴卷帘和 MIDI 使用。',
    '外部网站的歌曲和歌词经由 Cloudflare 上的 Worker 送来。',
  ],
  links: [
    { to: 'lumiere-player', text: 'Lumiere Player 通过链接在 Guitar Upscale 中打开正在播放的歌曲。' },
    { to: 'keeppad', text: 'Hey Guitar 唤醒词使用与 KeepPad 相同的 sherpa-onnx 关键词模型。' },
    { to: 'Songsterr', text: 'Songsterr 的谱子经由 Worker 代理进来，变成 Guitar Pro 文件。' },
    { to: 'Google Play', text: 'Google Play 出售 Pro 和 Remove ads，AdMob 显示广告。' },
    { to: 'Cloudflare', text: 'Cloudflare Workers 托管网站，KV 存放内置歌曲。' },
  ],
  design,
  features,
};

export default arch;
