import {
  Checkbox,
  RadioGroup,
  SearchableSelect,
  Select,
  SegmentedControl,
  Switch,
} from '@workbench-soft/catalog-web-ui';
import { useId, useState } from 'react';
import { tags } from '../../../i18n/locales';
import { options, type ExampleProps } from './types';

export function CheckboxExample({ labels, variant }: ExampleProps) {
  const [checked, setChecked] = useState(false);
  const [mixed, setMixed] = useState<boolean | 'mixed'>('mixed');
  return variant === 'mixed' ? (
    <Checkbox label={labels.enabled} variant="mixed" checked={mixed} onCheckedChange={setMixed} />
  ) : (
    <Checkbox label={labels.enabled} checked={checked} onCheckedChange={setChecked} />
  );
}

export function SwitchExample({ labels }: ExampleProps) {
  const [checked, setChecked] = useState(false);
  return <Switch label={labels.enabled} checked={checked} onCheckedChange={setChecked} />;
}

export function RadioExample({ labels, variant }: ExampleProps) {
  const name = useId();
  const [value, setValue] = useState('first');
  return (
    <RadioGroup
      name={name}
      label={labels.choose}
      options={options(labels)}
      value={value}
      onChange={setValue}
      variant={variant === 'horizontal' ? 'horizontal' : 'vertical'}
    />
  );
}

export function SegmentedExample({ labels, variant }: ExampleProps) {
  const [value, setValue] = useState('first');
  const [selected, setSelected] = useState(['first']);
  const shared = { label: labels.choose, options: options(labels) };
  if (variant === 'chips')
    return <SegmentedControl {...shared} variant="chips" multiple value={selected} onChange={setSelected} />;
  return variant === 'multiple' ? (
    <SegmentedControl {...shared} variant="multiple" value={selected} onChange={setSelected} />
  ) : (
    <SegmentedControl {...shared} variant="single" value={value} onChange={setValue} />
  );
}

export function SelectExample({ labels, variant, lang }: ExampleProps) {
  const [value, setValue] = useState<string | null>(null);
  const shared = {
    label: labels.demo,
    options: options(labels),
    value,
    onValueChange: setValue,
    placeholder: labels.choose,
    unavailableLabel: labels.empty,
  };
  return variant === 'searchable' ? (
    <SearchableSelect
      {...shared}
      locale={tags[lang]}
      searchPlaceholder={labels.search}
      requiredMessage={labels.required}
      emptyLabel={labels.empty}
      noMatchesLabel={labels.empty}
      loadingLabel={labels.loading}
      resultsCountLabel={(count) => formatCount(lang, count, labels.choose)}
    />
  ) : (
    <Select {...shared} />
  );
}

function formatCount(lang: ExampleProps['lang'], count: number, label: string) {
  return `${label} (${new Intl.NumberFormat(tags[lang]).format(count)})`;
}
