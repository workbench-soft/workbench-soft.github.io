import type { LibraryText } from './en.ts';

/** Korean text for `library-copy.ts`. */
export default {
  lessonParts: '현재 연습에서 쓰는 부품입니다.',
  showAll: {
    one: '부품 {n}개 모두 보기',
    few: '부품 {n}개 모두 보기',
    many: '부품 {n}개 모두 보기',
    other: '부품 {n}개 모두 보기',
  },
  availableOnly: '사용 가능만',
  showUnavailable: '사용 불가 부품 보기',
  findOrFilter: '부품 찾기 또는 필터',
  category: '부품 분류',
  allCategories: '모든 분류',
  categories: {
    Payload: '화물',
    Structure: '구조',
    Power: '동력',
  },
  collection: '부품 모음',
  lesson: '레슨 부품',
  all: '모든 부품',
  favorites: '즐겨찾기',
  recent: '최근',
  find: '부품 찾기',
  placeholder: '이름, 재료 또는 용도',
  searchHelp: '영어로 검색하세요. 예: “wood”, “cog”, “lift”. 크기는 장면 픽셀 단위입니다.',
  expandAll: '모두 펼치기',
  collapseAll: '모두 접기',
  connect: '＋ 부품 연결',
} satisfies LibraryText;
