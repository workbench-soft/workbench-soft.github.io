// Render the stable DOM surface once. The engine owns canvas buffers, transforms and pointer events.
export function PaintViewportSurface() {
  return (
    <div className="viewport" id="viewport" data-paint-shell="viewport" data-wbs-theme="dark">
      <div
        className="stage"
        id="stage"
        tabIndex={0}
        role="application"
        aria-label="Image editing area"
        aria-describedby="canvasHelp toolGuide photoDropHint"
      >
        <div className="raster-surface" id="rasterSurface">
          <canvas id="image" width={960} height={600} role="img" aria-label="Paint canvas" />
          <canvas id="overlay" aria-hidden="true" />
        </div>
        <div id="selectionHandles" aria-hidden="true" hidden>
          {['nw', 'ne', 'sw', 'se'].map((corner) => (
            <div key={corner} className="resize-handle" data-corner={corner} />
          ))}
        </div>
        <div id="transformFrame" aria-hidden="true" hidden>
          {[0, 1, 2, 3].map((corner) => (
            <div key={corner} className="resize-handle" data-transform-corner={corner} />
          ))}
          <div className="resize-handle" data-transform-rotate="" />
        </div>
        <div id="smartCursor" aria-hidden="true" hidden />
        <div id="keyTarget" aria-hidden="true" hidden />
        <div className="clone-indicators" aria-hidden="true">
          <div id="cloneCursor" className="clone-indicator" hidden />
          <div id="cloneAnchor" className="clone-indicator" hidden />
        </div>
      </div>
      <span id="keyTargetStatus" className="spoken">
        <span id="keyTargetPosition" role="status" />
        <span id="keyTargetResult" aria-live="assertive" aria-atomic="true" />
      </span>
      <div id="axisCursor" className="clone-indicator" aria-hidden="true" hidden />
      <div id="imageImportFeedback">
        <span id="imageImportMessage" role="status" />
        <progress id="imageImportProgress" aria-label="Image import progress" hidden />
      </div>
    </div>
  );
}
