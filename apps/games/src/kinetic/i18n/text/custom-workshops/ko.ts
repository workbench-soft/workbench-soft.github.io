import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  heading: '내 작업실',
  intro: '저장한 구성을 이어 하거나, 로컬 설계도를 복구하거나, 공유 작업실에서 자유롭게 만드세요.',
  openFree: '자유 작업실 열기',
  openSaved: '저장한 설계도 열기',
  free: '자유 작업실',
  current: '현재 작업실',
  resume: '이어 하기',
  empty: '연결하면 저장한 작업실 링크가 여기에 나타납니다.',
  viewer: '검증된 읽기 전용 미션',
  access: '보기 권한 · 읽기 전용 미션',
  remixOf: '리믹스 원본 리비전: {id}',
  summary: forms(
    '배달 목표: ({x}, {y}). 최대 {n}초. 부품 예산: {budget}.',
    '배달 목표: ({x}, {y}). 최대 {n}초. 부품 예산: {budget}.',
  ),
  stock: '사용 가능한 부품 재고',
  askOwner: '구성을 만들려면 소유자에게 플레이어 링크를 요청하세요. 보기 권한에는 비공개 해법이 포함되지 않습니다.',
  close: '미션 보기 닫기',
} satisfies typeof en;
