import { github, GitHubFailure } from './github-api.ts';
import { fail } from './http.ts';
import { ORG } from './types.ts';
interface Identity {
  id: number;
  login: string;
  type: string;
}
interface Membership {
  state: string;
  organization: { login: string };
}
export async function identity(userToken: string) {
  const user = await github<Identity>('/user', userToken);
  if (
    !Number.isSafeInteger(user.id) ||
    user.id <= 0 ||
    user.type !== 'User' ||
    typeof user.login !== 'string' ||
    !/^[a-zA-Z0-9][a-zA-Z0-9-]{0,38}$/.test(user.login)
  ) {
    fail(403, 'Sign in with your personal Workbench Soft member account.');
  }
  return user;
}
export async function activeMember(token: string, login: string) {
  let membership: Membership;
  try {
    membership = await github<Membership>(`/orgs/${ORG}/memberships/${encodeURIComponent(login)}`, token);
  } catch (error) {
    if (error instanceof GitHubFailure && error.status === 404)
      fail(403, 'An active workbench-soft membership is required.');
    throw error;
  }
  if (membership.state !== 'active' || membership.organization?.login?.toLowerCase() !== ORG) {
    fail(403, 'An active workbench-soft membership is required. Accept your invitation before trying again.');
  }
}
