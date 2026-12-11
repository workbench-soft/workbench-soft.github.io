import { defineCopy } from './i18n/define.ts';
import { invitationListEurope, type InvitationListCopy } from './i18n/text/invitation-list.ts';

const asiaNordic: Record<'zh' | 'ja' | 'ko' | 'nb', InvitationListCopy> = {
  zh: {
    refresh: '显示未使用的邀请',
    empty: '没有未使用的邀请。',
    editor: '编辑者',
    viewer: '观看者',
    expires: '到期',
    cancel: '取消邀请',
    confirm: '停用此邀请链接？其他链接和参与者仍可访问。',
    keep: '保留邀请',
    cancelled: '邀请已取消。其链接已失效。',
    failed: '无法更新邀请。请重试。',
  },
  ja: {
    refresh: '未使用の招待を表示',
    empty: '未使用の招待はありません。',
    editor: '編集者',
    viewer: '閲覧者',
    expires: '有効期限',
    cancel: '招待を取り消す',
    confirm: 'この招待リンクを無効にしますか？ほかのリンクと参加者はそのまま使えます。',
    keep: '招待を残す',
    cancelled: '招待を取り消しました。このリンクはもう使えません。',
    failed: '招待を更新できませんでした。もう一度お試しください。',
  },
  ko: {
    refresh: '사용하지 않은 초대 보기',
    empty: '사용하지 않은 초대가 없습니다.',
    editor: '편집자',
    viewer: '관람자',
    expires: '만료',
    cancel: '초대 취소',
    confirm: '이 초대 링크를 중지할까요? 다른 링크와 참가자는 계속 이용할 수 있습니다.',
    keep: '초대 유지',
    cancelled: '초대를 취소했습니다. 이 링크는 더 이상 작동하지 않습니다.',
    failed: '초대를 업데이트하지 못했습니다. 다시 시도하세요.',
  },
  nb: {
    refresh: 'Vis ubrukte invitasjoner',
    empty: 'Ingen ubrukte invitasjoner.',
    editor: 'Redigerer',
    viewer: 'Tilskuer',
    expires: 'Utløper',
    cancel: 'Avbryt invitasjon',
    confirm: 'Stoppe denne invitasjonslenken? Andre lenker og deltakere beholder tilgangen.',
    keep: 'Behold invitasjonen',
    cancelled: 'Invitasjonen er avbrutt. Lenken virker ikke lenger.',
    failed: 'Kunne ikke oppdatere invitasjonene. Prøv igjen.',
  },
};

const { en, ...europe } = invitationListEurope;
export const invitationListCopy = defineCopy('room.invitationList', en, { ...europe, ...asiaNordic });
