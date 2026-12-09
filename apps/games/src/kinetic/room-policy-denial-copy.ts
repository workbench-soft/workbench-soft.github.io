import { libraryEntryCopy } from './library-entry-copy.ts';

// [deny run, deny reset, deny mission, deny other, ended round]
const messages = {
  en: [
    'Only the room owner can run the machine here.',
    'Only the room owner can reset the design here.',
    'Only the room owner can change the mission here.',
    'Your role in this room cannot do that.',
    'That round has ended. The room now shows the current round.',
  ],
  ru: [
    'Запускать механизм здесь может только владелец комнаты.',
    'Сбрасывать чертёж здесь может только владелец комнаты.',
    'Менять миссию здесь может только владелец комнаты.',
    'Ваша роль в этой комнате этого не позволяет.',
    'Этот раунд закончился. Комната показывает текущий раунд.',
  ],
  de: [
    'Nur der Raumbesitzer kann die Maschine hier starten.',
    'Nur der Raumbesitzer kann den Entwurf hier zurücksetzen.',
    'Nur der Raumbesitzer kann die Mission hier wechseln.',
    'Deine Rolle in diesem Raum erlaubt das nicht.',
    'Diese Runde ist vorbei. Der Raum zeigt jetzt die aktuelle Runde.',
  ],
  fr: [
    'Seul le propriétaire de la salle peut lancer la machine ici.',
    'Seul le propriétaire de la salle peut réinitialiser le plan ici.',
    'Seul le propriétaire de la salle peut changer de mission ici.',
    'Ton rôle dans cette salle ne le permet pas.',
    'Cette manche est terminée. La salle affiche la manche en cours.',
  ],
  es: [
    'Solo el propietario de la sala puede poner en marcha la máquina aquí.',
    'Solo el propietario de la sala puede reiniciar el diseño aquí.',
    'Solo el propietario de la sala puede cambiar de misión aquí.',
    'Tu rol en esta sala no lo permite.',
    'Esa ronda terminó. La sala muestra ahora la ronda actual.',
  ],
  zh: [
    '只有房主可以在这里运行机器。',
    '只有房主可以在这里重置设计。',
    '只有房主可以在这里更换任务。',
    '你在此房间的角色不能执行此操作。',
    '该回合已结束。房间现在显示当前回合。',
  ],
  ja: [
    'ここでは、ルームのオーナーだけが装置を動かせます。',
    'ここでは、ルームのオーナーだけが設計をリセットできます。',
    'ここでは、ルームのオーナーだけがミッションを変更できます。',
    'このルームでのあなたの役割ではできません。',
    'そのラウンドは終了しました。現在のラウンドを表示しています。',
  ],
  ko: [
    '이 방에서는 방장만 기계를 실행할 수 있습니다.',
    '이 방에서는 방장만 설계를 초기화할 수 있습니다.',
    '이 방에서는 방장만 미션을 바꿀 수 있습니다.',
    '이 방에서 내 역할로는 할 수 없습니다.',
    '그 라운드는 끝났습니다. 지금은 현재 라운드를 보여 줍니다.',
  ],
  nb: [
    'Bare romeieren kan kjøre maskinen her.',
    'Bare romeieren kan tilbakestille tegningen her.',
    'Bare romeieren kan bytte oppdrag her.',
    'Rollen din i dette rommet kan ikke gjøre det.',
    'Den runden er over. Rommet viser nå gjeldende runde.',
  ],
} as const;

export function roomPolicyDenialCopy(locale?: string) {
  const { lang } = libraryEntryCopy(locale);
  const [run, reset, mission, denied, round] = messages[lang];
  return { lang, deny: { run, reset, mission }, denied, round };
}
