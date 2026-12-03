export type ExportValues = {
  name: string;
  mime: string;
  width: string;
  height: string;
  lock: boolean;
  quality: string;
  transparent: boolean;
  background: string;
};

export type ExportOptions = {
  w: number;
  h: number;
  mime: string;
  quality: number;
  transparent: boolean;
  background: string;
};

export type ExportRequest = {
  width: number;
  height: number;
  submit: (name: string, options: ExportOptions) => Promise<{ status: string; message?: string }>;
  close: () => void;
};

export type RegisterExportView = (show: (request: ExportRequest) => void) => () => void;
export type ExportFieldProps = {
  values: ExportValues;
  change: <K extends keyof ExportValues>(key: K, value: ExportValues[K]) => void;
};
