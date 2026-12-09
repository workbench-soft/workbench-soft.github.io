import { validProfileId } from '../worker/machine-profile-credential.ts';

const name = 'COMMUNITY_MODERATOR_PROFILE_ID';
type State = 'enabled' | 'disabled';

export function moderatorReadinessPlan(
  profiles: State,
  publication: State,
  selected = process.env.KINETIC_COMMUNITY_MODERATOR_PROFILE_ID ?? '',
) {
  if (selected && !validProfileId(selected)) throw Error('Invalid reviewed moderator identity');
  if (selected && (profiles !== 'enabled' || publication !== 'enabled'))
    throw Error('Moderator readiness requires live profiles, deletion and private publication');
  return {
    args: selected ? ['--var', name + ':' + selected] : [],
    verify(bindings: Record<string, unknown>[]) {
      const matches = bindings.filter((entry) => entry.name === name);
      if (!selected && matches.length === 0) {
        console.info('KINETIC_MODERATOR_READINESS_BINDING', JSON.stringify({ configured: false }));
        return;
      }
      if (!selected || matches.length !== 1 || matches[0].type !== 'plain_text' || matches[0].text !== selected)
        throw Error('Deployed moderator readiness binding differs from reviewed selection');
      console.info('KINETIC_MODERATOR_READINESS_BINDING', JSON.stringify({ configured: true }));
    },
  };
}
