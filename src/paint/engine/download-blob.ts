export type DownloadBlobPorts = {
  createObjectUrl: (blob: Blob) => string;
  createAnchor: () => HTMLAnchorElement;
  schedule: (callback: () => void, delay: number) => unknown;
  revokeObjectUrl: (url: string) => void;
};

export function downloadBlob(blob: Blob, name: string, ports: Readonly<DownloadBlobPorts>) {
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
