import type { EditorForm, FormValues } from './editor-form-types';
import { translate } from './translate';

type Props = {
  form: EditorForm;
  values: FormValues;
  setValue: (id: string, value: string) => void;
};

export function EditorFormFields({ form, values, setValue }: Props) {
  return form.fields.map((field) => {
    const props = {
      value: values[field.id],
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setValue(field.id, event.target.value),
      maxLength: field.maxLength,
    };
    return (
      <label key={field.id}>
        {translate(field.label).text}
        {field.type === 'textarea' ? (
          <textarea {...props} rows={4} />
        ) : (
          <input {...props} type={field.type} min={field.min} max={field.max} step={field.step} />
        )}
      </label>
    );
  });
}
