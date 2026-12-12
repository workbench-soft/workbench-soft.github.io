import { describe, expect, it } from 'vitest';
import { KINETIC_LANGS } from './lang.ts';
import { campaignDialogCopy } from '../../components/kinetic/campaign-dialog-copy.ts';
import { campaignTabsCopy } from '../../components/kinetic/campaign-tabs-copy.ts';

describe('campaign shell copy', () => {
  it('preserves the English names and selects the requested locale', () => {
    expect(campaignTabsCopy('en').custom).toBe('Custom');
    expect(campaignDialogCopy('en').mapName).toBe('Campaign map');
    expect(campaignTabsCopy('ru-RU').custom).toBe('Свои');
    expect(campaignDialogCopy('ja-JP').campaign).toBe('キャンペーン');
    expect(campaignDialogCopy('unsupported').lang).toBe('en');
  });

  it.each(KINETIC_LANGS)('keeps distinct tabs and both visible campaign names in %s', (lang) => {
    const tabs = campaignTabsCopy(lang);
    expect(new Set([tabs.curated, tabs.generated, tabs.custom]).size).toBe(3);
    const copy = campaignDialogCopy(lang);
    const spoken = copy.mapName.toLowerCase().replace(/[:—]/gu, ' ').replace(/\s+/gu, ' ').trim();
    expect(spoken).toBe(`${copy.campaign.toLowerCase()} ${copy.map.toLowerCase()}`);
  });
});
