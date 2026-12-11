import type en from './en.ts';

export default {
  manage: '미션 공유 관리',
  note: '링크로 이 리비전에 7일 동안 접근할 수 있습니다. 참고 해답은 비공개로 유지됩니다.',
  legend: '검증된 리비전 공유',
  revision: '공유할 리비전',
  mode: '접근 모드',
  options: {
    player: '플레이어: 로컬에서 만들고 테스트',
    viewer: '뷰어: 보기만',
    editor: '편집자: 비공개 리믹스 만들기',
  },
  modes: { player: '플레이어', viewer: '뷰어', editor: '편집자' },
  generate: '{mode} 링크 만들기 또는 바꾸기',
  revoke: '{mode} 링크 취소',
  copy: '이 {mode} 링크 복사',
  expires: '만료: {time}.',
  keep: '이 링크를 안전한 곳에 보관하세요. 서버에는 평문으로 저장되지 않습니다.',
  generating: '{mode} 링크 만드는 중…',
  revoking: '접근 취소 중…',
  ready: '링크가 준비되었습니다. 이 리비전과 모드의 이전 링크는 이제 무효입니다.',
  revoked: '링크를 취소했습니다. 이미 내려받은 사본은 남아 있습니다.',
  editorRegion: '공유 미션 편집기',
  editorIntro: '편집자 권한 · 내 구성으로 나만의 비공개 초안을 만드세요. 원본 미션은 바꿀 수 없습니다.',
} satisfies typeof en;
