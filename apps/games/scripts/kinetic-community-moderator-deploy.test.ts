import { describe, expect, it } from 'vitest';
import { moderatorReadinessPlan } from './kinetic-community-moderator-deploy.ts';

const id = 'a'.repeat(32);
const binding = { name: 'COMMUNITY_MODERATOR_PROFILE_ID', type: 'plain_text', text: id };

describe('Guarded moderator readiness binding', () => {
  it('leaves unconfigured deployments without a moderator grant', () => {
    const plan = moderatorReadinessPlan('disabled', 'disabled', '');
    expect(plan.args).toEqual([]);
    expect(() => plan.verify([])).not.toThrow();
    expect(() => plan.verify([binding])).toThrow('differs');
  });

  it('accepts only explicit valid identities with active prerequisites', () => {
    expect(moderatorReadinessPlan('enabled', 'enabled', id).args).toEqual([
      '--var',
      'COMMUNITY_MODERATOR_PROFILE_ID:' + id,
    ]);
    expect(() => moderatorReadinessPlan('enabled', 'enabled', 'invalid')).toThrow('Invalid reviewed');
    expect(() => moderatorReadinessPlan('disabled', 'enabled', id)).toThrow('requires live');
    expect(() => moderatorReadinessPlan('enabled', 'disabled', id)).toThrow('requires live');
  });

  it('checks the exact resulting binding without disclosing its value', () => {
    const plan = moderatorReadinessPlan('enabled', 'enabled', id);
    expect(() => plan.verify([binding])).not.toThrow();
    expect(() => plan.verify([])).toThrow('differs');
    expect(() => plan.verify([binding, binding])).toThrow('differs');
    expect(() => plan.verify([{ ...binding, text: 'b'.repeat(32) }])).toThrow('differs');
    expect(() => plan.verify([{ ...binding, type: 'secret_text' }])).toThrow('differs');
  });
});
