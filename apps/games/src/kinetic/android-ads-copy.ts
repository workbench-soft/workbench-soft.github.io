import { defineCopy } from './i18n/define.ts';
export const androidAdsCopy = defineCopy(
  'kinetic.android-ads',
  { test: 'Show test ads', choices: 'Ad privacy choices' },
  {
    ru: { test: 'Показывать тестовую рекламу', choices: 'Настройки конфиденциальности рекламы' },
    de: { test: 'Testanzeigen anzeigen', choices: 'Datenschutz für Werbung' },
    fr: { test: 'Afficher les annonces de test', choices: 'Confidentialité des annonces' },
    es: { test: 'Mostrar anuncios de prueba', choices: 'Privacidad de los anuncios' },
    zh: { test: '显示测试广告', choices: '广告隐私设置' },
    ja: { test: 'テスト広告を表示', choices: '広告のプライバシー設定' },
    ko: { test: '테스트 광고 표시', choices: '광고 개인정보 보호 설정' },
    nb: { test: 'Vis testannonser', choices: 'Personvern for annonser' },
  },
);
