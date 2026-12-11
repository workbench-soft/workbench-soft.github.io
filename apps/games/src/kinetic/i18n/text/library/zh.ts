import type { LibraryText } from './en.ts';

/** Chinese text for `library-copy.ts`. */
export default {
  lessonParts: '这些是当前练习使用的零件。',
  showAll: {
    one: '显示全部 {n} 个零件',
    few: '显示全部 {n} 个零件',
    many: '显示全部 {n} 个零件',
    other: '显示全部 {n} 个零件',
  },
  availableOnly: '仅显示可用',
  showUnavailable: '显示不可用零件',
  findOrFilter: '查找或筛选零件',
  category: '零件类别',
  allCategories: '所有类别',
  categories: {
    Payload: '载荷',
    Structure: '结构',
    Power: '动力',
  },
  collection: '零件集合',
  lesson: '课程零件',
  all: '全部零件',
  favorites: '收藏',
  recent: '最近使用',
  find: '查找零件',
  placeholder: '名称、材料或用途',
  searchHelp: '请用英文搜索，如“wood”“cog”或“lift”。尺寸以场景像素显示。',
  expandAll: '全部展开',
  collapseAll: '全部收起',
  connect: '＋ 连接零件',
} satisfies LibraryText;
