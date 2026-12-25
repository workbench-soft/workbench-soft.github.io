import { defineCopy } from './i18n/define.ts';

const en = {
  remove: 'Delete this room',
  warn: 'This deletes the machine, its history, snapshots and invitations for everyone. The link stops working and nothing can be restored. Results already saved on a player’s device stay. A player who has not opened the room since a win loses that result.',
  confirm: 'Delete for everyone',
  cancel: 'Keep the room',
  failed: 'The room was not deleted. Please try again.',
};

export const roomDeleteCopy = defineCopy('kinetic.room-delete', en, {
  ru: {
    remove: 'Удалить эту комнату',
    warn: 'Машина, её история, снимки и приглашения удалятся у всех. Ссылка перестанет работать, вернуть ничего нельзя. Результаты, уже сохранённые на устройстве игрока, останутся. Игрок, который не открывал комнату после победы, потеряет этот результат.',
    confirm: 'Удалить для всех',
    cancel: 'Оставить комнату',
    failed: 'Комната не удалена. Попробуйте ещё раз.',
  },
  de: {
    remove: 'Diesen Raum löschen',
    warn: 'Das löscht die Maschine, ihren Verlauf, Schnappschüsse und Einladungen für alle. Der Link funktioniert nicht mehr und nichts lässt sich wiederherstellen. Ergebnisse auf dem Gerät eines Spielers bleiben. Wer den Raum seit einem Sieg nicht geöffnet hat, verliert dieses Ergebnis.',
    confirm: 'Für alle löschen',
    cancel: 'Raum behalten',
    failed: 'Der Raum wurde nicht gelöscht. Bitte versuche es noch einmal.',
  },
  fr: {
    remove: 'Supprimer cette salle',
    warn: 'La machine, son historique, ses instantanés et ses invitations seront supprimés pour tous. Le lien ne marchera plus et rien ne pourra être restauré. Les résultats déjà enregistrés sur l’appareil d’un joueur restent. Un joueur qui n’a pas ouvert la salle depuis une victoire perd ce résultat.',
    confirm: 'Supprimer pour tous',
    cancel: 'Garder la salle',
    failed: 'La salle n’a pas été supprimée. Réessayez.',
  },
  es: {
    remove: 'Eliminar esta sala',
    warn: 'Se eliminan la máquina, su historial, sus instantáneas y sus invitaciones para todos. El enlace deja de funcionar y no se puede recuperar nada. Los resultados ya guardados en el dispositivo de un jugador se conservan. Quien no haya abierto la sala desde una victoria pierde ese resultado.',
    confirm: 'Eliminar para todos',
    cancel: 'Conservar la sala',
    failed: 'La sala no se eliminó. Inténtalo de nuevo.',
  },
  zh: {
    remove: '删除此房间',
    warn: '机器及其历史、快照和邀请将对所有人删除。链接会失效，且无法恢复。已保存在玩家设备上的成绩会保留。获胜后未再打开房间的玩家会失去该成绩。',
    confirm: '为所有人删除',
    cancel: '保留房间',
    failed: '房间未删除，请重试。',
  },
  ja: {
    remove: 'このルームを削除',
    warn: 'マシン、履歴、スナップショット、招待が全員分削除されます。リンクは使えなくなり、元に戻せません。プレイヤーの端末に保存済みの結果は残ります。クリア後にルームを開いていないプレイヤーは、その結果を失います。',
    confirm: '全員分を削除',
    cancel: 'ルームを残す',
    failed: 'ルームを削除できませんでした。もう一度お試しください。',
  },
  ko: {
    remove: '이 방 삭제',
    warn: '기계와 기록, 스냅샷, 초대가 모두에게서 삭제됩니다. 링크는 더 이상 작동하지 않으며 복구할 수 없습니다. 플레이어 기기에 이미 저장된 결과는 남습니다. 승리 후 방을 열지 않은 플레이어는 그 결과를 잃습니다.',
    confirm: '모두에게서 삭제',
    cancel: '방 유지',
    failed: '방이 삭제되지 않았어요. 다시 시도해 주세요.',
  },
  nb: {
    remove: 'Slett dette rommet',
    warn: 'Dette sletter maskinen, historikken, øyeblikksbildene og invitasjonene for alle. Lenken slutter å virke, og ingenting kan gjenopprettes. Resultater som er lagret på en spillers enhet, beholdes. En spiller som ikke har åpnet rommet siden en seier, mister det resultatet.',
    confirm: 'Slett for alle',
    cancel: 'Behold rommet',
    failed: 'Rommet ble ikke slettet. Prøv igjen.',
  },
});
