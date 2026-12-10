import { defineCopy, fill } from './i18n/define.ts';
import { profileSyncEurope, type ProfileSyncCopy } from './i18n/text/profile-sync.ts';

const asiaNordic: Record<'zh' | 'ja' | 'ko' | 'nb', ProfileSyncCopy> = {
  zh: {
    note: '练习进度会在你已登录的设备之间同步。它仍属于个人且未经验证。',
    action: '立即同步个人进度',
    syncing: '正在同步个人进度…',
    synced: '个人进度已同步：此档案中有 {count} 个已完成的任务。',
    tooLarge: '个人进度过大，无法同步。请改为导出备份文件。',
    failed: '个人进度同步失败。进度仍保存在此设备上；请稍后重试。',
    session: '档案会话已更改。请刷新档案后重试。',
  },
  ja: {
    note: '練習の進行状況は、サインインした端末間で同期されます。個人用で、検証済みではありません。',
    action: '個人の進行状況を今すぐ同期',
    syncing: '個人の進行状況を同期しています…',
    synced: '個人の進行状況を同期しました：このプロフィールで {count} 件のミッションを完了しています。',
    tooLarge: '個人の進行状況が大きすぎて同期できません。代わりにバックアップファイルを書き出してください。',
    failed: '同期できませんでした。進行状況はこの端末に残っています。後でもう一度お試しください。',
    session: 'プロフィールのセッションが変わりました。プロフィールを更新してもう一度お試しください。',
  },
  ko: {
    note: '연습 진행 상황은 로그인한 기기 사이에서 동기화됩니다. 개인 기록이며 검증되지 않은 상태로 남습니다.',
    action: '지금 개인 진행 상황 동기화',
    syncing: '개인 진행 상황을 동기화하는 중…',
    synced: '개인 진행 상황을 동기화했습니다: 이 프로필에서 완료한 미션 {count}개.',
    tooLarge: '개인 진행 상황이 너무 커서 동기화할 수 없습니다. 대신 백업 파일을 내보내세요.',
    failed: '동기화하지 못했습니다. 진행 상황은 이 기기에 남아 있습니다. 나중에 다시 시도하세요.',
    session: '프로필 세션이 바뀌었습니다. 프로필을 새로 고친 뒤 다시 시도하세요.',
  },
  nb: {
    note: 'Øvingsfremdriften synkroniseres mellom enhetene du er logget inn på. Den forblir personlig og ubekreftet.',
    action: 'Synkroniser personlig fremdrift nå',
    syncing: 'Synkroniserer personlig fremdrift…',
    synced: 'Personlig fremdrift synkronisert: {count} fullførte oppdrag på denne profilen.',
    tooLarge: 'Den personlige fremdriften er for stor til å synkroniseres. Eksporter en sikkerhetskopi i stedet.',
    failed: 'Synkroniseringen mislyktes. Fremdriften ligger fortsatt på denne enheten; prøv igjen senere.',
    session: 'Profiløkten er endret. Oppdater profilen og prøv igjen.',
  },
};

const { en, ...europe } = profileSyncEurope;
const resolveProfileSync = defineCopy('profile.sync', en, { ...europe, ...asiaNordic });

export function profileSyncCopy(locale?: string) {
  const copy = resolveProfileSync(locale);
  return { ...copy, syncedCount: (count: number) => fill(copy.synced, { count }) };
}
