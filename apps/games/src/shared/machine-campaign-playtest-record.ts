import { curatedMission } from './machine-curated-campaign.ts';

export type PlaytestObservation = {
  missionId: number;
  attempts: number;
  highestHint: number;
  completed: boolean;
  assisted: boolean;
  elapsedSeconds: number;
  abandonedAt?: string;
};
export type PlaytestSession = {
  schemaVersion: 1;
  releaseSha: string;
  participant: string;
  unfamiliarWithImplementation: true;
  chapter: number;
  observations: PlaytestObservation[];
};

const integer = (value: unknown, min: number, max: number) =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;

export function decodePlaytestSessions(value: unknown): PlaytestSession[] {
  if (!Array.isArray(value)) throw Error('Expected an array of playtest sessions');
  const sessions = new Set<string>();
  let release: string | undefined;
  for (const item of value as PlaytestSession[]) {
    if (
      !item ||
      item.schemaVersion !== 1 ||
      typeof item.releaseSha !== 'string' ||
      !/^[a-f0-9]{40}$/.test(item.releaseSha) ||
      typeof item.participant !== 'string' ||
      !/^[a-zA-Z0-9_-]{1,40}$/.test(item.participant) ||
      item.unfamiliarWithImplementation !== true ||
      !integer(item.chapter, 1, 10) ||
      !Array.isArray(item.observations) ||
      !item.observations.length
    )
      throw Error('Invalid playtest session; use anonymous participant aliases and the tested release SHA');
    if (release && release !== item.releaseSha) throw Error('Do not combine evidence from different releases');
    release = item.releaseSha;
    const key = item.participant + ':' + item.chapter;
    if (sessions.has(key)) throw Error('Duplicate participant/chapter session');
    sessions.add(key);
    const missions = new Set<number>();
    for (const observation of item.observations) {
      if (
        !observation ||
        curatedMission(observation.missionId)?.chapter !== item.chapter ||
        missions.has(observation.missionId) ||
        !integer(observation.attempts, 0, 100000) ||
        !integer(observation.highestHint, 0, 3) ||
        typeof observation.completed !== 'boolean' ||
        typeof observation.assisted !== 'boolean' ||
        !integer(observation.elapsedSeconds, 0, 86400) ||
        (observation.completed && observation.attempts === 0) ||
        (!observation.completed && (typeof observation.abandonedAt !== 'string' || !observation.abandonedAt.trim())) ||
        (observation.abandonedAt !== undefined && observation.abandonedAt.length > 500)
      )
        throw Error('Invalid mission observation or missing abandonment note');
      missions.add(observation.missionId);
    }
  }
  return value as PlaytestSession[];
}
