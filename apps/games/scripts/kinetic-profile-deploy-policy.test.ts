import { describe, expect, it, vi } from 'vitest';
import {
  assertProfileDeploymentTransition,
  deploymentBindings,
  prepareProfileSecret,
  profileConfigState,
  profileDeploymentState,
  profileDeploymentArgs,
  PROFILE_SECRET,
  verifyProfileDeployment,
} from './kinetic-profile-deploy-policy.ts';

const disabled = [
  { name: 'PROFILE_API_ENABLED', type: 'plain_text', text: '0' },
  { name: 'PROFILE_ERASURE_ENABLED', type: 'plain_text', text: '0' },
];
const secret = { name: PROFILE_SECRET, type: 'secret_text' };
const limits = [
  { name: 'PROFILE_SOURCE_LIMIT', type: 'ratelimit' },
  { name: 'PROFILE_LOCATION_LIMIT', type: 'ratelimit' },
  { name: 'ROOM_CREATE_LIMIT', type: 'ratelimit' },
];

describe('Profile admission deployment policy', () => {
  it('preserves an existing secret without reading or generating its value', () => {
    const generate = vi.fn<() => string>();
    expect(prepareProfileSecret([secret], generate)).toBeUndefined();
    expect(generate).not.toHaveBeenCalled();
    expect(() => verifyProfileDeployment([secret, ...limits])).not.toThrow();
  });

  it('only provisions a missing secret while both live flags are explicitly disabled', () => {
    const generate = vi.fn<() => string>(() => 'a'.repeat(64));
    expect(prepareProfileSecret(disabled, generate)).toEqual({ [PROFILE_SECRET]: 'a'.repeat(64) });
    expect(generate).toHaveBeenCalledOnce();
    expect(() => prepareProfileSecret(disabled.slice(0, 1), generate)).toThrow('flags must be disabled');
    expect(() => prepareProfileSecret([{ ...disabled[0], text: '1' }, disabled[1]], generate)).toThrow(
      'flags must be disabled',
    );
    expect(() => prepareProfileSecret(disabled, () => 'invalid')).toThrow('Invalid generated admission key');
  });

  it('requires paired, explicit live profile flags', () => {
    expect(profileDeploymentState(disabled)).toBe('disabled');
    expect(profileDeploymentState(disabled.map((flag) => ({ ...flag, text: '1' })))).toBe('enabled');
    expect(() => profileDeploymentState(disabled.slice(0, 1))).toThrow('Invalid profile deployment flag');
    expect(() => profileDeploymentState([{ ...disabled[0], text: '1' }, disabled[1]])).toThrow(
      'must be activated together',
    );
  });

  it('requires explicit paired declarations in the reviewed config before upload', () => {
    const config = '"PROFILE_API_ENABLED": "0",\n"PROFILE_ERASURE_ENABLED": "0",';
    expect(profileConfigState(config)).toBe('disabled');
    expect(profileConfigState(config.replaceAll('"0"', '"1"'))).toBe('enabled');
    expect(() => profileConfigState(config + '\n"PROFILE_API_ENABLED": "1",')).toThrow('Ambiguous');
    expect(() => profileConfigState(config.replace('"0"', '"1"'))).toThrow('must be activated together');
    expect(() => profileConfigState(config + '\n"PROFILE_API_ENABLED": "2",')).toThrow('Ambiguous');
    expect(() => profileConfigState(config.replace('"0"', '"2"'))).toThrow('Invalid profile deployment flag');
  });

  it('prevents routine rollback from disabling deletion after activation', () => {
    expect(() => assertProfileDeploymentTransition('enabled', 'disabled')).toThrow(
      'Cannot disable live profile deletion',
    );
    expect(() => assertProfileDeploymentTransition('disabled', 'disabled')).not.toThrow();
    expect(() => assertProfileDeploymentTransition('disabled', 'enabled')).not.toThrow();
    expect(() => assertProfileDeploymentTransition('enabled', 'enabled')).not.toThrow();
  });

  it('overrides both local flags only in the guarded production deployment', () => {
    expect(profileDeploymentArgs('enabled')).toEqual([
      '--var',
      'PROFILE_API_ENABLED:1',
      '--var',
      'PROFILE_ERASURE_ENABLED:1',
    ]);
    expect(profileDeploymentArgs('disabled')).toEqual([
      '--var',
      'PROFILE_API_ENABLED:0',
      '--var',
      'PROFILE_ERASURE_ENABLED:0',
    ]);
  });

  it('fails closed on ambiguous, plaintext or missing bindings', () => {
    expect(() => prepareProfileSecret([secret, secret])).toThrow('Ambiguous');
    expect(() => prepareProfileSecret([{ ...secret, type: 'plain_text' }])).toThrow('not a secret');
    expect(() => verifyProfileDeployment(limits)).toThrow('secret missing');
    expect(() => verifyProfileDeployment([secret, limits[0]])).toThrow('rate-limit binding missing');
    // A Worker deployed before ROOM_CREATE_LIMIT passes the pre-deploy check; the post-deploy check names it.
    expect(() => verifyProfileDeployment([secret, limits[0], limits[1]])).not.toThrow();
    expect(() => verifyProfileDeployment([secret, limits[0], limits[1]], ['ROOM_CREATE_LIMIT'])).toThrow(
      'binding missing',
    );
    expect(() => deploymentBindings({ success: false })).toThrow('settings unavailable');
    expect(() => deploymentBindings({ success: true, result: { bindings: [null] } })).toThrow('Invalid Worker binding');
    expect(deploymentBindings({ success: true, result: { bindings: [secret] } })).toEqual([secret]);
  });
});
