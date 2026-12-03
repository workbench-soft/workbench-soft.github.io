import type { PrivateApp } from '../apps.ts';
import { chromeSteps } from './chrome-steps.ts';

export const chatgptAutoContinue: PrivateApp = {
  id: 'chatgpt-auto-continue',
  name: 'ChatGPT Auto Continue',
  repo: 'workbench-soft/chatgpt-auto-continue',
  asset: '^chatgpt-auto-continue-.*\\.zip$',
  about: {
    en: 'A Chrome extension that continues selected ChatGPT chats independently, including background tabs.',
    ru: 'Расширение Chrome для автопродолжения выбранных чатов ChatGPT, в том числе в фоновых вкладках.',
    de: 'Eine Chrome-Erweiterung, die ausgewählte ChatGPT-Chats auch in Hintergrund-Tabs fortsetzt.',
    fr: 'Une extension Chrome qui poursuit les conversations ChatGPT sélectionnées, même dans les onglets en arrière-plan.',
    es: 'Una extensión de Chrome que continúa los chats de ChatGPT seleccionados, incluso en pestañas en segundo plano.',
    zh: '一个 Chrome 扩展，可继续选定的 ChatGPT 对话，包括后台标签页。',
    ja: 'バックグラウンドのタブでも選択した ChatGPT チャットを継続する Chrome 拡張機能。',
    ko: '백그라운드 탭에서도 선택한 ChatGPT 대화를 계속하는 Chrome 확장 프로그램.',
    nb: 'En Chrome-utvidelse som fortsetter valgte ChatGPT-samtaler, også i bakgrunnsfaner.',
  },
  steps: chromeSteps,
};
