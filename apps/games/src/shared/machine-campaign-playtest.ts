import { CAMPAIGN_CHAPTERS, CURATED_CAMPAIGN } from './machine-curated-campaign.ts';
import { decodePlaytestSessions } from './machine-campaign-playtest-record.ts';

const median = (values: number[]) => {
  const sorted = values.toSorted((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length ? (sorted[mid] + sorted[Math.ceil(sorted.length / 2) - 1]) / 2 : null;
};

export function campaignPlaytestReport(input: unknown) {
  const sessions = decodePlaytestSessions(input);
  const chapters = CAMPAIGN_CHAPTERS.map(({ id, title }) => {
    const records = sessions.filter((session) => session.chapter === id);
    const observations = records.flatMap((session) => session.observations);
    const missions = CURATED_CAMPAIGN.filter((mission) => mission.chapter === id);
    const coverage = missions.map((mission) => ({
      missionId: mission.id,
      title: mission.title,
      participants: records.filter((session) => session.observations.some((o) => o.missionId === mission.id)).length,
    }));
    const completed = observations.filter((o) => o.completed).length;
    const unaided = observations.filter((o) => o.completed && o.highestHint === 0 && !o.assisted).length;
    const tutorial = observations.filter((o) =>
      missions.some((m) => m.id === o.missionId && m.difficulty === 'Foundation'),
    );
    const tutorialUnaided = tutorial.filter((o) => o.completed && o.highestHint === 0 && !o.assisted).length;
    return {
      id,
      title,
      participants: records.length,
      observations: observations.length,
      completionRate: observations.length ? completed / observations.length : null,
      unaidedCompletionRate: observations.length ? unaided / observations.length : null,
      medianAttempts: median(observations.map((o) => o.attempts)),
      medianSeconds: median(observations.map((o) => o.elapsedSeconds)),
      hintsUsed: observations.filter((o) => o.highestHint > 0).length,
      abandonment: observations.filter((o) => !o.completed).map((o) => ({ missionId: o.missionId, at: o.abandonedAt })),
      coverage,
      tutorialUnaidedRate: tutorial.length ? tutorialUnaided / tutorial.length : null,
      ready:
        records.length >= 5 &&
        coverage.every((mission) => mission.participants >= 5) &&
        (tutorial.length === 0 || tutorialUnaided / tutorial.length >= 0.8),
    };
  });
  return {
    schemaVersion: 1,
    releaseSha: sessions[0]?.releaseSha ?? null,
    ready: chapters.every((chapter) => chapter.ready),
    chapters,
  };
}
