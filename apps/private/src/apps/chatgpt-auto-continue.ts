import type { PrivateApp } from '../apps.ts';
import { chromeSteps } from './chrome-steps.ts';

export const chatgptAutoContinue: PrivateApp = {
  id: 'chatgpt-auto-continue',
  name: 'ChatGPT Auto Continue',
  repo: 'workbench-soft/chatgpt-auto-continue',
  asset: '^chatgpt-auto-continue-.*\\.zip$',
  about: {
    en: 'A Chrome extension that continues the original ChatGPT task with relevant quality checks, including in background chats. Marked recurring tasks can resume their next cycle in the same conversation. Manual pauses and service limits still apply.',
    ru: 'Расширение Chrome продолжает исходную задачу ChatGPT с уместными проверками качества, в том числе в фоновых чатах. Отмеченные периодические задачи могут продолжить следующий цикл в той же беседе. Ручная пауза и ограничения сервиса сохраняются.',
    de: 'Eine Chrome-Erweiterung setzt die ursprüngliche ChatGPT-Aufgabe mit passenden Qualitätsprüfungen fort, auch in Hintergrund-Chats. Markierte wiederkehrende Aufgaben können ihren nächsten Zyklus im selben Chat fortsetzen. Manuelle Pausen und Dienstlimits bleiben wirksam.',
    fr: 'Une extension Chrome poursuit la tâche ChatGPT initiale avec des contrôles de qualité pertinents, même en arrière-plan. Les tâches récurrentes marquées peuvent reprendre leur prochain cycle dans la même conversation. Les pauses manuelles et les limites du service restent actives.',
    es: 'Una extensión de Chrome continúa la tarea original de ChatGPT con controles de calidad pertinentes, también en chats en segundo plano. Las tareas recurrentes marcadas pueden reanudar su siguiente ciclo en la misma conversación. Se respetan las pausas manuales y los límites del servicio.',
    zh: 'Chrome 扩展按相关质量标准继续原始 ChatGPT 任务，也支持后台对话。带标记的周期任务可以在同一对话中继续下一轮。手动暂停和服务限制仍然有效。',
    ja: 'Chrome 拡張機能が、関連する品質基準に沿って元の ChatGPT タスクを続行します。バックグラウンドでも動作し、マーク付きの定期タスクは同じチャットで次のサイクルを再開できます。手動停止とサービスの制限は引き続き適用されます。',
    ko: 'Chrome 확장 프로그램이 관련 품질 기준에 따라 원래 ChatGPT 작업을 계속하며 백그라운드 대화도 지원합니다. 표시된 반복 작업은 같은 대화에서 다음 주기를 재개할 수 있습니다. 수동 일시 중지와 서비스 제한은 그대로 적용됩니다.',
    nb: 'En Chrome-utvidelse fortsetter den opprinnelige ChatGPT-oppgaven med relevante kvalitetskontroller, også i bakgrunnssamtaler. Merkede gjentakende oppgaver kan gjenoppta neste syklus i samme samtale. Manuelle pauser og tjenestegrenser gjelder fortsatt.',
  },
  steps: chromeSteps,
};
