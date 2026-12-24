import { DatePicker, type CalendarDate, type CalendarMonth } from '@workbench-soft/catalog-web-ui';
import { useState } from 'react';
import { tags } from '../../../i18n/locales';
import type { ExampleProps } from './types';

export function DatePickerExample({ labels, variant, lang }: ExampleProps) {
  const [day, setDay] = useState<CalendarDate>();
  const [month, setMonth] = useState<CalendarMonth>();
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const shared = {
    label: labels.demo,
    locale: tags[lang],
    minYear: 1900,
    maxYear: 2100,
    portalContainer: container,
    labels: {
      cancel: labels.cancel,
      months: labels.month,
      years: labels.year,
      decades: labels.decades,
      centuries: labels.centuries,
    },
  };
  return (
    <div ref={setContainer}>
      {variant === 'month' ? (
        <DatePicker
          {...shared}
          variant="month"
          placeholder={labels.chooseMonth}
          initialDate={{ year: 2027, month: 1 }}
          value={month}
          onSelect={setMonth}
        />
      ) : (
        <DatePicker
          {...shared}
          placeholder={labels.chooseDate}
          initialDate={{ year: 2027, month: 1, day: 1 }}
          value={day}
          onSelect={setDay}
        />
      )}
    </div>
  );
}
