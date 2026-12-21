import { ActionMenu, Progress, Toolbar } from '@workbench-soft/catalog-web-ui';
import { useState } from 'react';
import type { ExampleProps } from './types';

export function MenuExample({ labels, dir }: ExampleProps) {
  const [result, setResult] = useState('');
  return (
    <>
      <ActionMenu
        dir={dir}
        label={labels.open}
        items={[
          { id: 'save', label: labels.save, onSelect: () => setResult(labels.saved) },
          { id: 'retry', label: labels.retry, disabled: true, onSelect: () => setResult(labels.retry) },
          { id: 'cancel', label: labels.cancel, onSelect: () => setResult(labels.cancel) },
        ]}
      />
      <output>{result}</output>
    </>
  );
}

export function ToolbarExample({ labels, dir }: ExampleProps) {
  const [result, setResult] = useState('');
  const commands = [
    { id: 'save', label: labels.save, required: true },
    { id: 'favorite', label: labels.favorite },
    { id: 'confirm', label: labels.confirm },
    { id: 'retry', label: labels.retry },
    { id: 'cancel', label: labels.cancel },
  ];
  return (
    <div className="catalog-preview-toolbar">
      <Toolbar
        dir={dir}
        label={labels.demo}
        overflowLabel={labels.moreActions}
        actions={commands.map((command) => ({ ...command, onSelect: () => setResult(command.label) }))}
      />
      <output>{result}</output>
    </div>
  );
}

export function ProgressExample({ labels, variant }: ExampleProps) {
  return <Progress label={labels.loading} value={variant === 'determinate' ? 42 : null} />;
}
