type Notice = 'copy';

// Loaded only when a notice is shown, so the texts stay out of the editor startup.
export const recoveryNotices: Record<string, Record<Notice, string>> = {
  en: {
    copy: 'Another tab changed this project. Your work here is now saved as a separate copy.',
  },
  ru: {
    copy: 'Проект изменён в другой вкладке. Ваша работа сохранена отдельной копией.',
  },
  de: {
    copy: 'Dieses Projekt wurde in einem anderen Tab geändert. Ihre Arbeit wird jetzt als eigene Kopie gespeichert.',
  },
  fr: {
    copy: 'Un autre onglet a modifié ce projet. Votre travail est maintenant enregistré dans une copie séparée.',
  },
  es: {
    copy: 'Otra pestaña cambió este proyecto. Tu trabajo se guarda ahora como una copia aparte.',
  },
  zh: {
    copy: '另一个标签页修改了此项目。您在此处的内容现已另存为单独的副本。',
  },
  ja: {
    copy: '別のタブでこのプロジェクトが変更されました。このタブの作業は別のコピーとして保存されます。',
  },
  ko: {
    copy: '다른 탭에서 이 프로젝트를 변경했습니다. 이 탭의 작업은 이제 별도의 사본으로 저장됩니다.',
  },
  nb: {
    copy: 'En annen fane endret dette prosjektet. Arbeidet ditt her lagres nå som en egen kopi.',
  },
};

export function recoveryNotice(kind: Notice, locale = 'en') {
  const language = locale.toLowerCase().split(/[-_]/)[0];
  return (recoveryNotices[language === 'no' ? 'nb' : language] ?? recoveryNotices.en)[kind];
}
