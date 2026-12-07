import type { Arch } from '../types';
import design from './fragments/zh-design';
import advanced from './fragments/zh-features-advanced';
import core from './fragments/zh-features-core';

const arch: Arch = {
  summary:
    '一款 Expo 应用运行在 Android、iPhone 和浏览器上，通过 WebDAV 读取家中 NAS 的照片，并维护自己的 SQLite 索引。NAS 上可选的容器负责索引照片、按人分组人脸和提供相册链接。',
  parts: [
    { name: 'Expo 和 React Native', role: 'Android 应用、iPhone 应用和浏览器版共用一套代码。' },
    { name: 'expo-sqlite', role: '手机上的索引，记下每个文件的日期、地点和设备。' },
    { name: 'WebDAV', role: '与 NAS 的唯一通道，用于列目录、读文件头、上传和移动。' },
    { name: 'folder-rules crate', role: '用 Rust 写的年份、地点和日期文件夹规则，与桌面整理工具共用。' },
    { name: 'places.db', role: '应用内置的 GeoNames 和 OpenStreetMap 数据，离线给地点命名。' },
    { name: 'NAS 上的 Node 容器', role: 'NAS 上的快速索引器、相册页面和浏览器版应用。' },
    { name: 'Rust 人脸引擎', role: '在 NAS 上通过 tract 运行 YuNet 和 SFace，按人分组人脸。' },
    { name: 'Konva 照片编辑器', role: '放在 Expo DOM 组件里的一个编辑器，与 Shuttrix 和桌面版共用。' },
  ],
  flow: [
    '后台任务每隔几小时列出 NAS 的文件夹。',
    '它只读取每个新文件的文件头，取日期和 GPS。',
    '离线地点库给出地名，SQLite 存下这一行。',
    '任务为接下来 7 天安排提醒。',
    '各个页面查询索引，并从 NAS 流式加载完整照片。',
  ],
  links: [
    { to: 'media-organizer', text: '桌面整理工具链接同一套 Rust 文件夹规则，并显示同一个编辑器。' },
    { to: 'shuttrix', text: '这款相机共用照片编辑器、地点查找和地点地图。' },
    { to: 'keeppad', text: 'Keeppad 通过 Android 提供程序，把笔记加进 NAS 上某个人的日记。' },
    { to: 'memories-demo-webdav', text: 'Google Play 审核用这台示例 NAS 登录。' },
    { to: 'Tailscale', text: '第二个地址让人在外也能连上 NAS。Funnel 提供相册链接。' },
  ],
  design,
  features: { ...core, ...advanced },
};

export default arch;
