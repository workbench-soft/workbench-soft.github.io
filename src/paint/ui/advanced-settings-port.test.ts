import { describe, expect, it, vi } from 'vitest';
import { advancedSettingIds, bindAdvancedSettings } from '../../../public/paint/modules/advanced-settings-port.js';

describe('Paint advanced settings bridge', () => {
  it('preserves native change effects and notifies only changed values', () => {
    class Field extends EventTarget {
      tagName = 'SELECT';
      type = 'select-one';
      value = 'fast';
      checked = false;
      disabled = false;
      max = '';
      hasAttribute() {
        return false;
      }
      onchange: (() => void) | null = null;
    }
    const fields = new Map(advancedSettingIds.map((id) => [id, new Field()]));
    const target = Object.assign(new EventTarget(), {
      getElementById: (id: string) => fields.get(id)!,
    });
    const smart = fields.get('smartMethod')!;
    const effect = vi.fn();
    smart.onchange = effect;
    const port = bindAdvancedSettings(target);
    const listener = vi.fn();
    const stop = port.subscribe(listener);
    smart.value = 'ai';
    smart.dispatchEvent(new Event('change'));
    port.apply('smartMethod');
    expect(effect).toHaveBeenCalledOnce();
    expect(listener).toHaveBeenCalledExactlyOnceWith('smartMethod', { value: 'ai', disabled: false, max: undefined });
    const replacement = new Field();
    replacement.value = 'fast';
    fields.set('smartMethod', replacement);
    port.apply('smartMethod');
    expect(effect).toHaveBeenCalledTimes(2);
    expect(port.getState().smartMethod.value).toBe('fast');
    const unchanged = port.getState().smartMethod;
    port.update('smartX', { value: '20', max: '99' });
    expect(fields.get('smartX')?.value).toBe('20');
    expect(fields.get('smartX')?.max).toBe('99');
    expect(port.getState().smartMethod).toBe(unchanged);
    stop();
  });
});
