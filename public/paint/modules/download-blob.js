// Generated from src/paint/engine/download-blob.ts. Do not edit directly.
export function downloadBlob(blob, name, ports) {
  const url = ports.createObjectUrl(blob);
  try {
    const link = ports.createAnchor();
    link.href = url;
    link.download = name;
    link.click();
  } finally {
    ports.schedule(() => ports.revokeObjectUrl(url), 1000);
  }
}
