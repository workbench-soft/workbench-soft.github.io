import { Button, EmptyState, IconButton, List, ListRow, Toast, ToastProvider } from '@workbench-soft/catalog-web-ui';
import { Star } from 'lucide-react';
import { useState } from 'react';
import { options, type ExampleProps } from './types';

export function EmptyStateExample({ labels, variant }: ExampleProps) {
  const [done, setDone] = useState(false);
  const texts = {
    'first-use': { title: labels.emptyTitle, description: labels.emptyText, label: labels.create },
    'no-results': { title: labels.empty, description: labels.changeSearch, label: labels.clearSelection },
    error: { title: labels.loadFailed, description: labels.loadHint, label: labels.retry },
  };
  const kind = variant as keyof typeof texts;
  const { title, description, label } = texts[kind];
  return (
    <>
      <EmptyState
        variant={kind}
        headingLevel={3}
        title={title}
        description={description}
        action={{ label, onClick: () => setDone(true) }}
      />
      <output>{done ? label : ''}</output>
    </>
  );
}

export function ListRowExample({ labels, variant }: ExampleProps) {
  const [selected, setSelected] = useState('first');
  const [saved, setSaved] = useState('');
  const trailing = (label: string) => (
    <IconButton
      label={`${labels.favorite}: ${label}`}
      icon={<Star aria-hidden="true" />}
      onClick={() => setSaved(label)}
    />
  );
  return (
    <div className="catalog-preview-wide">
      <List aria-label={labels.demo}>
        {options(labels).map(({ value, label }) => {
          const shared = { title: label, trailing: trailing(label) };
          if (variant === 'selectable')
            return (
              <ListRow
                {...shared}
                key={value}
                variant="selectable"
                selected={selected === value}
                onSelect={() => setSelected(value)}
              />
            );
          if (variant === 'navigable') return <ListRow {...shared} key={value} variant="navigable" href="#preview" />;
          return <ListRow {...shared} key={value} description={labels.demo} />;
        })}
      </List>
      <output>{saved}</output>
    </div>
  );
}

export function ToastExample({ labels, variant, dir }: ExampleProps) {
  const [open, setOpen] = useState(false);
  const [restored, setRestored] = useState(false);
  const shared = { dismissLabel: labels.dismiss, open, onOpenChange: setOpen };
  return (
    <ToastProvider label={labels.notification} viewportLabel={labels.notifications} dir={dir}>
      <Button
        onClick={() => {
          setRestored(false);
          setOpen(true);
        }}
      >
        {variant === 'undo' ? labels.remove : labels.save}
      </Button>
      {variant === 'undo' ? (
        <Toast
          {...shared}
          variant="undo"
          message={labels.removed}
          undo={{ label: labels.undo, alternative: labels.undoHint, onUndo: () => setRestored(true) }}
        />
      ) : (
        <Toast {...shared} message={labels.saved} />
      )}
      <output>{restored ? labels.saved : ''}</output>
    </ToastProvider>
  );
}
