export function aiFillFields() {
  return {
    aiStatus: { textContent: '' },
    aiGenerate: { disabled: false, textContent: '' },
    aiPrompt: { disabled: false, required: false, value: '' },
    aiBlend: { value: 'auto', disabled: false },
    aiBlendField: { hidden: true },
    aiMode: { value: 'gemini', disabled: false },
    aiGeminiOption: { disabled: false, hidden: false, title: '' },
    aiPromptField: { hidden: false },
    aiModeGuide: { textContent: '' },
  };
}
