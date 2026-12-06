import { PARTS, type Kind } from '../../shared/machine.ts';
import type { CampaignResult } from '../../kinetic/campaign-notebook-result.ts';

export function CampaignResultMetrics({ result }: { result: CampaignResult }) {
  return (
    <section aria-label="Best practice result">
      <p>
        Best practice run: {(result.elapsedMs / 1000).toFixed(1)} seconds. Fewer parts rank first; time breaks a tie.
      </p>
      {result.parts ? (
        <ul>
          {Object.entries(result.inventory).map(([kind, count]) => (
            <li key={kind}>
              {PARTS[kind as Kind].name}: {count}
            </li>
          ))}
        </ul>
      ) : (
        <p>No player-placed parts used.</p>
      )}
      <p>These results stay personal. Room verification comes from the server.</p>
    </section>
  );
}
