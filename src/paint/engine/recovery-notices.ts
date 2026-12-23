type Notice = 'copy' | 'damaged';

// Loaded only when a notice is shown, so the texts stay out of the editor startup.
export const recoveryNotices: Record<string, Record<Notice, string>> = {
  en: {
    copy: 'Another tab changed this project. Your work here is now saved as a separate copy.',
    damaged: 'Some edit history was damaged. The artwork opened as a copy, and the original stays in Recent.',
  },
  ru: {
    copy: 'Проект изменён в другой вкладке. Ваша работа сохранена отдельной копией.',
    damaged: 'Часть истории правок повреждена. Работа открыта как копия, оригинал остался в недавних.',
  },
  de: {
    copy: 'Dieses Projekt wurde in einem anderen Tab geändert. Ihre Arbeit wird jetzt als eigene Kopie gespeichert.',
    damaged:
      'Ein Teil des Verlaufs ist beschädigt. Das Bild wurde als Kopie geöffnet, das Original bleibt unter den letzten Projekten.',
  },
  fr: {
    copy: 'Un autre onglet a modifié ce projet. Votre travail est maintenant enregistré dans une copie séparée.',
    damaged:
      'Une partie de l’historique est endommagée. L’image est ouverte comme copie et l’original reste dans les projets récents.',
  },
  es: {
    copy: 'Otra pestaña cambió este proyecto. Tu trabajo se guarda ahora como una copia aparte.',
    damaged:
      'Parte del historial está dañada. La imagen se abrió como copia y el original sigue en los proyectos recientes.',
  },
  zh: {
    copy: '另一个标签页修改了此项目。您在此处的内容现已另存为单独的副本。',
    damaged: '部分编辑历史已损坏。作品已作为副本打开，原项目仍保留在最近项目中。',
  },
  ja: {
    copy: '別のタブでこのプロジェクトが変更されました。このタブの作業は別のコピーとして保存されます。',
    damaged: '編集履歴の一部が破損しています。作品はコピーとして開き、元のプロジェクトは最近の項目に残ります。',
  },
  ko: {
    copy: '다른 탭에서 이 프로젝트를 변경했습니다. 이 탭의 작업은 이제 별도의 사본으로 저장됩니다.',
    damaged: '편집 기록 일부가 손상되었습니다. 작품은 사본으로 열렸고 원본은 최근 항목에 남아 있습니다.',
  },
  nb: {
    copy: 'En annen fane endret dette prosjektet. Arbeidet ditt her lagres nå som en egen kopi.',
    damaged:
      'Noe av redigeringshistorikken er skadet. Bildet ble åpnet som en kopi, og originalen ligger fortsatt under nylige prosjekter.',
  },
};

export function recoveryNotice(kind: Notice, locale = 'en') {
  const language = locale.toLowerCase().split(/[-_]/)[0];
  return (recoveryNotices[language === 'no' ? 'nb' : language] ?? recoveryNotices.en)[kind];
}
