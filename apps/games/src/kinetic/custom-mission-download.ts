export function downloadMissionJson(value: unknown, title: string, suffix: string) {
  const data = new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(data);
  const anchor = document.createElement('a');
  anchor.href = url;
  const name = title.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64) || 'mission';
  anchor.download = name + suffix;
  try {
    anchor.click();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
