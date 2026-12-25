import { uiText } from './ui-text';

type LayerText = ReturnType<typeof uiText>['layer'];

/** "color-dodge" is the value of the canvas, colorDodge the key of its name. */
export function blendText(value: string) {
  const key = value === 'source-over' ? 'normal' : value.replace(/-(.)/g, (_, letter) => letter.toUpperCase());
  return uiText().layer[key as keyof LayerText];
}
