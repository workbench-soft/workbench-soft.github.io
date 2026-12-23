import { describe, expect, it, vi } from 'vitest';
import { bindToolSettings } from '../engine/tool-settings-port.js';
import { colorSetting, normalizeRange, rangeSettings, toggleSettings } from '../engine/tool-settings.js';

describe('Paint tool settings', () => {
  it('restores missing or corrupt saved settings and clamps valid numeric input', () => {
    const feather = rangeSettings.find((setting) => setting.id === 'brushFeather')!;
    expect(normalizeRange(feather, null)).toBe(0);
    expect(normalizeRange(feather, '')).toBe(0);
    expect(normalizeRange(feather, 'invalid')).toBe(0);
    expect(normalizeRange(feather, '25')).toBe(25);
    expect(normalizeRange(feather, '-10')).toBe(0);
    expect(normalizeRange(feather, '200')).toBe(100);
  });
  it('preserves native input updates, cursor refresh and feather persistence', () => {
    class Input extends EventTarget {
      type = 'range';
      value = '';
      checked = false;
      textContent = '';
    }
    const target = Object.assign(new EventTarget(), {
      elements: new Map<string, Input>(),
      getElementById(id: string) {
        return this.elements.get(id)!;
      },
    });
    for (const setting of [...rangeSettings, colorSetting, ...toggleSettings]) {
      const input = new Input();
      input.type = typeof setting.initial === 'boolean' ? 'checkbox' : 'range';
      input.value = 'incorrect DOM default';
      input.checked = false;
      target.elements.set(setting.id, input);
      target.elements.set(setting.id + 'Value', new Input());
    }
    const storage = { getItem: vi.fn(() => '40'), setItem: vi.fn() };
    const refresh = vi.fn();
    const port = bindToolSettings(target, refresh, () => storage);
    expect(port.getState().brushFeather).toBe('40');
    expect(port.getValue('size')).toBe('16');
    expect(port.getValue('color')).toBe('#20232a');
    expect(port.getValue('contiguous')).toBe(true);
    const listener = vi.fn();
    const unsubscribe = port.subscribe(listener);
    target.getElementById('size').value = '80';
    target.getElementById('size').dispatchEvent(new Event('input'));
    expect(refresh).toHaveBeenCalledOnce();
    expect(target.getElementById('sizeValue').textContent).toBe('80 px');
    port.apply('size', '80');
    expect(listener).toHaveBeenCalledExactlyOnceWith('size', '80');
    target.getElementById('brushFeather').value = '60';
    port.apply('brushFeather', '60');
    expect(storage.setItem).toHaveBeenCalledWith('paint-brush-feather', '60');
    unsubscribe();
    const lookup = vi.spyOn(target, 'getElementById');
    port.claimReact();
    port.apply('size', '90');
    expect(port.getValue('size')).toBe('90');
    expect(lookup).not.toHaveBeenCalled();
  });
});
