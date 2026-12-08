import type { EditorElementLookup } from '../editor/dom-elements.js';
import type { ExportOptions } from '../ui/export-types';

type Dimensions = { width: number; height: number };
type NumericField = 'exportWidth' | 'exportHeight' | 'exportQuality';

export function bindExportFields($: EditorElementLookup, image: Dimensions, dialog: HTMLDialogElement) {
  const number = (id: NumericField) => Number($(id)!.value);
  function options() {
    const jpeg = $('exportFormat')!.value === 'image/jpeg';
    $('exportQualityOption')!.hidden = $('exportFormat')!.value === 'image/png';
    $('exportTransparent')!.disabled = jpeg;
    $('exportBackgroundOption')!.hidden = !jpeg && $('exportTransparent')!.checked;
  }
  function size(scale: number) {
    $('exportWidth')!.value = String(Math.max(1, Math.round(image.width * scale)));
    $('exportHeight')!.value = String(Math.max(1, Math.round(image.height * scale)));
  }
  function syncHeight() {
    if ($('exportLock')!.checked && number('exportWidth') > 0)
      $('exportHeight')!.value = String(Math.max(1, Math.round((number('exportWidth') * image.height) / image.width)));
  }
  $('exportFormat')!.onchange = options;
  $('exportTransparent')!.onchange = options;
  $('exportQuality')!.oninput = () => {
    $('exportQualityValue')!.textContent = $('exportQuality')!.value + '%';
  };
  $('exportWidth')!.oninput = syncHeight;
  $('exportHeight')!.oninput = () => {
    if ($('exportLock')!.checked && number('exportHeight') > 0)
      $('exportWidth')!.value = String(Math.max(1, Math.round((number('exportHeight') * image.width) / image.height)));
  };
  $('exportLock')!.onchange = () => {
    if ($('exportLock')!.checked) syncHeight();
  };
  const scaleButtons = Array.from(dialog.querySelectorAll<HTMLElement>('[data-scale]'));
  for (const button of scaleButtons) button.onclick = () => size(Number(button.dataset.scale));
  return {
    dispose() {
      $('exportFormat')!.onchange = null;
      $('exportTransparent')!.onchange = null;
      $('exportQuality')!.oninput = null;
      $('exportWidth')!.oninput = null;
      $('exportHeight')!.oninput = null;
      $('exportLock')!.onchange = null;
      for (const button of scaleButtons) button.onclick = null;
    },
    reset() {
      size(1);
      options();
    },
    read(): ExportOptions {
      return {
        w: number('exportWidth'),
        h: number('exportHeight'),
        mime: $('exportFormat')!.value,
        transparent: $('exportTransparent')!.checked,
        background: $('exportBackground')!.value,
        quality: number('exportQuality') / 100,
      };
    },
  };
}
