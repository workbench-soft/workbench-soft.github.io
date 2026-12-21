import { Alert, Button, Card, IconButton, Tooltip } from '@workbench-soft/catalog-web-ui';
import { Star } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ExampleProps } from './types';

export function ButtonExample({ labels, variant }: ExampleProps) {
  const [status, setStatus] = useState<'idle' | 'busy' | 'saved'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <>
      <Button
        variant={variant as React.ComponentProps<typeof Button>['variant']}
        busy={status === 'busy'}
        onClick={() => {
          setStatus('busy');
          timer.current = setTimeout(() => setStatus('saved'), 650);
        }}
      >
        {labels.save}
      </Button>
      <output>{status === 'busy' ? labels.loading : status === 'saved' ? labels.saved : ''}</output>
    </>
  );
}

export function IconButtonExample({ labels, variant }: ExampleProps) {
  const [active, setActive] = useState(false);
  const icon = <Star aria-hidden="true" fill={active ? 'currentColor' : 'none'} />;
  if (variant === 'toggle') {
    return (
      <IconButton
        label={labels.favorite}
        icon={icon}
        variant="toggle"
        pressed={active}
        onClick={() => setActive(!active)}
      />
    );
  }
  return (
    <>
      <IconButton
        label={labels.favorite}
        icon={icon}
        variant={variant as 'primary' | 'secondary' | 'quiet'}
        onClick={() => setActive(true)}
      />
      <output>{active ? labels.saved : ''}</output>
    </>
  );
}

export function CardExample({ labels, variant }: ExampleProps) {
  const [saved, setSaved] = useState(false);
  if (variant !== 'interactive') return <Card variant={variant === 'raised' ? 'raised' : 'flat'}>{labels.demo}</Card>;
  return (
    <>
      <Card variant="interactive" primaryAction={{ label: labels.save, onClick: () => setSaved(true) }}>
        {labels.demo}
      </Card>
      <output>{saved ? labels.saved : ''}</output>
    </>
  );
}

export function AlertExample({ labels, variant }: ExampleProps) {
  const [saved, setSaved] = useState(false);
  const messages = { info: labels.info, success: labels.saved, warning: labels.warning, danger: labels.danger };
  const kind = variant as keyof typeof messages;
  return (
    <Alert
      variant={saved ? 'success' : kind}
      message={saved ? labels.saved : messages[kind]}
      announcement={saved ? 'status' : 'none'}
      action={!saved && kind === 'danger' ? { label: labels.retry, onClick: () => setSaved(true) } : undefined}
    />
  );
}

export function TooltipExample({ labels }: ExampleProps) {
  const [saved, setSaved] = useState(false);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setContainer}>
      <Tooltip description={labels.info} portalContainer={container}>
        <Button onClick={() => setSaved(true)}>{labels.save}</Button>
      </Tooltip>
      <output>{saved ? labels.saved : ''}</output>
    </div>
  );
}
