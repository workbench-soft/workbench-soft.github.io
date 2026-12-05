export function OfflineStatus({ ready, message }: { ready: boolean; message: string }) {
  return (
    <output aria-live="polite" data-offline-ready={ready}>
      {message}
    </output>
  );
}
