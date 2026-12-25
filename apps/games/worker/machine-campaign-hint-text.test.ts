import { describe, expect, it } from 'vitest';
import { CAMPAIGN_HINT_PATH, campaignHintResponse } from './machine-campaign-hint.ts';
import en from '../src/kinetic/i18n/missions/final/en.json' with { type: 'json' };
import ru from '../src/kinetic/i18n/missions/final/ru.json' with { type: 'json' };
import ja from '../src/kinetic/i18n/missions/final/ja.json' with { type: 'json' };

const hint = async (query: string) =>
  campaignHintResponse(new Request('https://games.example.test' + CAMPAIGN_HINT_PATH + query)).json();

describe('translated construction hints', () => {
  it('serves a curated construction hint in the requested language', async () => {
    const key = Object.keys(en)[0] as keyof typeof en;
    const missionId = Number(key.split('.')[1]);
    expect(await hint('?mission=' + missionId + '&lang=ru')).toEqual({ missionId, hint: ru[key] });
    expect(await hint('?mission=' + missionId + '&lang=ja')).toEqual({ missionId, hint: ja[key] });
    expect(await hint('?mission=' + missionId)).toEqual({ missionId, hint: en[key] });
  });

  it('serves a room that still runs a replaced mission the construction of its revision', async () => {
    for (const [old, listed] of [
      [-3, -408],
      [-388, -461],
    ]) {
      // prettier-ignore
      const now = (await hint('?mission=' + listed + '&lang=ru')) as { hint: string };
      expect(await hint('?mission=' + old + '&lang=ru')).toEqual({ missionId: old, hint: now.hint });
      expect(now.hint).toMatch(/[а-я]{4}/);
    }
  });
});
