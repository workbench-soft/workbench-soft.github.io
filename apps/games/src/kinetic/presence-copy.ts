import { defineCopy, fill } from './i18n/define.ts';

// {n} is the seat number the room sends; {name} is the translated player label.
const catalogue = defineCopy(
  'presence',
  { player: 'Player {n}', editing: '{name} is editing this part. You can still change it.' },
  {
    ru: { player: 'Игрок {n}', editing: '{name} редактирует эту деталь. Вы тоже можете её менять.' },
    de: { player: 'Spieler {n}', editing: '{name} bearbeitet dieses Bauteil. Du kannst es trotzdem ändern.' },
    fr: { player: 'Joueur {n}', editing: '{name} modifie cette pièce. Tu peux quand même la changer.' },
    es: { player: 'Jugador {n}', editing: '{name} está editando esta pieza. Aún puedes cambiarla.' },
    zh: { player: '玩家 {n}', editing: '{name} 正在编辑这个零件。你仍然可以修改它。' },
    ja: { player: 'プレイヤー {n}', editing: '{name} がこの部品を編集中です。あなたも変更できます。' },
    ko: { player: '플레이어 {n}', editing: '{name} 님이 이 부품을 편집 중입니다. 계속 변경할 수 있습니다.' },
    nb: { player: 'Spiller {n}', editing: '{name} redigerer denne delen. Du kan fortsatt endre den.' },
  },
);

export function presenceCopy(locale?: string) {
  const copy = catalogue(locale);
  return {
    lang: copy.lang,
    player: (seat: number) => fill(copy.player, { n: seat }),
    editing: (name: string) => fill(copy.editing, { name }),
  };
}
