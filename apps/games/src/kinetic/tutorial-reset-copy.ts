import { defineCopy } from './i18n/define.ts';

export const tutorialResetCopy = defineCopy(
  'tutorial.reset',
  {
    reset: 'Reset tutorial',
    success: 'Tutorial reset. Start guided practice again. Your workshops are unchanged.',
    error: 'Could not reset tutorial progress. Allow browser storage and try again.',
    sessionOnly: 'Tutorial reset, but the browser could not save the welcome reminder.',
  },
  {
    ru: {
      reset: 'Сбросить обучение',
      success: 'Обучение сброшено. Начните заново. Ваши мастерские не изменены.',
      error: 'Не удалось сбросить прогресс. Разрешите хранение данных в браузере и повторите.',
      sessionOnly: 'Обучение сброшено, но браузер не сохранил напоминание.',
    },
    de: {
      reset: 'Anleitung zurücksetzen',
      success: 'Anleitung zurückgesetzt. Starte die geführte Übung neu. Deine Werkstätten bleiben unverändert.',
      error: 'Der Fortschritt ließ sich nicht zurücksetzen. Erlaube Browserspeicher und versuche es erneut.',
      sessionOnly: 'Anleitung zurückgesetzt, aber der Browser konnte die Begrüßung nicht speichern.',
    },
    fr: {
      reset: 'Réinitialiser le tutoriel',
      success: 'Tutoriel réinitialisé. Recommence l’entraînement guidé. Tes ateliers n’ont pas changé.',
      error: 'Impossible de réinitialiser la progression. Autorise le stockage du navigateur et réessaie.',
      sessionOnly: 'Tutoriel réinitialisé, mais le navigateur n’a pas pu enregistrer le rappel d’accueil.',
    },
    es: {
      reset: 'Reiniciar tutorial',
      success: 'Tutorial reiniciado. Empieza de nuevo la práctica guiada. Tus talleres no han cambiado.',
      error: 'No se pudo reiniciar el progreso. Permite el almacenamiento del navegador e inténtalo de nuevo.',
      sessionOnly: 'Tutorial reiniciado, pero el navegador no pudo guardar el aviso de bienvenida.',
    },
    zh: {
      reset: '重置教程',
      success: '教程已重置。请重新开始引导练习。你的工坊没有变化。',
      error: '无法重置教程进度。请允许浏览器存储后重试。',
      sessionOnly: '教程已重置，但浏览器无法保存欢迎提醒。',
    },
    ja: {
      reset: 'チュートリアルをリセット',
      success: 'チュートリアルをリセットしました。ガイド付き練習をもう一度始めましょう。工房は変わっていません。',
      error: '進捗をリセットできませんでした。ブラウザーの保存を許可して、もう一度お試しください。',
      sessionOnly: 'チュートリアルはリセットしましたが、ブラウザーが案内の表示設定を保存できませんでした。',
    },
    ko: {
      reset: '튜토리얼 초기화',
      success: '튜토리얼을 초기화했습니다. 가이드 연습을 다시 시작하세요. 작업실은 그대로입니다.',
      error: '진행 상황을 초기화하지 못했습니다. 브라우저 저장을 허용한 뒤 다시 시도하세요.',
      sessionOnly: '튜토리얼은 초기화했지만 브라우저가 환영 알림을 저장하지 못했습니다.',
    },
    nb: {
      reset: 'Tilbakestill veiledningen',
      success: 'Veiledningen er tilbakestilt. Start den veiledede øvingen på nytt. Verkstedene dine er uendret.',
      error: 'Kunne ikke tilbakestille framdriften. Tillat lagring i nettleseren og prøv igjen.',
      sessionOnly: 'Veiledningen er tilbakestilt, men nettleseren kunne ikke lagre velkomstpåminnelsen.',
    },
  },
);
