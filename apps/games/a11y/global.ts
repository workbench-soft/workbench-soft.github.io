import type { TestProject } from 'vitest/node';
import { gamesServer } from './server.ts';

export default async function setup(project: TestProject) {
  const server = await gamesServer();
  project.provide('workerOrigin', server.origin);
  return server.close;
}
