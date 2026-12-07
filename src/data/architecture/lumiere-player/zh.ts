import type { Arch } from '../types';
import design from './fragments/zh-design';
import features from './fragments/zh-features';

const arch: Arch = {
  summary:
    '一个 Kotlin 应用同时用于 Android 手机和 Google TV，用 libVLC 播放手机、U 盘或 SMB 共享里的文件。媒体库和播放位置存在设备上的 SQLite 里，GitHub 上的 APK 还加上在线音乐。',
  parts: [
    { name: 'Kotlin 和 Android Views', role: '为遥控器和触摸做的界面，手机和电视用同一个应用。' },
    { name: 'libVLC', role: '播放视频和音乐，读取标签，浏览 SMB 共享。' },
    { name: 'SQLite', role: '保存播放位置、音乐库、有声书库、视频库和每本书的进度。' },
    { name: 'Media3', role: '音乐会话，提供通知、锁屏控制和蓝牙按键。' },
    { name: 'WorkManager', role: '在后台扫描音乐、有声书和视频文件夹。' },
    { name: 'sherpa-onnx', role: '关键词识别器，在手机上听到 Hey Lumi。' },
    { name: 'Chaquopy 和 yt-dlp', role: '在线模块，名称来自 MusicBrainz，声音来自 YouTube，只在 GitHub 的 APK 里。' },
    { name: 'Google Play Billing 和 AdMob', role: 'Pro 和去广告两个购买项，以及手机上的横幅广告。' },
  ],
  flow: [
    '用户添加手机文件夹、U 盘或 SMB 共享。',
    '后台扫描把名称和标签写进设备上的 SQLite。',
    '主屏列出文件、歌曲、有声书和视频。',
    '轻点、遥控器按键或语音命令选定要播放的内容。',
    'libVLC 开始播放，应用边播边保存位置。',
  ],
  links: [
    { to: 'guitar-upscale', text: '“查找吉他谱”通过 Android 链接在 Guitar Upscale 里打开正在播放的歌。' },
    { to: 'spotthecam', text: 'Hey Lumi 和 Hey Spot 共用麦克风，两句唤醒词可以同时使用。' },
    { to: 'keeppad', text: 'Hey Lumi 和 Hey Keep 用同一个关键词模型，并共用麦克风。' },
    { to: 'GitHub', text: 'APK 和它的更新来自 GitHub 上的发布版本。' },
    { to: 'Google Play', text: 'Play 版本、它的更新，以及 Pro 和去广告的购买。' },
  ],
  design,
  features,
};

export default arch;
