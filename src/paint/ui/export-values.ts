import type { ExportOptions, ExportRequest, ExportValues } from './export-types';

export const initialExportValues: ExportValues = {
  name: 'paint',
  mime: 'image/png',
  width: '',
  height: '',
  lock: true,
  quality: '92',
  transparent: true,
  background: '#ffffff',
};

type Dimensions = Pick<ExportRequest, 'width' | 'height'>;

export function scaledSize(request: Dimensions, scale: number) {
  return {
    width: String(Math.max(1, Math.round(request.width * scale))),
    height: String(Math.max(1, Math.round(request.height * scale))),
  };
}

export function updateExportValue<K extends keyof ExportValues>(
  previous: ExportValues,
  key: K,
  value: ExportValues[K],
  request: Dimensions,
) {
  const next = { ...previous, [key]: value };
  if (!next.lock) return next;
  if ((key === 'width' || key === 'lock') && Number(next.width) > 0)
    next.height = String(Math.max(1, Math.round((Number(next.width) * request.height) / request.width)));
  if (key === 'height' && Number(next.height) > 0)
    next.width = String(Math.max(1, Math.round((Number(next.height) * request.width) / request.height)));
  return next;
}

export function exportOptions(values: ExportValues): ExportOptions {
  return {
    w: Number(values.width),
    h: Number(values.height),
    mime: values.mime,
    quality: Number(values.quality) / 100,
    transparent: values.transparent,
    background: values.background,
  };
}
