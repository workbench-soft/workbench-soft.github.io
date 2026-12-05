export const ORIGIN = 'https://runners.workbench-soft.com';
export const ORG = 'workbench-soft';
export const GROUP = 'Default';
export const SESSION_MS = 15 * 60 * 1000;
export interface Env {
  SESSIONS: DurableObjectNamespace;
  LIMITS: DurableObjectNamespace;
  GITHUB_APP_ID?: string;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  GITHUB_APP_PRIVATE_KEY?: string;
}
export interface Machine {
  clientSecretHash: string;
  machineName: string;
  platform: 'osx' | 'win';
  arch: 'x64' | 'arm64';
  tier: 'lite' | 'full';
}
export interface Credential {
  token: string;
  expiresAt: string;
}
export interface Session extends Machine {
  id: string;
  expiresAt: number;
  stage: 'pending' | 'awaiting' | 'exchanging' | 'ready' | 'consumed' | 'online' | 'denied';
  browserHash?: string;
  stateHash?: string;
  verifier?: string;
  credential?: Credential;
  login?: string;
  runnerName?: string;
  runnerId?: number;
  checkedAt?: number;
  message?: string;
}
export interface Promotion {
  clientSecretHash: string;
  runnerId: number;
  runnerName: string;
  login: string;
  platform: 'osx' | 'win';
  arch: 'x64' | 'arm64';
  stage: 'lite' | 'upgrading' | 'full';
}
export type Storage = Pick<DurableObjectStorage, 'get' | 'put' | 'delete' | 'deleteAll' | 'setAlarm'>;
