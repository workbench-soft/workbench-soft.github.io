import type { Arch } from '../../types';

const core: Arch['features'] = {
  'Daily reminder':
    'expo-notifications 保存接下来 7 天的单次提醒，由后台任务根据索引安排。当天若有出国旅行，就选那一年。',
  Memories: '查询一张按天统计照片数的表，找出这个日期有照片的每一年。触发器维护这张表，因此不必读取文件行。',
  Trips:
    '应用从按天统计中切出连续的出国日子。旅行链接打开从第一天到最后一天的照片。 在设置的家页面添加曾居住的地点和日期。Memories 按当时的居住地点识别这段时间内的旅行。 应用在离线地点数据库中搜索，并根据每张照片的日期确定当时的家。连接到同一个 NAS 图库的手机通过 WebDAV 共享这些设置。',
  Photos: 'FlashList 绘制屏幕上和下一屏的图块。每个图块显示手机缓存里的 EXIF 小缩略图。',
  'Filter by place': '地点搜索从按天统计中读取国家和地点。所选地点成为每次图库查询的又一个条件。',
  'Camera and drone shots': '同步时由 EXIF 型号或文件名判断是手机、相机还是无人机。索引为每个文件记下结果。',
  'Tile size': '捏合手势处理器把每行设为 1 到 6 个图块。一个保存的值控制每个网格。',
  'Send many photos at once': '应用把选中的文件复制到缓存，每次 3 个。一个小型原生模块一次性交给系统分享面板。',
  'Share an album by link':
    '应用通过 WebDAV 在 NAS 上写入相册文件。NAS 上的 Node 服务器经 Tailscale Funnel 展示它，预览图由 sharp 生成。',
  'Memories in the browser':
    'NAS 上的 Node 服务器提供网页版，并在同一地址转发 WebDAV。Tailscale Serve 让它只在 tailnet 内可见。',
  Organize:
    '每张卡片运行一项任务：整理相机照片、上传或释放空间。文件移动前，Rust 文件夹规则先规划文件夹和名称。 在 Android 上，共用的写入队列防止整理和传输同时修改同一文件。卡片显示各步骤的实际文件进度或不确定进度指示，并保留结果。停止会立即切断正在进行的读取，已发给 NAS 的改动在后台完成。NAS 不再响应时，任务会在当前文件处暂停。',
  'Synced photos stay for a chosen time':
    '索引记录每次上传完成的时间。到了所选期限，后台任务会再次检查 NAS 上的副本，然后才删除手机上的文件。',
  'Import from Google Photos':
    'Google 相册的 Picker API 只显示用户选中的项目。应用把它们下载到相机文件夹，再由上传接手。',
  'Sort picked photos on the NAS':
    'Rust 文件夹规则为每个文件规划新的文件夹和名称。WebDAV MOVE 把文件放过去，手机索引随即跟上。检查页面用红色显示旧路径，用绿色显示新路径。整理过程中，Organize 标题会显示源文件夹。 整理某个月份时，2025/5 和 2025/05 之类的文件夹会合并到 2025/05。整理旧的旅行导出文件夹时，城市和相册合集会归入同一个旅行文件夹。带编号的相册副本会合并。',
  Viewer: 'expo-image 在缓存的缩略图上显示完整照片。expo-video 用范围请求从 NAS 流式播放视频。',
  'Connect to the NAS': 'mDNS 搜索列出 Wi-Fi 里的设备，探测找到 WebDAV 端口。登录信息存在手机的安全存储里。',
  'Photos away from home': '启动时和每次网络变化时探测家里的地址。没有回应时，应用改用 Tailscale 地址。',
  'Sync progress': '横幅读取手机上实时的同步状态。NAS 部分来自索引器每分钟写入的状态文件。',
  'Mobile data': '使用移动数据时，每项 NAS 任务前都有一道检查。保存的答案决定任务运行还是等 Wi-Fi。',
  'Index from the NAS':
    'NAS 上的 Node 容器直接从本机磁盘读文件头，并在照片旁写入索引文件。手机下载后合并自己缺少的行。',
  'Move the index to a new phone':
    'SQLite 把索引中的 NAS 部分复制成一个文件，交给分享面板。新手机挂载这个文件并复制其中的行。',
  Language: 'i18next 保存 9 个语言包，expo-localization 读取手机语言。设置里的选择优先，并重新安排提醒。',
  Theme: '一个调色板含浅色和深色两套颜色。页面通过一个钩子读取，跟随手机或保存的选择。',
  'Ads and remove ads':
    '用户同意后，Google Mobile Ads 显示 AdMob 横幅和全屏广告。expo-iap 通过 Google Play 出售去广告。',
};

export default core;
