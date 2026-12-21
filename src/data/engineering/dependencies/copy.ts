import type { Lang } from '../../../i18n/locales';

export const dependencyCopy: Record<Lang, { title: string; lead: string; choices: string; studio: string }> = {
  en: {
    title: 'Declared libraries by project',
    lead: 'Snapshot of direct libraries and development tools from the available project manifests. A declaration can cover an optional feature.',
    choices: 'Read the technology choices',
    studio: 'Workbench Soft site',
  },
  ru: {
    title: 'Зависимости по продуктам',
    lead: 'Снимок прямых библиотек и инструментов разработки из доступных манифестов. Пакет может относиться к необязательной функции.',
    choices: 'Прочитать о выборе технологий',
    studio: 'Сайт Workbench Soft',
  },
  de: {
    title: 'Deklarierte Bibliotheken nach Projekt',
    lead: 'Momentaufnahme direkter Bibliotheken und Entwicklungswerkzeuge aus verfügbaren Projektmanifesten. Eine Abhängigkeit kann zu einer optionalen Funktion gehören.',
    choices: 'Technologieentscheidungen lesen',
    studio: 'Website von Workbench Soft',
  },
  fr: {
    title: 'Bibliothèques déclarées par projet',
    lead: 'Liste datée des bibliothèques directes et des outils de développement déclarés dans les manifestes disponibles. Une dépendance peut servir à une fonction facultative.',
    choices: 'Lire les choix techniques',
    studio: 'Site de Workbench Soft',
  },
  es: {
    title: 'Bibliotecas declaradas por proyecto',
    lead: 'Inventario de bibliotecas directas y herramientas de desarrollo de los manifiestos disponibles. Una dependencia puede corresponder a una función opcional.',
    choices: 'Consultar las decisiones técnicas',
    studio: 'Sitio de Workbench Soft',
  },
  zh: {
    title: '各项目声明的依赖',
    lead: '列出可用项目清单中的直接库和开发工具。声明的依赖可能用于可选功能。',
    choices: '查看技术选择的原因',
    studio: 'Workbench Soft 网站',
  },
  ja: {
    title: 'プロジェクト別の宣言済みライブラリ',
    lead: '確認できたマニフェストに記載された直接ライブラリと開発ツールの一覧です。宣言済みの依存関係にはオプション機能向けのものもあります。',
    choices: '技術選定の理由を読む',
    studio: 'Workbench Soft のサイト',
  },
  ko: {
    title: '프로젝트별로 선언한 라이브러리',
    lead: '확인 가능한 매니페스트에 선언된 직접 라이브러리와 개발 도구 목록입니다. 일부 의존성은 선택 기능에 쓰입니다.',
    choices: '기술 선택 이유 읽기',
    studio: 'Workbench Soft 사이트',
  },
  nb: {
    title: 'Deklarerte biblioteker per prosjekt',
    lead: 'Øyeblikksbilde av direkte biblioteker og utviklingsverktøy fra tilgjengelige prosjektmanifester. En avhengighet kan høre til en valgfri funksjon.',
    choices: 'Les om teknologivalgene',
    studio: 'Workbench Soft-nettstedet',
  },
};
