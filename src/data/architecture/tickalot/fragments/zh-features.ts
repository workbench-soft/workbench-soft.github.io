import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Share by link':
    'Firestore 存着每个共享清单的副本，链接里带着它的随机 id。每部手机先把改动存进 SQLite，网络恢复后再发出。',
  'Base list': '从基础清单生成的清单会复制每个基础条目，并记住各自跟随哪一个。基础清单的改动会传到用户没改过的副本。',
  'Typing and dictating':
    '手机上基于规则的解析器，靠表情词典和数字拆分句子。expo-speech-recognition 通过手机的语音服务把语音转成文字。',
  Pictures: '应用内的词典按名称配上表情和分区，支持英语和俄语。照片压成一张小 JPEG，跟着条目一起走。',
  'The store and the walk through it':
    'OpenStreetMap 的 Overpass 和 Nominatim 找到商店。应用从勾选顺序学会分区的先后，并存进 SQLite。',
  'Shared aisles':
    '货架和路线存在 Firestore 里，按商店的 OpenStreetMap id 归类。选了这家店的手机都会读取，新输入的货架号会立刻上传。',
  'Prices at Coles and Woolworths':
    '手机读取各家网站的搜索，把第一个商品在 SQLite 里存一天。单位价格更低的那家显示为绿色。',
  'Packing for a trip': '打包清单是 SQLite 里基础打包清单的副本。共享时和其他清单一样走 Firestore。',
  'Things to see':
    '城市来自 Wikipedia，景点来自 Tripforge 的 Worker 或 Wikidata。手机上的 k-means 步骤把景点分到各天。',
  'Lists that are done': '手机上的计时器在最后一次勾选 3 小时后，或 2 周没有改动后，把清单移进归档。',
  'Light and dark': '主题通过 React Native 跟随手机，或者跟随设置里的选择，选择保存在设备上。',
  Updates: 'GitHub 版本向 GitHub releases 查询更新的 APK，并打开 Android 安装器。Google Play 版本不含这个模块。',
  Ads: 'AdMob 在 Google 的同意表单之后显示横幅和全屏广告。去广告购买由 Google Play Billing 出售。',
  'Tick-a-Lot Pro':
    'Google Play Billing 经由 expo-iap 出售 Pro，应用每次启动都会再问一次 Play。一个模块决定每处锁定。',
  'The weekly shop for two':
    '一部手机从基础清单生成清单，并通过 Firestore 共享。另一部负责勾选，每次勾选几秒内同步回来。',
  'Songs to learn': '歌曲解析器只在逗号处拆分。每首歌都有指向 Guitar Upscale 以及和弦、谱子和视频网站的搜索链接。',
  'Changing and deleting':
    '每个字段在用户离开时写入 SQLite。删除只给这一行做标记，所以撤销和另一部手机都能正常工作。',
  Languages: 'i18next 管理 9 个语言包，expo-localization 读取手机语言。清单里的文字保持输入时的样子。',
  'Finding Tick-a-Lot in search':
    'Expo 导出之后，构建脚本把指南、关于页和站点地图写成纯 HTML。应用页面带 noindex，因为上面是个人的清单。',
  'Open source licences': '一个构建任务把每个依赖包的许可文本收进应用里的一个文件。设置页面从这个文件列出它们。',
  'Long lists': '工作室的 fast-scroll 包包住每个长列表。列表每帧跟随滑块移动，隐藏的滑块让点按穿过。',
  'Saving edits and recovering Undo':
    '表单保留最新的编辑草稿，直到持久化写入得到确认。导航会等待尚未完成的写入，撤销提示栏则保留失败的恢复操作以供重试。',
};

export default features;
