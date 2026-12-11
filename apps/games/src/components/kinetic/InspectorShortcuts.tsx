import { inspectionPanelCopy } from './inspection-panel-copy.ts';

/** Renders one help line, wrapping each `[Key]` in a `<kbd>`. */
function KeyLine({ text }: { text: string }) {
  return (
    <>
      {text.split(/\[([^\]]+)\]/).map((part, i) => (i % 2 ? <kbd key={part}>{part}</kbd> : part))}
      <br />
    </>
  );
}

export function InspectorShortcuts() {
  const t = inspectionPanelCopy();
  return (
    <>
      <div id="shortcut-settings"></div>
      <p class="keys" id="keyboard-help" lang={t.lang}>
        {Object.values(t.keys).map((line) => (
          <KeyLine key={line} text={line} />
        ))}
      </p>
    </>
  );
}
