import { defineCopy } from './i18n/define.ts';
import ru from './i18n/text/campaign-notebook/ru.ts';
import de from './i18n/text/campaign-notebook/de.ts';
import fr from './i18n/text/campaign-notebook/fr.ts';
import es from './i18n/text/campaign-notebook/es.ts';
import zh from './i18n/text/campaign-notebook/zh.ts';
import ja from './i18n/text/campaign-notebook/ja.ts';
import ko from './i18n/text/campaign-notebook/ko.ts';
import nb from './i18n/text/campaign-notebook/nb.ts';

/** Campaign progress, construction hint and notebook record text. */
const en = {
  loading: 'Loading progress on this device…',
  partial: 'Some saved progress is unavailable. Reopen the campaign to retry.',
  stored: 'Progress is stored on this device. Shared victories are recorded from the server.',
  hintUnavailable: 'Construction hint unavailable.',
  hintInvalid: 'Invalid construction hint response.',
  hintNotSaved: 'Hint shown. Could not save hint history on this device.',
  hintFailed: 'Could not load the construction hint. Please try again.',
  invalidIdentity: 'Invalid mission identity',
  invalidRecord: 'Invalid campaign notebook record',
  mismatchedBest: 'Mismatched campaign best result',
  mismatchedVersions: 'Mismatched campaign versions',
  invalidResult: 'Invalid campaign result',
  invalidInventory: 'Invalid campaign result inventory',
  inventoryCount: 'Campaign result inventory does not match its part count',
  invalidRun: 'Invalid observed run',
  invalidHintStage: 'Invalid hint stage',
};
export type CampaignNotebookText = {
  loading: string;
  partial: string;
  stored: string;
  hintUnavailable: string;
  hintInvalid: string;
  hintNotSaved: string;
  hintFailed: string;
  invalidIdentity: string;
  invalidRecord: string;
  mismatchedBest: string;
  mismatchedVersions: string;
  invalidResult: string;
  invalidInventory: string;
  inventoryCount: string;
  invalidRun: string;
  invalidHintStage: string;
};

export const campaignNotebookCopy = defineCopy('campaign.notebook', en, { ru, de, fr, es, zh, ja, ko, nb });
