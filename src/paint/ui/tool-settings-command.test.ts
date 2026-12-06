import { describe, expect, it, vi } from 'vitest';
import { bindToolSettings } from '../../../public/paint/modules/tool-settings-port.js';
import { colorSetting, rangeSettings, toggleSettings } from '../../../public/paint/modules/tool-settings.js';

class Field extends EventTarget {
  value = '';
  checked = false;
  type = 'text';
  textContent = '';
  react = false;
  hasAttribute() {
    return this.react;
  }
}

describe('Paint tool settings commands', () => {
  it('keeps explicit values authoritative, validates ranges and supports native input', () => {
    const fields = new Map<string, Field>();
    for (const setting of [...rangeSettings, colorSetting, ...toggleSettings]) {
      const input = new Field();
      input.value = String(setting.initial);
      if (typeof setting.initial === 'boolean') {
        input.type = 'checkbox';
        input.checked = setting.initial;
      }
      fields.set(setting.id, input);
      fields.set(setting.id + 'Value', new Field());
    }
    const target = Object.assign(new EventTarget(), {
      getElementById: (id: string) => fields.get(id)!,
    });
    const storage = { getItem: () => '25', setItem: vi.fn() };
    const refresh = vi.fn();
    const port = bindToolSettings(target, refresh, () => storage);
    expect(port.getValue('brushFeather')).toBe('25');
    const listener = vi.fn();
    const stop = port.subscribe(listener);
    const size = fields.get('size')!;
    size.react = true;
    port.apply('size', '900');
    expect(port.getValue('size')).toBe('200');
    expect(size.value).toBe('16');
    expect(refresh).toHaveBeenCalledOnce();
    port.apply('size', '200');
    expect(listener).toHaveBeenCalledOnce();
    port.apply('filled', true);
    expect(port.getValue('filled')).toBe(true);
    port.apply('color', 'invalid');
    expect(port.getValue('color')).toBe('#20232a');
    const feather = fields.get('brushFeather')!;
    feather.value = '60';
    feather.dispatchEvent(new Event('input'));
    expect(port.getValue('brushFeather')).toBe('60');
    expect(storage.setItem).toHaveBeenCalledExactlyOnceWith('paint-brush-feather', '60');
    stop();
    port.apply('size', '12');
    expect(listener).toHaveBeenCalledTimes(3);
    port.claimReact();
    const lookup = vi.spyOn(target, 'getElementById');
    feather.value = '10';
    feather.dispatchEvent(new Event('input'));
    expect(port.getValue('brushFeather')).toBe('60');
    port.apply('size', '24');
    expect(port.getValue('size')).toBe('24');
    expect(lookup).not.toHaveBeenCalled();
  });
});
