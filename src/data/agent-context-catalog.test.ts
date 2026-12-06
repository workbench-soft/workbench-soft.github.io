import { describe, expect, it } from 'vitest';
import { projectsIn } from '../i18n';
import { locales } from '../i18n/locales';
import { archOf } from './architecture';

const entries = [
  { project: 'agent-skills', feature: 'Context discovery' },
  { project: 'archon', feature: 'Agent context' },
  { project: 'agent-skills-private', feature: 'Workflow rules' },
] as const;

describe.each(locales)('%s agent context', (lang) => {
  const projects = projectsIn(lang);

  it.each(entries)('explains $feature in $project', ({ project, feature }) => {
    const listing = projects.find((item) => item.id === project);
    const row = listing?.groups.flatMap((group) => group.features).find((item) => (item.key ?? item.name) === feature);

    expect(row?.name.trim()).toBeTruthy();
    expect(row?.text.trim()).toBeTruthy();
    expect(archOf(project, lang)?.features[feature]?.trim()).toBeTruthy();
  });

  it('keeps the private skills repository unpublished', () => {
    expect(projects.find((item) => item.id === 'agent-skills-private')?.source).toBeUndefined();
  });
});
