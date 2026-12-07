import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Install Farnear':
    '页面在加载语言前保留浏览器的安装事件。点击后打开一次性安装确认；应用清单启动现有首页并使用该浏览器的数据。',
  'Calls through a link': '链接末尾带着房间密钥，所以 Worker 只能看到加密消息。随后 WebRTC 把最多 4 台设备连成网状。',
  'Recover a dropped call': '断线后，一方发出 ICE 重启请求，最多 3 次。每个对端一条队列，旧的应答不会覆盖新的。',
  'Return to a call':
    '浏览器记住正在进行的通话 30 分钟，所以链接会自动重新加入。每个房间一把 Web Lock，让较新的标签页接管通话。',
  'Relay for blocked networks':
    'Worker 通过套接字给每个浏览器发放短期的 TURN 设置。ICE 先试直连路径，不通再改走中继。',
  'Share the call link': '邀请面板按应用语言为 Gmail、WhatsApp 或 Telegram 生成草稿。“其他应用”打开系统的分享菜单。',
  'Join with a room code':
    '房间码是房间密钥的哈希。房间里的设备在 Nostr 大厅里用 CPace 握手回应，监听的中继读不到链接。',
  'Saved rooms': '房间链接以名字存在浏览器存储里，服务器不保存这份列表。同一个密钥每次都打开同一个房间。',
  Board: '纯模块把线条和已擦除的线条存成 2 个集合，经 WebRTC 数据通道发送。画布在 React 之外画出它们。',
  'Share an image or video': '文件分块经专用数据通道发给每个人。分享者的播放、暂停和跳转走控制通道。',
  Lessons: '房主设备通过控制通道发送画笔锁定、剩余时间和缩放。白板按页保存线条，幻灯片保存在 IndexedDB 中。',
  'Music on the board':
    '每台设备用 music-metadata 读取码率，并对解码后的文件每列做一次 FFT。文件像视频一样经白板文件通道传送，共享播放器沿用视频同步。',
  'Lesson tasks':
    '问题和答案走控制通道。每个学生的练习本是一块只发给老师的独立白板，拖动的文字或贴纸以更新的副本发出。',
  'Contacts and ringing':
    '来电提醒是为对方设备加密的网页推送，经 Worker 发出。Android 应用通过 Google Play 服务接收，不用 Firebase。',
  'Ads and remove ads': 'AdMob 显示 Android 横幅和通话后的广告。Play Billing 出售去除广告，房间页不加载广告脚本。',
  'Farnear Pro':
    'Play Billing 在 Android 应用里出售 Pro，浏览器可免费使用这些工具。有 Pro 的设备在加密的问候里告知这一点，房间随即开放白板。',
  'Android app':
    'Kotlin WebView 外壳加载线上网站，并把摄像头和麦克风交给它。CI 为每个 APK 签名，并放进公开的 GitHub 发布。',
  'iPhone app':
    'Capacitor 加载线上网站，Kotlin 部件的 Swift 对应版本加上 StoreKit、AdMob 和分享菜单。代码在等待第一次构建。',
  Languages: 'i18next 保存 9 个词条库，选择后每个界面立即切换。选择保存在设备上。',
  'App icon': '网站图标、网页图标和 Android 启动器的各种尺寸都来自同一个 SVG。Android 另有自适应图标和主题图标。',
  'Call stage': '舞台模块根据固定的画面和共享屏幕，选出大图块和缩略条。每台设备自己测量声音，用来点亮说话人光环。',
  'Share a screen': '每个连接从一开始就留出一个空的视频位，所以共享屏幕不需要新的连接请求。白板画在它上面。',
  'Take a photo':
    'modern-screenshot 把可见的通话连同视频和白板截成 PNG。Android 应用把它存进下载文件夹，服务器拿不到它。',
  'Your name': '名字存在浏览器里，随加密的问候消息发给其他人。改名从下一次通话起生效。',
  'Video background':
    'MediaPipe 在设备上找出人像，画布把人画在模糊背景或图片上。这条画布轨道在发出前替换摄像头画面。',
  'Call transcript and summary':
    '一台设备在浏览器里运行 Whisper，能用 WebGPU 时就用。文字经数据通道发给其他人，并存进 IndexedDB。Chrome 内置的摘要功能写出摘要。',
  'Recover stalled media': '健康检查每 3 秒读取每条轨道收到的字节和帧。卡住 15 秒就先修复 ICE，再重建这对连接。',
  'Shared call titles': '标题带着版本计数器，走加密的信令。每台设备上最新的版本胜出，Worker 读不到标题。',
  'Shared documents on the board':
    'PDF.js 在设备上绘制 PDF 页面，PowerPoint 渲染器绘制幻灯片。翻页和移除走控制通道。',
  'Board text':
    '文字是带有文字和一个点的白板线条，所以它像笔迹一样同步、擦除和撤销。字高按白板高度的比例计算，任何缩放下都在原位。',
  'Board stamps': '印章是带一个点和类型的白板线条，因此会像墨迹一样同步、擦除和撤销。它的大小按白板高度的比例计算。',
  'Board pages':
    '空白白板使用页面同步 id blank，每条页面消息都带着最大的页码，所以后加入的人也知道共有几页。线条像幻灯片一样记住自己的页。',
  Colouring: '图画是为 Farnear 绘制的闭合 SVG 路径。每页的图画和每个区域的颜色通过控制通道传送，以最后一次写入为准。',
  'Noughts and crosses':
    '每一步都带着序号，所以不按顺序或下在已占格子的一步会在每台设备上被丢弃。游戏状态会发给每个打开通道的成员。',
  'YouTube together':
    'YouTube IFrame Player API 只在有人分享链接后才从无 cookie 主机加载。播放、暂停和跳转作为一个状态发出，以最后一次为准。',
  'Contacts and rooms':
    '联系人和房间共用浏览器里的一份保存列表，每条记录有自己的类型。联系人名字留在设备上，房间标题会同步。',
  'Search and share preview':
    'Vite 插件在构建时把首页预先渲染成 9 种语言。另一个插件写出站点地图，每个页面带有自己的预览标签。',
  'Messages in a call':
    '消息加密后走房间信令，与视频路径分开。每台设备把它存进 IndexedDB，并在下次通话时补齐缺少的消息。',
  'Reactions and raised hands':
    '每个回应作为加密消息经房间信令发送，每秒最多 3 个。举手放在参与者状态里，名单每 5 秒重发一次，所以后加入的人也能看到。上升和迸发效果由 CSS 关键帧绘制。',
  'Button hints': '一个共享模块在鼠标悬停或长按后显示气泡。长按只显示名字，不会触发按钮。',
  'Close Farnear and take back its permissions':
    '页面结束通话和来电，然后请 Android 外壳收回权限并关闭。浏览器会显示手动重置权限的步骤。',
  'Recovering an invitation':
    '房间代码查找保留取消状态并忽略迟到的响应。剪贴板或分享操作失败时，完整的邀请仍显示在可选中文字的输入区域内，供用户手动处理。',
};

export default features;
