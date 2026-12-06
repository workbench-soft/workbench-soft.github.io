import type { objectiveConstraints } from '../../kinetic/objective-constraints.ts';

type Props = { requirements: ReturnType<typeof objectiveConstraints> };
export function ObjectiveRequirements({ requirements: { rules, routes, forbidden } }: Props) {
  return (
    <div class="objective-requirements">
      <ul>
        {rules.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
      {!!routes.length && (
        <>
          <p>
            {routes.length > 1 ? 'Complete any one of these event routes.' : 'Required events, in order.'} Each event
            must start on a later tick than the previous one. 60 ticks = 1 second.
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
          <p>These events must not occur:</p>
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
