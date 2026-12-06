export type FormField = {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'number';
  value: string;
  min?: number;
  max?: number;
  maxLength?: number;
  step?: string;
};

export type FormValues = Record<string, string>;

export type EditorForm = {
  title: string;
  description: string;
  submitLabel: string;
  fields: FormField[];
  validate: (values: FormValues) => string;
};

export type EditorFormRequest = { form: EditorForm; complete: (values: FormValues | null) => void };
