import type { PrivateApp } from '../apps.ts';
import { chromeSteps } from './chrome-steps.ts';

export const chatgptAutoContinue: PrivateApp = {
  id: 'chatgpt-auto-continue',
  name: 'ChatGPT Auto Continue',
  repo: 'workbench-soft/chatgpt-auto-continue',
  asset: '^chatgpt-auto-continue-.*\\.zip$',
  about: {
    en: 'A Chrome extension that keeps each ChatGPT chat going: when an answer ends, it sends “Continue”, even in chats you left. A chat that hits its length limit goes on in a new one, with notes.',
    ru: 'Расширение Chrome, которое не даёт чатам ChatGPT встать: когда ответ закончен, оно пишет «Continue», даже в чатах, из которых вы ушли. Чат, упёршийся в лимит длины, продолжается в новом, с заметками.',
    de: 'Eine Chrome-Erweiterung, die jeden ChatGPT-Chat am Laufen hält: Endet eine Antwort, sendet sie „Continue“, auch in Chats, die Sie verlassen haben. Ein Chat an seiner Längengrenze geht in einem neuen Chat mit Notizen weiter.',
    fr: 'Une extension Chrome qui relance chaque conversation ChatGPT : à la fin d’une réponse, elle envoie « Continue », même dans les conversations que vous avez quittées. Une conversation arrivée à sa longueur maximale continue dans une nouvelle, avec des notes.',
    es: 'Una extensión de Chrome que mantiene en marcha cada chat de ChatGPT: al terminar una respuesta envía «Continue», incluso en los chats que dejaste. Un chat que llega a su longitud máxima sigue en uno nuevo, con notas.',
    zh: '一个 Chrome 扩展，让每个 ChatGPT 对话持续进行：回答结束后自动发送“Continue”，你离开的对话也一样。达到长度上限的对话会带着备注在新对话中继续。',
    ja: 'ChatGPT の各チャットを止めない Chrome 拡張機能。回答が終わると「Continue」を送ります。離れたチャットでも動きます。長さの上限に達したチャットは、メモ付きで新しいチャットに引き継ぎます。',
    ko: 'ChatGPT 대화가 멈추지 않게 하는 Chrome 확장 프로그램. 답변이 끝나면 “Continue”를 보내며, 떠난 대화에서도 동작합니다. 길이 한도에 도달한 대화는 메모와 함께 새 대화에서 이어집니다.',
    nb: 'En Chrome-utvidelse som holder hver ChatGPT-samtale i gang: når et svar er ferdig, sender den «Continue», også i samtaler du har forlatt. En samtale som når lengdegrensen, fortsetter i en ny, med notater.',
  },
  steps: chromeSteps,
};
