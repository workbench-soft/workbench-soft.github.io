import { defineCopy } from './i18n/define.ts';
import { ownerRecoveryEurope, type OwnerRecoveryCopy } from './i18n/text/owner-recovery.ts';

const asiaNordic: Record<'zh' | 'ja' | 'ko' | 'nb', OwnerRecoveryCopy> = {
  zh: {
    action: '在此设备上恢复所有者权限',
    explain: '其他设备上的所有者权限将停止，直到它们再次用此档案恢复。',
    confirm: '确认恢复所有者',
    cancel: '取消恢复所有者',
    working: '正在恢复所有者权限…',
    recovered: '所有者权限已恢复。正在重新连接…',
    member: '此设备已可访问这个工坊。',
    notLinked: '此档案未关联到工坊所有者。',
    unavailable: '无法恢复所有者权限。请重试。',
  },
  ja: {
    action: 'この端末でオーナー権限を復元',
    explain: 'ほかの端末のオーナー権限は、このプロフィールで再び復元するまで使えなくなります。',
    confirm: 'オーナー復元を確定',
    cancel: 'オーナー復元をやめる',
    working: 'オーナー権限を復元しています…',
    recovered: 'オーナー権限を復元しました。再接続しています…',
    member: 'この端末はすでにこの工房にアクセスできます。',
    notLinked: 'このプロフィールは工房のオーナーにリンクされていません。',
    unavailable: 'オーナー権限を復元できません。もう一度お試しください。',
  },
  ko: {
    action: '이 기기에서 소유자 권한 복구',
    explain: '다른 기기의 소유자 권한은 이 프로필로 다시 복구할 때까지 중지됩니다.',
    confirm: '소유자 복구 확인',
    cancel: '소유자 복구 취소',
    working: '소유자 권한을 복구하는 중…',
    recovered: '소유자 권한을 복구했습니다. 다시 연결하는 중…',
    member: '이 기기는 이미 이 작업실에 접근할 수 있습니다.',
    notLinked: '이 프로필은 작업실 소유자와 연결되어 있지 않습니다.',
    unavailable: '소유자 복구를 사용할 수 없습니다. 다시 시도하세요.',
  },
  nb: {
    action: 'Gjenopprett eiertilgang på denne enheten',
    explain: 'Eiertilgangen stopper på andre enheter til de gjenoppretter den med denne profilen.',
    confirm: 'Bekreft gjenoppretting av eier',
    cancel: 'Avbryt gjenoppretting av eier',
    working: 'Gjenoppretter eiertilgang…',
    recovered: 'Eiertilgangen er gjenopprettet. Kobler til på nytt…',
    member: 'Denne enheten har allerede tilgang til verkstedet.',
    notLinked: 'Denne profilen er ikke koblet til eieren av verkstedet.',
    unavailable: 'Gjenoppretting av eier er utilgjengelig. Prøv igjen.',
  },
};

const { en, ...europe } = ownerRecoveryEurope;
export const ownerRecoveryCopy = defineCopy('room.ownerRecovery', en, { ...europe, ...asiaNordic });
