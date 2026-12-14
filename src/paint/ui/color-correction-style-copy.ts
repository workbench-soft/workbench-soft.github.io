function labels(text: string) {
  const [
    photoStyle,
    photoEffect,
    photoScene,
    basicStyle,
    natural,
    professional,
    vivid,
    cinematic,
    premiumHdr,
    general,
    portrait,
    landscape,
    food,
    night,
    before,
    after,
    split,
  ] = text.split('|');
  return {
    photoStyle,
    photoEffect,
    photoScene,
    basicStyle,
    natural,
    professional,
    vivid,
    cinematic,
    premiumHdr,
    general,
    portrait,
    landscape,
    food,
    night,
    before,
    after,
    split,
  };
}
export const styles = ['basicStyle', 'natural', 'professional', 'vivid', 'cinematic', 'premiumHdr'] as const;
export const scenes = ['general', 'portrait', 'landscape', 'food', 'night'] as const;
export const styleCopy = {
  en: labels(
    'Photo style|Style intensity|Scene|Basic adjustments|Natural|Professional|Vivid|Cinematic|Premium HDR|General|Portrait|Landscape|Food|Night|Before|After|Before/after split',
  ),
  ru: labels(
    'Стиль фото|Сила стиля|Сюжет|Базовая коррекция|Натуральный|Профессиональный|Сочный|Кинематографичный|Премиум HDR|Общий|Портрет|Пейзаж|Еда|Ночь|До|После|Разделение до/после',
  ),
  de: labels(
    'Fotostil|Stilstärke|Motiv|Grundkorrektur|Natürlich|Professionell|Lebendig|Filmisch|Premium HDR|Allgemein|Porträt|Landschaft|Essen|Nacht|Vorher|Nachher|Vorher/Nachher-Teilung',
  ),
  fr: labels(
    'Style photo|Intensité du style|Scène|Réglages de base|Naturel|Professionnel|Vif|Cinéma|HDR premium|Général|Portrait|Paysage|Cuisine|Nuit|Avant|Après|Séparation avant/après',
  ),
  es: labels(
    'Estilo de foto|Intensidad del estilo|Escena|Ajustes básicos|Natural|Profesional|Intenso|Cinematográfico|HDR prémium|General|Retrato|Paisaje|Comida|Noche|Antes|Después|División antes/después',
  ),
  ja: labels(
    '写真スタイル|スタイルの強さ|シーン|基本補正|ナチュラル|プロ|鮮やか|シネマ|プレミアム HDR|標準|人物|風景|料理|夜景|補正前|補正後|補正前後の分割',
  ),
  ko: labels(
    '사진 스타일|스타일 강도|장면|기본 보정|자연스럽게|전문가|선명하게|영화처럼|프리미엄 HDR|일반|인물|풍경|음식|야경|보정 전|보정 후|전후 분할',
  ),
  zh: labels(
    '照片风格|风格强度|场景|基础调整|自然|专业|鲜艳|电影感|高级 HDR|常规|人像|风景|美食|夜景|之前|之后|前后对比分割',
  ),
  nb: labels(
    'Bildestil|Stilstyrke|Motiv|Grunnjusteringer|Naturlig|Profesjonell|Fargerik|Filmaktig|Premium HDR|Generelt|Portrett|Landskap|Mat|Natt|Før|Etter|Før/etter-deling',
  ),
};
