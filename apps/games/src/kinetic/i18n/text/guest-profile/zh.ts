import type en from './en.ts';

export default {
  requestFailed: '档案请求失败（{status}）。',
  progressUnavailable: '档案进度不可用。',
  invalidProfile: '档案响应无效。',
  enterCode: '请输入完整的转移码。',
  invalidIdentity: '档案标识无效。',
  invalidDeletion: '档案删除确认无效。',
  invalidTransfer: '转移响应无效。',
  linkChanged: '工坊关联或档案会话已更改。请刷新后重试。',
  unlinkUnavailable: '暂时无法解除工坊关联（{status}）。',
  invalidUnlink: '解除工坊关联的响应无效。',
  invalidLink: '关联工坊的响应无效。',
  linkLimit: '已达到工坊或档案的关联上限。现有关联仍然可用。',
  alreadyLinked: '工坊已关联，或档案会话已更改。请刷新后重试。',
  linkUnavailable: '暂时无法关联工坊（{status}）。',
} satisfies typeof en;
