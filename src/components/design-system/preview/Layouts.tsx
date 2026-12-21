import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  TextField,
} from '@workbench-soft/catalog-web-ui';
import { useRef, useState } from 'react';
import { options, type ExampleProps } from './types';

export function DialogExample({ labels, variant, theme, dir }: ExampleProps) {
  const safe = useRef<HTMLButtonElement>(null);
  const [confirmed, setConfirmed] = useState(false);
  const confirmation = variant === 'confirmation';
  return (
    <>
      <Dialog>
        <DialogTrigger asChild>
          <Button>{labels.open}</Button>
        </DialogTrigger>
        <DialogContent
          data-wbs-theme={theme}
          dir={dir}
          variant={confirmation ? 'confirmation' : 'focused-task'}
          onOpenAutoFocus={(event) => {
            if (confirmation && safe.current) {
              event.preventDefault();
              safe.current.focus();
            }
          }}
        >
          <DialogTitle>{labels.demo}</DialogTitle>
          <DialogDescription>{labels.confirmText}</DialogDescription>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary" ref={safe}>
                {labels.cancel}
              </Button>
            </DialogClose>
            <DialogClose asChild>
              <Button onClick={() => setConfirmed(true)}>{labels.confirm}</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <output>{confirmed ? labels.saved : ''}</output>
    </>
  );
}

export function TabsExample({ labels, variant, dir }: ExampleProps) {
  const sample = options(labels);
  return (
    <Tabs defaultValue="first" dir={dir} activationMode={variant === 'manual' ? 'manual' : 'automatic'}>
      <TabsList aria-label={labels.demo}>
        {sample.map(({ value, label }) => (
          <TabsTrigger key={value} value={value}>
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      {sample.map(({ value, label }) => (
        <TabsContent key={value} value={value}>
          {label}
        </TabsContent>
      ))}
    </Tabs>
  );
}

export function TextFieldExample({ labels, variant }: ExampleProps) {
  const [value, setValue] = useState('');
  const control = {
    value,
    maxLength: 80,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValue(event.target.value),
  };
  if (variant === 'multiline') return <TextField label={labels.field} variant="multiline" control={control} />;
  const input = variant === 'password' || variant === 'search' ? variant : 'single-line';
  return (
    <TextField
      label={input === 'search' ? labels.search : labels.field}
      variant={input}
      control={{ ...control, autoComplete: input === 'password' ? 'new-password' : undefined }}
    />
  );
}
