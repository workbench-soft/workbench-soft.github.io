import type { PortReasonsText } from '../../../port-reasons-copy.ts';

export default {
  reconnect: 'Vuelve a conectarte antes de cambiar las conexiones.',
  viewer: 'Los espectadores pueden ver los puertos, pero no cambiar las conexiones.',
  reset: 'Reinicia la simulación antes de cambiar las conexiones.',
  control: 'Espera a que termine la orden de simulación antes de cambiar las conexiones.',
  localSaving: 'Espera a que el proyecto local termine de guardarse.',
  localRecover: 'Recupera o vuelve a abrir el proyecto local antes de cambiar las conexiones.',
  protocol:
    'El protocolo de edición de la sala no está disponible. Vuelve a conectarte antes de cambiar las conexiones.',
  storageError: 'El almacenamiento local de ediciones no está disponible. Recarga antes de cambiar las conexiones.',
  storageOpening: 'Abriendo el almacenamiento local de ediciones antes de cambiar las conexiones.',
  pending: 'Espera a la edición pendiente antes de cambiar las conexiones.',
  group: 'Selecciona una sola pieza para elegir sus puertos y conexiones.',
  channelMismatch: '{first} y {second} usan conectores distintos. Elige puertos compatibles.',
  sameDirection:
    'Estos puertos tienen el mismo sentido. Une una salida con una entrada, o un anclaje con una carga móvil.',
  automaticPair: 'Este par usa {pair}. Elige los puertos ofrecidos, o cambia las piezas o la separación.',
  hoistLoad: 'Un polipasto necesita una carga móvil. Elige una bola, una caja u otro cuerpo suelto.',
  moveLoad: 'Acerca la carga. {rule}',
  mountLoad: 'Un soporte rígido necesita una carga móvil. Elige un cuerpo suelto, no otro soporte ni una pieza fija.',
  anchorLoad: 'Un anclaje de cuerda necesita una carga móvil. Elige un cuerpo suelto, no otro anclaje.',
  driveSpacing: 'Ajusta la separación de la transmisión. {rule}',
  driveMatch:
    'Los puertos de transmisión deben coincidir. Une un engranaje con otro engranaje o una cremallera, o una polea con otra polea.',
  airPorts: 'Elige SALIDA AIRE y ENTRADA AIRE y luego acerca las piezas. {rule}',
  signalPorts:
    'Las piezas de señal necesitan una SALIDA de señal y una entrada normal, SET o RESET. Elige sus puertos de señal y una pieza compatible.',
  bothFixed: 'Las dos piezas son fijas. Un muelle necesita al menos un cuerpo móvil.',
  suspension: 'Este puerto de suspensión necesita una carga móvil. Elige un cuerpo suelto y su punto de muelle.',
  noPart: 'Elige una pieza y un puerto existentes antes de conectar.',
  samePart: 'Elige otra pieza o cancela esta conexión.',
  linkLimit: 'La escena llegó a su límite de conexiones. Quita una antes de añadir otra.',
  pairExists: 'Estas piezas ya están conectadas. Selecciona esa conexión abajo para verla o quitarla.',
  allowance: 'Se agotó el cupo de la misión para este conector. Quita una conexión de este tipo o elige otro diseño.',
  reserved: 'Una conexión existente ocupa este extremo. Revisa sus conexiones y libéralo antes de volver a intentarlo.',
  full: '{port} está lleno. Quita una de sus conexiones o elige otro puerto.',
  signalCycle: 'Esta ruta de señal crearía un ciclo combinacional. Rompe el bucle o usa un registro de ciclo.',
  driveCycle:
    'Esta transmisión cerraría un bucle bloqueado. Quita una conexión de transmisión antes de unir estas piezas.',
  airCycle: 'Esta manguera crearía un ciclo de presión. Rompe el retorno o elige otra entrada.',
  cableTaken:
    'Esa carga ya cuelga de una cuerda o un polipasto. Suelta su cable actual antes de enganchar un polipasto.',
} satisfies PortReasonsText;
