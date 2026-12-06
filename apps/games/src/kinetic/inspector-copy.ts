import { libraryEntryCopy } from './library-entry-copy.ts';

const labels = {
  en: [
    'Build & edit',
    'Connections',
    'Precision & arrangement',
    'Simulation & inspection',
    'Project & recovery',
    'Shortcuts',
  ],
  ru: [
    'Сборка и правка',
    'Соединения',
    'Точность и расположение',
    'Симуляция и анализ',
    'Проект и восстановление',
    'Горячие клавиши',
  ],
  de: [
    'Bauen und bearbeiten',
    'Verbindungen',
    'Präzision und Anordnung',
    'Simulation und Analyse',
    'Projekt und Wiederherstellung',
    'Tastenkürzel',
  ],
  fr: [
    'Construire et modifier',
    'Connexions',
    'Précision et disposition',
    'Simulation et inspection',
    'Projet et récupération',
    'Raccourcis',
  ],
  es: [
    'Construir y editar',
    'Conexiones',
    'Precisión y disposición',
    'Simulación e inspección',
    'Proyecto y recuperación',
    'Atajos',
  ],
  zh: ['构建与编辑', '连接', '精确调整与排列', '模拟与检查', '项目与恢复', '快捷键'],
  ja: ['組み立てと編集', '接続', '精密調整と配置', 'シミュレーションと検査', 'プロジェクトと復元', 'ショートカット'],
  ko: ['조립 및 편집', '연결', '정밀 조정 및 배치', '시뮬레이션 및 검사', '프로젝트 및 복구', '단축키'],
  nb: [
    'Bygg og rediger',
    'Tilkoblinger',
    'Presisjon og plassering',
    'Simulering og inspeksjon',
    'Prosjekt og gjenoppretting',
    'Snarveier',
  ],
} as const;

export function inspectorCopy(locale = 'en') {
  const { lang } = libraryEntryCopy(locale);
  const [build, connections, precision, simulation, project, shortcuts] = labels[lang];
  return { lang, build, connections, precision, simulation, project, shortcuts };
}
