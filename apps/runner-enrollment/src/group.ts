import { github } from './github-api.ts';
import { fail } from './http.ts';
import { GROUP, ORG } from './types.ts';
interface Group {
  id: number;
  name: string;
  default: boolean;
  allows_public_repositories: boolean;
  inherited: boolean;
}
export async function privateDefaultGroup(token: string) {
  for (let page = 1; page <= 10; page++) {
    const result = await github<{ runner_groups: Group[]; total_count: number }>(
      `/orgs/${ORG}/actions/runner-groups?per_page=100&page=${page}`,
      token,
    );
    if (!Array.isArray(result.runner_groups)) break;
    const group = result.runner_groups.find((candidate) => candidate.default === true && candidate.name === GROUP);
    if (group) {
      if (group.allows_public_repositories !== false || group.inherited !== false || !Number.isSafeInteger(group.id)) {
        fail(503, 'Enrollment is paused: the Default runner group must allow private repositories only.');
      }
      return group.id;
    }
    if (result.runner_groups.length < 100) break;
  }
  fail(503, 'Enrollment is paused: the Default runner group is unavailable.');
}
export async function groupContains(token: string, groupId: number, runnerId: number) {
  for (let page = 1; page <= 10; page++) {
    const result = await github<{ runners: { id: number }[] }>(
      `/orgs/${ORG}/actions/runner-groups/${groupId}/runners?per_page=100&page=${page}`,
      token,
    );
    if (!Array.isArray(result.runners)) return false;
    if (result.runners.some((runner) => runner.id === runnerId)) return true;
    if (result.runners.length < 100) return false;
  }
  return false;
}
