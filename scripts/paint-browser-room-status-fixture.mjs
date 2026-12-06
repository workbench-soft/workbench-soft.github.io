import { createElement } from 'react';
import { SharedProjectStatus } from '../src/paint/ui/SharedProjectStatus.tsx';
import { publishEditorStatus } from '../src/paint/collaboration/editor-status.ts';

export function roomStatusFixture(calls) {
  let status;
  return {
    view: createElement(SharedProjectStatus, { target: document }),
    attach: () => {
      status = publishEditorStatus(
        document,
        {
          role: 'editor',
          projectName: 'Shared drawing',
          pendingOperations: 1,
          durable: false,
        },
        {
          leave: () => calls.push(['leave']),
          exportProject: () => calls.push(['export']),
        },
      );
    },
    dispose: () => status?.dispose(),
  };
}
