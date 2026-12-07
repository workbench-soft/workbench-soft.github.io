// Generated from src/paint/engine/inpaint-preview-labels.ts. Do not edit directly.
const labels = {
  en: ['Before', 'After', 'Apply', 'Review the result. Apply or cancel.'],
  ru: ['До', 'После', 'Применить', 'Проверьте результат. Примените или отмените.'],
  de: ['Vorher', 'Nachher', 'Anwenden', 'Ergebnis prüfen. Anwenden oder abbrechen.'],
  fr: ['Avant', 'Après', 'Appliquer', 'Vérifiez le résultat. Appliquez ou annulez.'],
  es: ['Antes', 'Después', 'Aplicar', 'Revisa el resultado. Aplica o cancela.'],
  zh: ['之前', '之后', '应用', '检查结果。应用或取消。'],
  ja: ['処理前', '処理後', '適用', '結果を確認し、適用またはキャンセルしてください。'],
  ko: ['이전', '이후', '적용', '결과를 확인하고 적용하거나 취소하세요.'],
  nb: ['Før', 'Etter', 'Bruk', 'Se over resultatet. Bruk eller avbryt.'],
};

export function inpaintPreviewLabels(locale) {
  const language = locale.toLowerCase().split('-')[0];
  const key = Object.hasOwn(labels, language) ? language : 'en';
  const [before, after, apply, review] = labels[key];
  return { before, after, apply, review };
}
