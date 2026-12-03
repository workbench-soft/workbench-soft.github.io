import type { PrivateApp } from '../apps.ts';
import { chromeSteps } from './chrome-steps.ts';

export const chatgptAutoContinue: PrivateApp = {
  id: 'chatgpt-auto-continue',
  name: 'ChatGPT Auto Continue',
  repo: 'workbench-soft/chatgpt-auto-continue',
  asset: '^chatgpt-auto-continue-.*\\.zip$',
  about: {
    en: 'A Chrome extension that keeps each ChatGPT chat going: when an answer ends, it sends “Continue”, in background tabs too.',
    ru: 'Расширение Chrome, которое не даёт чатам ChatGPT встать: когда ответ закончен, оно пишет «Continue», и в фоновых вкладках тоже.',
    de: 'Eine Chrome-Erweiterung, die jeden ChatGPT-Chat am Laufen hält: Endet eine Antwort, sendet sie „Continue“, auch in Hintergrund-Tabs.',
    fr: 'Une extension Chrome qui relance chaque conversation ChatGPT : à la fin d’une réponse, elle envoie « Continue », même dans les onglets en arrière-plan.',
    es: 'Una extensión de Chrome que mantiene en marcha cada chat de ChatGPT: al terminar una respuesta envía «Continue», también en pestañas en segundo plano.',
    zh: '一个 Chrome 扩展，让每个 ChatGPT 对话持续进行：回答结束后自动发送“Continue”，后台标签页也一样。',
    ja: 'ChatGPT の各チャットを止めない Chrome 拡張機能。回答が終わると「Continue」を送ります。バックグラウンドのタブでも動きます。',
    ko: 'ChatGPT 대화가 멈추지 않게 하는 Chrome 확장 프로그램. 답변이 끝나면 “Continue”를 보내며, 백그라운드 탭에서도 동작합니다.',
    nb: 'En Chrome-utvidelse som holder hver ChatGPT-samtale i gang: når et svar er ferdig, sender den «Continue», også i bakgrunnsfaner.',
  },
  steps: chromeSteps,
};
