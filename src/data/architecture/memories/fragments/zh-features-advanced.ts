import type { Arch } from '../../types';

const advanced: Arch['features'] = {
  'Memories Pro':
    'expo-iap 通过 Google Play 和 App Store 出售这项购买。每个锁定功能打开前，由一个模块检查购买。手机上的计数器保存当月的 5 次免费搜索，人物列表把照片最多的 3 个人物标为免费。',
  'Desktop sorter': '一款带 Rust 后端的 Tauri 应用整理电脑上的文件夹。它链接与手机相同的文件夹规则 crate。',
  Archive: '月份列表读取由触发器维护的每天照片数。点一下就按拍摄时间查询这个月的文件。',
  'Trip list and places map':
    '旅行列表把出国旅行和国内自驾合在一起，都来自按天统计。WebView 里的 Leaflet 按小网格的照片数画出地图。 即使日期重叠，出国旅行也会按国家显示在各自的卡片上。',
  People:
    'NAS 上的 Rust 引擎用 YuNet 和 SFace 分组人脸。手机下载结果，再把名字和合并写回 NAS。 NAS 会抽取视频帧，并发布独立的人脸分组相似度评分。应用通过一次 WebDAV 写入保存多项更正。 调整置信度上限，长按开始范围选择，或拖动滚动条跳到长列表中的任意位置。 人脸框在脸部周围留出一点空间。缩略图会以小字号显示已保存的姓名。通过同一个设置可以在各视图显示或隐藏人脸框。点击人脸框并确认，即可移除错误的关联。',
  'Journal about a person':
    '每个人在 NAS 上有一个 JSON 文件，用 If-Match 写入，两个应用都能添加记录。选中的照片和视频上传到旁边，当天的照片来自人脸分组，Cloudflare Worker 改写 Google 文档里的记录，并把应用里的修改写回去。',
  'Search by what a photo shows':
    'NAS 上的人脸引擎也用 CLIP 处理每张照片，从 362 个标签中保留最合适的。手机下载后把它们和人脸、地点结合起来。',
  'Event folders in any file browser':
    'NAS 上的 Node 容器每晚读取文件夹名中的标签，并为它们建立符号链接。Samba 跟随这些链接，SMB 客户端看到的是普通文件夹。',
  'Indexing progress page':
    '人脸引擎和索引器在 NAS 上写状态文件。Node 服务器把它们变成一个用服务器推送事件更新的实时页面。',
  'Albums about a person': '相册文件记下这个人、出生日期和笔记。NAS 上的相册服务器按年龄的每一年排列照片。',
  'Turn a photo': '人脸引擎把每张照片转 90、180 和 270 度再试。手机设好 EXIF 方向，检查后替换 NAS 上的文件。',
  'Edit a photo': 'Konva 在 Expo DOM 组件里运行编辑器。“保存副本”把 JPEG 写到手机和 NAS，“保存”在比对字节后替换文件。',
  'Draw a new picture': '同一个 Konva 编辑器在空白画布上打开。保存时按上传规则把画写到手机和 NAS。',
  'Photos on the phone':
    '一个用 Kotlin 写的本地 Expo 模块凭一次授权读取相机文件夹。其中的文件和 NAS 文件进入同一个索引。',
  Settings: '小的设置值放在 expo-sqlite 的键值存储里，启动时载入。NAS 密码放在安全存储里。',
  'Duplicates on the NAS':
    '索引按拍摄时间和大小对 NAS 文件分组。可选的 NAS 索引器用 SHA-256 检查文件内容。索引器不可用时，应用通过 WebDAV 比对文件字节。',
  Updates: '一个共用的更新包读取最新的 GitHub 发布，并打开 Android 安装程序。Google Play 版本把它换成空的占位模块。',
  'Light, blur and fonts': 'Konva 滤镜先应用颜色滑块，再在椭圆或条带周围加模糊。每段文字保留自己的字体家族。',
  'On the iPhone':
    '针对 iOS 的文件把 Android 模块换成照片图库、URLSession 和 App Store 的版本。文件夹规则以 Rust XCFramework 的形式经 Swift 运行。',
  'Keep selected phone copies during cleanup':
    '已验证路径的选中状态与 NAS 预览独立。确认后仅将选中的路径传递给现有最终验证与安全删除流程。',
  'Recover public album media': '浏览器追踪当前媒体请求并在关闭时恢复焦点。忽略过期响应，重试与下载均为明确操作。',
};

export default advanced;
