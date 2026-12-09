import type { InspectionNode } from './inspection-chain.ts';
import { libraryEntryCopy } from './library-entry-copy.ts';

// The signal stops at the farthest LOW part whose own inputs in the chain are not LOW.
export function markStop(nodes: InspectionNode[]): InspectionNode[] {
  if (!nodes.length || nodes[0].on) return nodes;
  const lowInputs = new Set(nodes.filter((node) => !node.on && node.feedsId).map((node) => node.feedsId));
  let stop: InspectionNode | undefined;
  for (const node of nodes) if (!node.on && !lowInputs.has(node.id) && (!stop || node.depth > stop.depth)) stop = node;
  return nodes.map((node) => (node === stop ? { ...node, stop: true } : node));
}

const labels = {
  en: 'The signal stops here',
  ru: 'Сигнал обрывается здесь',
  de: 'Hier endet das Signal',
  fr: 'Le signal s’arrête ici',
  es: 'La señal se detiene aquí',
  zh: '信号在此中断',
  ja: 'ここで信号が止まっています',
  ko: '신호가 여기서 멈춥니다',
  nb: 'Signalet stopper her',
} as const;

export function stopCopy(locale?: string) {
  const { lang } = libraryEntryCopy(locale);
  return { lang, label: labels[lang] };
}
