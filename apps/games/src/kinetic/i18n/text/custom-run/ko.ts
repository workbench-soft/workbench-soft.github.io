import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  checking: '근처 받침 위치 확인 중…',
  simulating: '장치를 시뮬레이션하는 중…',
  solved: forms('로컬에서 {n}틱 만에 성공!', '로컬에서 {n}틱 만에 성공!'),
  trivial: '잘못된 챌린지: 시작 장면이 이미 이깁니다.',
  missed: '목표에 닿지 못했습니다. 장치를 고치고 다시 해 보세요.',
  cancelled: '시뮬레이션을 취소했습니다. 장치는 그대로입니다.',
  autoSave: '변경 내용은 이 기기에 자동으로 저장됩니다.',
  savingRecovery: '복구 저장 중…',
  recoverySaved: '복구를 이 기기에 저장했습니다.',
  notSaved: '복구를 저장하지 못했습니다. {detail}',
} satisfies typeof en;
