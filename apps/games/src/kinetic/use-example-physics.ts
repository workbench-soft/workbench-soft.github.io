import { useEffect, useState } from 'preact/hooks';
import { examplePhysicsReady, loadExamplePhysics } from './part-example-loop.ts';

/** True once the preview can move. After a failed load it keeps its first picture. */
export function useExamplePhysics(): boolean {
  const [ready, setReady] = useState(examplePhysicsReady);
  useEffect(() => {
    if (ready) return;
    let open = true;
    loadExamplePhysics().then(
      () => open && setReady(true),
      (error: unknown) => console.error('kinetic-example-physics-unavailable', error),
    );
    return () => {
      open = false;
    };
  }, [ready]);
  return ready;
}
