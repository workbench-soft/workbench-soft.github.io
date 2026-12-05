import { afterEach, describe, expect, it, vi } from 'vitest';
import { aiFillDialogFixture } from './ai-fill-dialog-fixture';
import { openAi, cancelAi } from './editor/inpaint-dialog';

afterEach(() => {
  cancelAi();
  vi.unstubAllGlobals();
});

describe('Paint AI fill', () => {
  it('ignores a cancelled status request when reopening the AI dialog', async () => {
    const { fields, requests } = aiFillDialogFixture();
    openAi();
    cancelAi();
    expect(requests[0].signal.aborted).toBe(true);
    openAi();
    requests[0].resolve(Response.json({ available: true }));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(fields.aiGeminiOption.disabled).toBe(true);
    expect(fields.aiGenerate.disabled).toBe(false);
    requests[1].resolve(Response.json({ available: true }));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(fields.aiGeminiOption.disabled).toBe(false);
    expect(fields.aiGenerate.disabled).toBe(false);
  });

  it('opens public repair without any private runner request', () => {
    const { fields, fetch } = aiFillDialogFixture('workbench-soft.com');
    openAi();
    expect(fetch).not.toHaveBeenCalled();
    expect(fields.aiMode.value).toBe('local');
    expect(fields.aiGeminiOption.disabled).toBe(true);
    expect(fields.aiGeminiOption.hidden).toBe(true);
    expect(fields.aiGenerate.disabled).toBe(false);
    expect(fields.aiPrompt.required).toBe(false);
  });
});
