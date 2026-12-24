import '@workbench-soft/catalog-web-ui/styles.css';
import '../../../data/design-system/vendor/preview-tokens.css';
import './preview.css';
import { Checkbox } from '@workbench-soft/catalog-web-ui';
import { useState } from 'react';
import type { ComponentType } from 'react';
import type { PreviewId } from '../../../data/design-system/preview/discovery';
import type { PreviewLabels } from '../../../data/design-system/preview/fields';
import type { Lang } from '../../../i18n/locales';
import { AlertExample, ButtonExample, CardExample, IconButtonExample, TooltipExample } from './Actions';
import { CheckboxExample, RadioExample, SegmentedExample, SelectExample, SwitchExample } from './Choices';
import { DatePickerExample } from './Dates';
import { EmptyStateExample, ListRowExample, ToastExample } from './Feedback';
import { DialogExample, TabsExample, TextFieldExample } from './Layouts';
import { MenuExample, ProgressExample, ToolbarExample } from './Commands';
import { PanelExample, PopoverExample, SheetExample } from './Surfaces';
import type { ExampleProps } from './types';

const examples: Record<PreviewId, ComponentType<ExampleProps>> = {
  alert: AlertExample,
  button: ButtonExample,
  card: CardExample,
  checkbox: CheckboxExample,
  'date-picker': DatePickerExample,
  dialog: DialogExample,
  'empty-state': EmptyStateExample,
  'icon-button': IconButtonExample,
  'list-row': ListRowExample,
  menu: MenuExample,
  panel: PanelExample,
  popover: PopoverExample,
  progress: ProgressExample,
  'radio-group': RadioExample,
  'segmented-control': SegmentedExample,
  select: SelectExample,
  sheet: SheetExample,
  switch: SwitchExample,
  tabs: TabsExample,
  'text-field': TextFieldExample,
  toast: ToastExample,
  toolbar: ToolbarExample,
  tooltip: TooltipExample,
};

interface Props {
  id: PreviewId;
  variants: string[];
  lang: Lang;
  labels: PreviewLabels;
}

export default function Preview({ id, variants, lang, labels }: Props) {
  const [variant, setVariant] = useState(variants[0]);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [rtl, setRtl] = useState(false);
  const Example = examples[id];
  return (
    <div className="catalog-preview" data-wbs-theme={theme} data-preview={id} data-preview-variant={variant}>
      <div className="catalog-preview-settings">
        {variants.length > 1 && (
          <label>
            <span>{labels.variant}</span>
            <select value={variant} onChange={(event) => setVariant(event.currentTarget.value)}>
              {variants.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          <span>{labels.theme}</span>
          <select value={theme} onChange={(event) => setTheme(event.currentTarget.value === 'dark' ? 'dark' : 'light')}>
            <option value="light">{labels.light}</option>
            <option value="dark">{labels.dark}</option>
          </select>
        </label>
        <Checkbox checked={rtl} onCheckedChange={setRtl} label={labels.rtl} />
      </div>
      <div className="catalog-preview-example" dir={rtl ? 'rtl' : 'ltr'}>
        <Example key={variant} labels={labels} theme={theme} variant={variant} dir={rtl ? 'rtl' : 'ltr'} lang={lang} />
      </div>
    </div>
  );
}
