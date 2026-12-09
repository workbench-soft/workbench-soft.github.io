import { defineCopy } from './i18n/define.ts';

export const roomPolicyDenialCopy = defineCopy(
  'room-policy-denial',
  {
    denied: 'Your role in this room cannot do that.',
    round: 'That round has ended. The room now shows the current round.',
    deny: {
      run: 'Only the room owner can run the machine here.',
      reset: 'Only the room owner can reset the design here.',
      mission: 'Only the room owner can change the mission here.',
    },
  },
  {
    ru: {
      denied: 'Ваша роль в этой комнате этого не позволяет.',
      round: 'Этот раунд закончился. Комната показывает текущий раунд.',
      deny: {
        run: 'Запускать механизм здесь может только владелец комнаты.',
        reset: 'Сбрасывать чертёж здесь может только владелец комнаты.',
        mission: 'Менять миссию здесь может только владелец комнаты.',
      },
    },
    de: {
      denied: 'Deine Rolle in diesem Raum erlaubt das nicht.',
      round: 'Diese Runde ist vorbei. Der Raum zeigt jetzt die aktuelle Runde.',
      deny: {
        run: 'Nur der Raumbesitzer kann die Maschine hier starten.',
        reset: 'Nur der Raumbesitzer kann den Entwurf hier zurücksetzen.',
        mission: 'Nur der Raumbesitzer kann die Mission hier wechseln.',
      },
    },
    fr: {
      denied: 'Ton rôle dans cette salle ne le permet pas.',
      round: 'Cette manche est terminée. La salle affiche la manche en cours.',
      deny: {
        run: 'Seul le propriétaire de la salle peut lancer la machine ici.',
        reset: 'Seul le propriétaire de la salle peut réinitialiser le plan ici.',
        mission: 'Seul le propriétaire de la salle peut changer de mission ici.',
      },
    },
    es: {
      denied: 'Tu rol en esta sala no lo permite.',
      round: 'Esa ronda terminó. La sala muestra ahora la ronda actual.',
      deny: {
        run: 'Solo el propietario de la sala puede poner en marcha la máquina aquí.',
        reset: 'Solo el propietario de la sala puede reiniciar el diseño aquí.',
        mission: 'Solo el propietario de la sala puede cambiar de misión aquí.',
      },
    },
    zh: {
      denied: '你在此房间的角色不能执行此操作。',
      round: '该回合已结束。房间现在显示当前回合。',
      deny: {
        run: '只有房主可以在这里运行机器。',
        reset: '只有房主可以在这里重置设计。',
        mission: '只有房主可以在这里更换任务。',
      },
    },
    ja: {
      denied: 'このルームでのあなたの役割ではできません。',
      round: 'そのラウンドは終了しました。現在のラウンドを表示しています。',
      deny: {
        run: 'ここでは、ルームのオーナーだけが装置を動かせます。',
        reset: 'ここでは、ルームのオーナーだけが設計をリセットできます。',
        mission: 'ここでは、ルームのオーナーだけがミッションを変更できます。',
      },
    },
    ko: {
      denied: '이 방에서 내 역할로는 할 수 없습니다.',
      round: '그 라운드는 끝났습니다. 지금은 현재 라운드를 보여 줍니다.',
      deny: {
        run: '이 방에서는 방장만 기계를 실행할 수 있습니다.',
        reset: '이 방에서는 방장만 설계를 초기화할 수 있습니다.',
        mission: '이 방에서는 방장만 미션을 바꿀 수 있습니다.',
      },
    },
    nb: {
      denied: 'Rollen din i dette rommet kan ikke gjøre det.',
      round: 'Den runden er over. Rommet viser nå gjeldende runde.',
      deny: {
        run: 'Bare romeieren kan kjøre maskinen her.',
        reset: 'Bare romeieren kan tilbakestille tegningen her.',
        mission: 'Bare romeieren kan bytte oppdrag her.',
      },
    },
  },
);
