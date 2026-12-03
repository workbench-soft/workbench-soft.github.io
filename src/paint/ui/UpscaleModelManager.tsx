export function UpscaleModelManager() {
  return (
    <details id="upscaleModelManager">
      <summary>Manage downloaded AI models</summary>
      <p className="guide" id="modelStorageInfo" role="status">
        Checking model storage…
      </p>
      <div id="modelCacheList" />
      <div className="dialog-actions">
        <button id="modelDownloadAll" type="button">
          Download all
        </button>
        <button id="modelPersist" type="button">
          Keep on device
        </button>
        <button id="runtimeDelete" type="button">
          Delete runtime
        </button>
        <button id="modelDownloadCancel" type="button" hidden>
          Cancel download
        </button>
      </div>
      <progress id="modelDownloadProgress" max={1} aria-label="Model download progress" hidden />
      <p className="guide" id="modelDownloadStatus" role="status" aria-live="polite" />
    </details>
  );
}
