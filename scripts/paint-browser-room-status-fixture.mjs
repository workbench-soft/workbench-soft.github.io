import { createElement } from 'react';
import { SharedProjectStatus } from '../src/paint/ui/SharedProjectStatus.tsx';
import { publishEditorStatus } from '../src/paint/collaboration/editor-status.ts';

export function roomStatusFixture(calls) {
  let status;
  return {
    view: createElement(SharedProjectStatus, { target: document }),
    attach: (historical = false) => {
      status?.dispose();
      status = publishEditorStatus(
        document,
        {
          role: historical ? 'viewer' : 'editor',
          projectName: 'Shared drawing',
          pendingOperations: historical ? 0 : 1,
          durable: false,
          ...(historical ? { historicalEpoch: 1 } : {}),
        },
        {
          leave: () => {
            calls.push(['leave']);
            if (historical) status?.dispose();
          },
          exportProject: () => calls.push(['export']),
        },
      );
    },
    dispose: () => status?.dispose(),
  };
}
