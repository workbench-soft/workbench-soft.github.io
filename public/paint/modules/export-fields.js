export function bindExportFields($, image, dialog) {
  const number = (id) => Number($(id).value);
  function options() {
    const jpeg = $('exportFormat').value === 'image/jpeg';
    $('exportQualityOption').hidden = $('exportFormat').value === 'image/png';
    $('exportTransparent').disabled = jpeg;
    $('exportBackgroundOption').hidden = !jpeg && $('exportTransparent').checked;
  }
  function size(scale) {
    $('exportWidth').value = Math.max(1, Math.round(image.width * scale));
    $('exportHeight').value = Math.max(1, Math.round(image.height * scale));
  }
  $('exportFormat').onchange = options;
  $('exportTransparent').onchange = options;
  $('exportQuality').oninput = () => {
    $('exportQualityValue').textContent = $('exportQuality').value + '%';
  };
  $('exportWidth').oninput = () => {
    if ($('exportLock').checked && number('exportWidth') > 0)
      $('exportHeight').value = Math.max(1, Math.round((number('exportWidth') * image.height) / image.width));
  };
  $('exportHeight').oninput = () => {
    if ($('exportLock').checked && number('exportHeight') > 0)
      $('exportWidth').value = Math.max(1, Math.round((number('exportHeight') * image.width) / image.height));
  };
  $('exportLock').onchange = () => {
    if ($('exportLock').checked) $('exportWidth').oninput();
  };
  const scaleButtons = Array.from(dialog.querySelectorAll('[data-scale]'));
  for (const button of scaleButtons) button.onclick = () => size(Number(button.dataset.scale));
  return {
    dispose() {
      $('exportFormat').onchange = null;
      $('exportTransparent').onchange = null;
      $('exportQuality').oninput = null;
      $('exportWidth').oninput = null;
      $('exportHeight').oninput = null;
      $('exportLock').onchange = null;
      for (const button of scaleButtons) button.onclick = null;
    },
    reset() {
      size(1);
      options();
    },
    read() {
      return {
        w: number('exportWidth'),
        h: number('exportHeight'),
        mime: $('exportFormat').value,
        transparent: $('exportTransparent').checked,
        background: $('exportBackground').value,
        quality: number('exportQuality') / 100,
      };
    },
  };
}
