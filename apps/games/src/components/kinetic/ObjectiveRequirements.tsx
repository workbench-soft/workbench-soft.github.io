import type { objectiveConstraints } from '../../kinetic/objective-constraints.ts';
import { missionCopy } from './mission-copy.ts';

type Props = { requirements: ReturnType<typeof objectiveConstraints> };
export function ObjectiveRequirements({ requirements: { rules, routes, forbidden } }: Props) {
  const t = missionCopy();
  return (
    <div class="objective-requirements" lang={t.lang}>
      <ul>
        {rules.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
      {!!routes.length && (
        <>
          <p>
            {routes.length > 1 ? t.anyRoute : t.inOrder} {t.ticks}
          </p>
          {routes.map((route) => (
            <ol key={route.join(';')}>
              {route.map((event) => (
                <li key={event}>{event}</li>
              ))}
            </ol>
          ))}
        </>
      )}
      {!!forbidden.length && (
        <>
          <p>{t.forbidden}</p>
          <ul>
            {forbidden.map((event) => (
              <li key={event}>{event}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
