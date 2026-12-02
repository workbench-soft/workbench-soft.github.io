import type { Lang } from '../i18n/locales';

export const guideProject: Record<string, { id: string; name: string; shots: number[] }> = {
  'guitarup-tuner': { id: 'guitar-upscale', name: 'GuitarUp', shots: [0, 1] },
  lumiere: { id: 'lumiere-player', name: 'Lumiere Player', shots: [0, 1, 2, 3] },
  farnear: { id: 'farnear', name: 'Farnear', shots: [1, 2] },
  songfactory: { id: 'songfactory', name: 'Songfactory', shots: [0, 1] },
  workspace: { id: 'archon', name: 'Archon', shots: [0, 1] },
};

type GuideUi = { contents: string; screenshots: string; note: string; screenshot: string; top: string };

export const guideUi: Record<Lang, GuideUi> = {
  en: {
    contents: 'On this page',
    screenshots: 'Interface overview',
    note: 'Existing project screenshots for orientation. They may show an earlier version or a related screen, not every feature described above.',
    screenshot: 'Screenshot',
    top: 'Back to top',
  },
  ru: {
    contents: 'На этой странице',
    screenshots: 'Обзор интерфейса',
    note: 'Существующие скриншоты проекта для ознакомления. На них могут быть предыдущие версии или соседние экраны, а не все описанные выше функции.',
    screenshot: 'Скриншот',
    top: 'Наверх',
  },
  de: {
    contents: 'Auf dieser Seite',
    screenshots: 'Oberflächenübersicht',
    note: 'Vorhandene Projekt-Screenshots zur Orientierung. Sie können ältere Versionen oder verwandte Ansichten zeigen, nicht alle beschriebenen Funktionen.',
    screenshot: 'Screenshot',
    top: 'Nach oben',
  },
  fr: {
    contents: 'Sur cette page',
    screenshots: 'Aperçu de l’interface',
    note: 'Captures existantes du projet pour vous orienter. Elles peuvent montrer une ancienne version ou un écran associé, sans illustrer toutes les fonctions décrites.',
    screenshot: 'Capture d’écran',
    top: 'Retour en haut',
  },
  es: {
    contents: 'En esta página',
    screenshots: 'Vista general de la interfaz',
    note: 'Capturas existentes del proyecto para orientarte. Pueden mostrar versiones anteriores o pantallas relacionadas, no todas las funciones descritas.',
    screenshot: 'Captura de pantalla',
    top: 'Volver arriba',
  },
  zh: {
    contents: '本页内容',
    screenshots: '界面概览',
    note: '这些是现有项目截图，仅供参考。可能显示早期版本或相关界面，并未展示上述所有功能。',
    screenshot: '截图',
    top: '返回顶部',
  },
  ja: {
    contents: 'このページの内容',
    screenshots: '画面の概要',
    note: '既存のプロジェクトのスクリーンショットです。以前の版や関連画面の場合があり、上記の全機能を示すものではありません。',
    screenshot: 'スクリーンショット',
    top: 'ページ先頭へ',
  },
  ko: {
    contents: '이 페이지의 내용',
    screenshots: '인터페이스 개요',
    note: '참고용 기존 프로젝트 스크린샷입니다. 이전 버전이나 관련 화면일 수 있으며 위의 모든 기능을 보여 주지는 않습니다.',
    screenshot: '스크린샷',
    top: '맨 위로',
  },
  nb: {
    contents: 'På denne siden',
    screenshots: 'Oversikt over grensesnittet',
    note: 'Eksisterende prosjektbilder til orientering. De kan vise en tidligere versjon eller en relatert skjerm, ikke alle funksjonene som er beskrevet.',
    screenshot: 'Skjermbilde',
    top: 'Til toppen',
  },
};

export function guideSections(headings: { depth: number; slug: string; text: string }[]) {
  return headings.filter((heading) => heading.depth === 2 || heading.depth === 3);
}
