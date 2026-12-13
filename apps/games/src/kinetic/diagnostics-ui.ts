import { h, render } from 'preact';
import { DiagnosticsPanel } from '../components/kinetic/DiagnosticsPanel.tsx';
import { installClientTelemetry } from './client-telemetry.ts';
import { diagnosticsReport, type DiagnosticsState } from './diagnostics-report.ts';
import { el } from './dom.ts';

const mounted = new WeakSet<object>();

async function write(text: string) {
  if (!navigator.clipboard?.writeText) throw new TypeError();
  await navigator.clipboard.writeText(text);
}

// Renders once; the report reads the live state when the person presses Copy.
export function updateDiagnostics(s: DiagnosticsState) {
  installClientTelemetry();
  const host = el('diagnostics-panel');
  if (!host || mounted.has(s)) return;
  mounted.add(s);
  render(h(DiagnosticsPanel, { build: () => diagnosticsReport(s), write }), host);
}
