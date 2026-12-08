import { describe, expect, it } from 'vitest';
import {
  publicationConfigState,
  publicationDeploymentArgs,
  publicationDeploymentPlan,
  publicationDeploymentState,
} from './kinetic-publication-deploy-policy.ts';

const flags = (value = '0', community = '0') => [
  { name: 'CUSTOM_PUBLICATION_ENABLED', type: 'plain_text', text: value },
  { name: 'COMMUNITY_API_ENABLED', type: 'plain_text', text: community },
];
const profiles = (value = '1') =>
  ['PROFILE_API_ENABLED', 'PROFILE_ERASURE_ENABLED'].map((name) => ({ name, type: 'plain_text', text: value }));
const config = (value = '0', community = '0') =>
  JSON.stringify({ CUSTOM_PUBLICATION_ENABLED: value, COMMUNITY_API_ENABLED: community });

describe('Private publication deployment policy', () => {
  it('requires explicit flags, with community disabled', () => {
    expect(publicationDeploymentState(flags())).toBe('disabled');
    expect(publicationDeploymentState(flags('1'))).toBe('enabled');
    expect(publicationConfigState(config('1'))).toBe('enabled');
    expect(() => publicationDeploymentState(flags().slice(0, 1))).toThrow('Missing or ambiguous');
    expect(() => publicationDeploymentState([...flags(), flags()[0]])).toThrow('Missing or ambiguous');
    expect(() => publicationConfigState(config('2'))).toThrow('Invalid publication flag');
    expect(() => publicationConfigState(config('0', '1'))).toThrow('separate review');
    expect(() => publicationDeploymentState(flags('0', '1'))).toThrow('separate review');
  });

  it('requires disabled local defaults and already active profile deletion', () => {
    const active = [...profiles(), ...flags()];
    expect(publicationDeploymentPlan(active, config(), config('1'), 'enabled')).toEqual({
      target: 'enabled',
      activating: true,
    });
    expect(() => publicationDeploymentPlan(active, config('1'), config(), 'enabled')).toThrow('Local publication');
    const disabledProfiles = [...profiles('0'), ...flags()];
    const enable = config('1');
    expect(() => publicationDeploymentPlan(active, config(), enable, 'disabled')).toThrow('requires previously');
    const activate = () => publicationDeploymentPlan(disabledProfiles, config(), enable, 'enabled');
    expect(activate).toThrow('requires previously');
  });

  it('preserves live missions on routine deploys', () => {
    const active = [...profiles(), ...flags('1')];
    expect(publicationDeploymentPlan(active, config(), config('1'), 'enabled').activating).toBe(false);
    expect(() => publicationDeploymentPlan(active, config(), config(), 'enabled')).toThrow('Cannot silently disable');
    expect(publicationDeploymentArgs('enabled')).toEqual([
      '--var',
      'CUSTOM_PUBLICATION_ENABLED:1',
      '--var',
      'COMMUNITY_API_ENABLED:0',
    ]);
    expect(publicationDeploymentArgs('disabled')).toEqual([
      '--var',
      'CUSTOM_PUBLICATION_ENABLED:0',
      '--var',
      'COMMUNITY_API_ENABLED:0',
    ]);
  });
});
