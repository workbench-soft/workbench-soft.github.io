import type { ReplayPlayerText } from './index.ts';

const ko: ReplayPlayerText = {
  launcher: {
    title: '실행 리플레이',
    description: '일시 정지한 실행을 기록하고 타임라인을 탐색한 뒤 리플레이를 저장하거나 내보내세요.',
    capture: '리플레이 기록',
    library: '리플레이 보관함 열기',
    opening: '리플레이 스튜디오를 여는 중…',
    ready: '현재 실행을 기록할 수 있습니다.',
    reconnect: '리플레이를 기록하려면 다시 연결하세요.',
    unavailable: '이 방에서는 리플레이를 기록할 수 없습니다.',
    pause: '현재 실행을 기록하려면 시뮬레이션을 일시 정지하세요.',
    run: '리플레이를 기록하기 전에 기계를 실행하거나 한 단계 진행하세요.',
    saving: '시뮬레이션 저장이 끝날 때까지 기다리세요.',
  },
  playback: {
    preview: '읽기 전용 리플레이 미리 보기',
    canvas: '리플레이 기계 미리 보기',
    fit: '현재 프레임에 맞추기',
    zoomIn: '확대',
    zoomOut: '축소',
    zoomInLabel: '리플레이 확대',
    zoomOutLabel: '리플레이 축소',
    help: '드래그해 이동하세요. 미리 보기에 초점이 있을 때: 화살표로 이동, +/−로 확대·축소, F로 맞추기. 타임라인은 화살표 키, Home, End를 지원합니다.',
    physics:
      '물리는 초당 60개의 고정 단계로 재현됩니다. 움직임은 초당 15개 샘플로 보간되고, 신호는 마지막 샘플 상태를 유지합니다.',
    position: '리플레이 위치',
    play: '미리 보기 재생',
    pause: '미리 보기 일시 정지',
    start: '처음으로',
    previous: '−4 단계',
    next: '+4 단계',
    previousLabel: '−4 단계, 이전 샘플',
    nextLabel: '+4 단계, 다음 샘플',
    speed: '재생 속도',
    timelineText: '{end}초 중 {now}초',
    clockText: '{now} / {end}초 · {tick}단계',
  },
};
export default ko;
