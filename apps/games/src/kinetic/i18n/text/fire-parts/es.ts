import type en from './en.ts';

export default {
  candle: 'Vela',
  match: 'Cerilla',
  fuse: 'Mecha',
  flint: 'Pedernal',
  dynamite: 'Dinamita',
  powderKeg: 'Barril de pólvora',
  nitro: 'Frasco de nitro',
  rocket: 'Cohete de juguete',
  detonator: 'Detonador de émbolo',
  brickPanel: 'Panel de ladrillo',
  plankWall: 'Pared de tablones',
  candleDetail: 'Arde durante toda la partida. Una pieza de fuego que toca la llama 0,2 s se prende.',
  matchDetail: 'Se enciende al golpear algo duro y se apaga a los 4 segundos.',
  fuseDetail: 'La llama recorre la mecha en 2,7 segundos y enciende lo que toca su extremo.',
  flintDetail: 'Un golpe fuerte saca una chispa que enciende las piezas de fuego a {radius} px.',
  dynamiteDetail:
    'Explota 1 segundo después de encenderse, o al instante con una señal HIGH. La explosión empuja las piezas a {radius} px y rompe el ladrillo y la madera cercanos.',
  powderKegDetail: 'Explota medio segundo después de encenderse, con una onda de {radius} px.',
  nitroDetail: 'Explota con un golpe fuerte o cuando la toca el fuego. Manéjalo con cuidado.',
  rocketDetail: 'Una vez encendido, empuja hacia su punta durante 1,5 segundos.',
  detonatorDetail: 'Envía HIGH mientras {mass} kg o más presionan el émbolo. Conéctalo a la dinamita.',
  brickPanelDetail: 'Una explosión fuerte cercana le abre un agujero. Los demás golpes no la tumban.',
  plankWallDetail: 'Una explosión a su alcance la astilla. El fuego solo la deja entera.',
} satisfies typeof en;
