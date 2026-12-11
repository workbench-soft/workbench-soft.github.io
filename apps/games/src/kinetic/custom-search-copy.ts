import { defineCopy } from './i18n/define.ts';

// Results of the nearby search a player runs on a custom mission.
export const customSearchCopy = defineCopy(
  'custom.search',
  {
    trivial: 'Invalid challenge: the starting scene already wins.',
    none: 'No solution in this limited nearby search. Other solutions may exist.',
    found:
      'Nearby solution found at ({x}, {y}) in {ticks} ticks. Edit your support part to try it; your construction is unchanged.',
  },
  {
    ru: {
      trivial: 'Задание сломано: стартовая сцена уже побеждает.',
      none: 'В этом небольшом поиске рядом решения нет. Другие решения могут существовать.',
      found:
        'Решение рядом: ({x}, {y}) за {ticks} тиков. Передвиньте опорную деталь, чтобы проверить; ваша конструкция не изменилась.',
    },
    de: {
      trivial: 'Diese Aufgabe ist kaputt: Die Startszene gewinnt schon.',
      none: 'Keine Lösung in dieser kleinen Suche in der Nähe. Andere Lösungen kann es geben.',
      found:
        'Lösung in der Nähe bei ({x}, {y}) in {ticks} Ticks. Verschieb dein Stützteil, um sie zu testen; deine Konstruktion ist unverändert.',
    },
    fr: {
      trivial: 'Ce défi est cassé : la scène de départ gagne déjà.',
      none: 'Aucune solution dans cette petite recherche à proximité. D’autres solutions peuvent exister.',
      found:
        'Solution proche en ({x}, {y}) en {ticks} ticks. Déplacez votre pièce de support pour l’essayer ; votre construction est inchangée.',
    },
    es: {
      trivial: 'Este reto está roto: la escena inicial ya gana.',
      none: 'No hay solución en esta pequeña búsqueda cercana. Puede haber otras soluciones.',
      found:
        'Solución cercana en ({x}, {y}) en {ticks} ticks. Mueve tu pieza de apoyo para probarla; tu construcción no ha cambiado.',
    },
    zh: {
      trivial: '这个挑战有问题：起始场景已经获胜。',
      none: '这次小范围附近搜索没有找到解法。可能还有其他解法。',
      found: '附近的解法位于 ({x}, {y})，用时 {ticks} 刻。移动你的支撑零件来试试；你的装置没有改动。',
    },
    ja: {
      trivial: 'この挑戦は壊れています。開始時点ですでにクリアしています。',
      none: 'この小さな近くの検索では解答が見つかりませんでした。ほかの解答があるかもしれません。',
      found: '近くの解答：({x}, {y})、{ticks} ティック。支えの部品を動かして試してください。装置はそのままです。',
    },
    ko: {
      trivial: '이 도전은 고장 났어요. 시작 장면에서 이미 이겨요.',
      none: '이 작은 주변 검색에서는 해답이 없어요. 다른 해답이 있을 수 있어요.',
      found: '주변 해답: ({x}, {y}), {ticks}틱. 받침 부품을 옮겨서 시험해 보세요. 장치는 그대로예요.',
    },
    nb: {
      trivial: 'Denne utfordringen er ødelagt: startscenen vinner allerede.',
      none: 'Ingen løsning i dette lille søket i nærheten. Det kan finnes andre løsninger.',
      found:
        'Løsning i nærheten ved ({x}, {y}) på {ticks} tikk. Flytt støttedelen for å prøve den; konstruksjonen din er uendret.',
    },
  },
);
