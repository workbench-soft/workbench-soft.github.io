import playback from './playback.json';
import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Direct folder browsing and playback':
    'U 盘文件夹通过 Android 文件系统打开，SMB 共享由 libVLC 浏览。保存的 NAS 列表留在设备上，不进入 Android 备份。 树更新将已展开的文件夹 ID 和焦点作为独立快照保存在 Android 设备偏好设置或 webOS、桌面端的本地存储中。恢复时仅展开这些分支，并忽略过期的播放触发展开请求。 如果缓存的文件树中缺少目标文件，则刷新一次列表。iPhone 音乐页面根据当前播放队列生成临时播放行，不修改资料库。 下一版本将已展开的文件夹 ID 限制在所选的上级路径内，防止延迟返回的文件列表重新打开已关闭的分支。',
  'Compact lists':
    '只有屏幕附近的行才会存在：Android 使用 ListView，网页使用虚拟列表。切换时这些行在原位改变高度，因此图片不会重新加载。获得焦点的行或第一个可见行保持在原来的位置。 在 Android 上，紧凑模式在文件名上下各留 4 dp。桌面端的虚拟列表为每个文件分配 64 像素，为搜索框保留 76 像素。',
  Queue:
    '主屏幕按钮会触发音乐栏的队列按钮，因此队列只有一种打开方式。列表只绘制屏幕附近的行，已用 100,000 首歌曲测试。关闭后焦点回到按下的按钮。',
  'Play next and Add to queue':
    '每首已添加的歌曲都带有标记和自己的标识，因此同一首歌可以在队列中出现两次。下一首添加的歌曲排在当前歌曲之后那组带标记歌曲的末尾。随机播放只移动没有标记的歌曲。播放器项目保持不变，因此播放不会重新开始。',
  'List item context menus':
    'Android 和 webOS/桌面共用页面根据所选行的标识构建操作菜单，而不是根据当前播放项。播放、属性以及受支持的复制路径、队列和收藏操作都绑定到该行。只有桌面版使用系统服务在 Explorer 或 Finder 中定位所选文件。',
  Resume: '播放器按文件查找上次保存的位置。',
  ...playback.zh,
  'Subtitles and audio':
    'libVLC 列出内嵌音轨和同一文件夹里的字幕文件。文本字幕先按 UTF-8 读取，不行再按 Windows-1251 读取。',
  Controls:
    '播放器在 libVLC 中控制跳转和速度，队列模块负责播放顺序、随机和重复。专用有声书播放器提供带标签的 ±5/10/30 秒跳转、独立的上一章/下一章按钮，以及上一本/下一本书操作。切换章节或书籍需要确认；时间跳转立即执行。Android 的时间跳转限制在当前章节内，全书进度条仅供查看；webOS/桌面版使用相同的章节和书籍导航。Android 将音乐的随机播放、重复和音频速度保存在 SharedPreferences 中；有声书队列会临时关闭随机播放和重复，但不会覆盖已保存的音乐模式。iOS 将随机播放、重复和有声书速度保存在 UserDefaults 中；webOS 和桌面版将模式、速度和本地音量保存在 localStorage 中。播放器本地音量与系统音量分开保存。',
  Updates: '启动时 APK 读取 GitHub 上最新的发布版本，并下载更新的 APK。随后 Android 安装程序请用户确认。',
  Ads: 'AdMob 在 Google 的同意表单之后于手机上显示横幅。一项检查在购买去广告或 Pro 后隐藏它，电视上不显示广告。',
  Languages: 'Android 字符串资源保存 9 种语言。AppCompat 的语言接口应用设置里的选择或设备语言。',
  'Touch on a phone': '视频上方的手势层把轻点和拖动变成跳转、拖动进度、亮度和音量。电视遥控器不会聚焦到这一层。',
  'Panel buttons':
    '选好的按钮存在设备上的播放器设置里。播放器按这组设置排出按钮，libVLC 负责缩放画面。 Android 根据已保存的按钮选择进行筛选，webOS 与桌面的共用页面根据工具栏中实际放置的控件进行筛选。菜单在触发按钮旁打开，关闭时不会触发下方的控件。 电影控件隐藏时，按遥控器的确认键或 Enter 键可暂停或继续播放。暂停时，屏幕上的返回按钮会随控件一起显示。按屏幕上的返回按钮或遥控器的返回键即可回到列表。',
  'Sponsor skip':
    '播放器读取文件里的 SponsorBlock 章节，或用视频 ID 的哈希查询 SponsorBlock API。随后 libVLC 跳过每个片段。',
  'Phone speaker': '一条指定内置扬声器的静音音轨把 libVLC 的声音一起带过去。每秒一次的检查把没声音的蓝牙切回扬声器。',
  Look: '用代码搭建的普通 Android Views 共用一套颜色、字体和焦点胶囊。在 Lumière 标志中，白光穿过播放符号，分散成应用图标中的几种颜色。',
  'Music library': 'WorkManager 任务逐个遍历文件夹，用 libVLC 读取标签。歌曲存进设备上的 SQLite，不进入 Android 备份。',
  'Music player':
    'Media3 会话通过 libVLC 只播放音频。它绘制通知和锁屏控制，播放栏在每个界面跟随它。 Android 结合音频焦点和录音元数据，不收集音频或应用身份。使用与共享唤醒词监听器相同的 16 kHz 单声道格式进行语音识别时，依赖音频焦点。',
  'MusicBrainz and YouTube':
    'MusicBrainz 提供歌曲、歌手和专辑的名称。yt-dlp 通过 Chaquopy 在 Python 中运行，从 YouTube 取声音，仅限 GitHub APK。',
  Audiobooks:
    '扫描根据 OPF 元数据、标签和文件夹名将音频文件归为书籍。Android 专用 BookScreen 和 webOS/桌面版共享书籍播放器会显示封面、章节列表和全书进度。有内嵌章节标记时优先使用，否则每个音频文件作为一章。章节时间轴只能在当前章节内定位；全书进度显示为只读。切换到上一章/下一章或上一本/下一本书需要确认，并从保存的位置继续播放。 在 Android 和 Google TV 上，较晚检测到的章节标记会更新列表，而无需重新开始播放。在 Android、Google TV、webOS 和桌面版上，选择当前唯一的章节行不会使书籍回到开头。 在 Android、Google TV、LG webOS 和桌面端，有声书首先按作者浏览。全部书籍也包含作者不详的作品。',
  'Video library':
    '扫描只把每个视频的路径存进 SQLite。解析器从名称里读出剧集、季和集数，Wikidata 补充其他名称。手机通过 smbj 用 SMB 读写 LG 电视放在 NAS 电影旁的电影信息文件。',
  'Find tabs': '播放栏把带歌手和歌名的 Android 链接发给 Guitar Upscale。只有 Android 找到这个应用时按钮才会出现。',
  'Google Play build': '第二种构建类型去掉自更新、完整文件访问和在线模块。之后由 Google Play 负责更新。',
  'Voice commands':
    'sherpa-onnx 在手机上听到 Hey Lumi，Android 语音识别接收命令。匹配器找到歌曲、书或视频，再用语音合成回答。',
  'Online music':
    '在线模块通过 Chaquopy 在 Python 里运行 yt-dlp。MusicBrainz 提供歌曲名称，YouTube 提供声音，只在 64 位手机上的 GitHub APK 里。',
  'Lumiere Pro':
    'Google Play Billing 出售一个 Pro 商品，应用每次启动都向 Google Play 查询。应用里的一项检查打开语音功能并隐藏横幅。',
  'LG Magic Remote voice controls': '播放器从搜索框读取语音输入的文字，并在切歌时取消待处理的请求。',
  'Desktop voice controls': '经你同意后，浏览器会将语音转为文字。只有主框架可以访问麦克风。',
  'LG webOS app':
    '一个 TypeScript 网页用电视自带的播放器播放。同一 webOS 包里的 Node 服务通过 WebDAV 列出 U 盘和 NAS 的文件，并把文件传给网页。',
  'Optional library setup and NAS finder':
    'NasFind 在电视所在的 /24 网络中逐个探测 445 端口，并通过 NetBIOS 获取每台设备的名称。登录后由 libVLC 列出共享文件夹，媒体库文件夹把每个文件夹的类型存入 SharedPreferences。',
  'Windows and Mac app':
    'Electron 原样运行 webOS 页面及其 Node 服务。页面从自己的 lumiere:// 源加载，服务用主文件夹和磁盘代替 U 盘。',
  'Windows notification area':
    'Windows 桌面应用在关闭窗口后仍会继续播放。通知区域图标可切换播放状态，其菜单可重新打开窗口或退出应用。',
  'iPhone app':
    'iOS 17+ 客户端采用 SwiftUI 和 AVFoundation 原生实现。它使用带安全作用域的文件夹书签、保存本地播放进度，支持锁屏音频、本地化语音命令以及可选启用的 Hey Lumi。',
  'Continue Watching':
    '播放记录来自已保存的播放进度。Android Views 与 webOS 和桌面版的共享页面使用设计系统的手风琴组件。最新的一组默认展开。按类型筛选时，条目显示在同一个列表中。',
  'Film look':
    '颗粒层画在视频上方，不占用解码器，因此 HDR 和硬件解码保持不变。在 Android 12 及以上，播放器把影片帧率传给 Surface.setFrameRate。',
  'Caught songs':
    'GitHub APK 中的接收器确认消息来自 SongCatcher 后，将歌曲存入 liked-songs.db。文件夹里有的歌指向其文件，其他歌保存 YouTube 地址。',
  'Titles of films, series and books':
    '电影查询从 Wikidata 获取俄文和英文标题及年份。每个应用用一个函数拼出标题行：Android 上是 Titles.label，webOS 上是 titleLine。',
  'Library scan':
    '每个媒体库文件夹是一个带阶段的任务。一个函数根据这些任务算出已完成的比例和剩余时间：Android 上是 ScanProgress.kt，webOS 上是 scan-progress.ts，两者使用相同的测试。文件夹按设备分组，同时运行 3 组。 Lumiere 读取所选文件夹及其子文件夹。读取失败时，保留原有索引。',
  'Play all and Shuffle all on a folder':
    'Android 上的 FolderPlay.kt 和 webOS 上的 folder-play.ts 按树的顺序深度优先遍历文件夹及其每个子文件夹。歌曲进入音乐队列，视频进入视频队列，随机模式会先设置好。',
  'Breadcrumbs and one level up or down':
    'Android 上的 CrumbTrail.kt 和 webOS 上的 crumbs.ts 决定显示哪些面包屑：不超过 4 个时全部显示，否则显示第一个、省略号和最后两个。每个界面都会记住上移一级时要聚焦的行。',
  'Lumiere as the default player':
    'Android 上的 OpenActivity 接收每个视频和音乐文件，并把读取权限交给播放器。在桌面上，安装程序注册这些类型，页面通过 /luna/opened 取一次文件，并从它所在的文件夹播放。在 Android 上，Lumiere 会在专辑或歌手的歌曲列表中滚动到所选歌曲。如果歌曲不在媒体库中，Lumiere 会在“设备”中显示所在文件夹。从资源管理器或访达打开文件时，始终在“设备”中显示所在文件夹。',
  'Four home destinations and a content filter':
    '首页入口与媒体类型筛选是独立状态。设备目录遍历保留匹配文件及其上级文件夹，筛选也限制全部播放及随机播放。 目的地和媒体类型选择器是各自带边框的独立控件，间隔为 8 个逻辑单位；焦点与选中状态保持区分。 电影、剧集、动画、音乐和有声书默认按显示名称升序排列。各媒体库会分别记住所选的排序方向。',
  'Filter this list':
    'Android 从列表适配器读取每行的文字，webOS 与桌面共用的页面则从行本身读取。两者都只保留包含每个输入词的行，不区分大小写。检查分小批进行，长列表仍能流畅操作。选择结果会执行原来那一行的操作。搜索所有媒体库是独立功能，读取本地索引。',
  'Headset seeking':
    '蓝牙或系统的下一首/上一首在音乐中每次按下切换一首歌曲，在有声书和影片中则移动当前播放位置。快进和快退指令始终用于跳转播放位置。 共享快进快退策略将收到的方向指令映射为短步长或加速步长，松开时停止重复，并保存固定步长设置。可直接在“更多操作”中选择自动、5 秒、10 秒或 30 秒。',
};

export default features;
