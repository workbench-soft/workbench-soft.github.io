import type { Arch } from '../types';
import design from './fragments/es-design';
import features from './fragments/es-features';

const arch: Arch = {
  summary:
    'Un sitio estático en Next.js sobre Cloudflare muestra el mapa de radares, y Capacitor envuelve los mismos archivos como apps de Android y iPhone. Código nativo en Kotlin y Swift lleva las funciones de conducción, y un pequeño Worker guarda los viajes compartidos.',
  parts: [
    {
      name: 'Build de datos de radares',
      role: 'un script de TypeScript en CI que cada noche une las listas de los estados y de Nueva Zelanda en un solo JSON.',
    },
    {
      name: 'OpenStreetMap',
      role: 'el punto de cada radar, los límites de las calles y los límites por horario de las zonas escolares.',
    },
    { name: 'Next.js', role: 'una exportación estática con el mapa, las páginas del sitio y una página por radar.' },
    {
      name: 'Leaflet y MapLibre',
      role: 'Leaflet dibuja los radares y los viajes, y MapLibre pinta debajo los mosaicos de OpenFreeMap.',
    },
    { name: 'Cloudflare Worker y KV', role: 'sirve el sitio y guarda los viajes que la gente comparte.' },
    {
      name: 'Capacitor y Kotlin',
      role: 'la capa de Android, con servicios nativos para velocidad, avisos, viajes, rutas y Hey Spot.',
    },
    { name: 'Photon, Valhalla y TomTom', role: 'la búsqueda de lugares, las rutas con giros y el tráfico del día.' },
    {
      name: 'Swift y StoreKit 2',
      role: 'la versión para iPhone del código de conducción y rutas, y las compras en la App Store.',
    },
  ],
  flow: [
    'Cada noche una tarea de CI descarga las listas de los estados y de Nueva Zelanda.',
    'OpenStreetMap añade el punto y el límite de la calle de cada radar.',
    'Next.js construye el sitio, y Cloudflare lo sirve con el archivo de radares.',
    'El navegador elige el límite del minuto actual y dibuja el mapa.',
    'En el teléfono un servicio nativo lee el mismo archivo y avisa de los radares.',
    'Los viajes se quedan en el teléfono hasta que la persona comparte uno.',
  ],
  links: [
    {
      to: 'keeppad',
      text: 'Hey Spot usa el mismo modelo de palabra de activación que keepPad. Una sola app tiene el micrófono para las dos frases.',
    },
    {
      to: 'lumiere-player',
      text: 'Hey Lumi comparte el micrófono con Hey Spot mediante la misma biblioteca de activación.',
    },
    {
      to: 'Google Maps',
      text: 'Iniciar abre Google Maps con las paradas en el mejor orden, y la app sigue avisando.',
    },
    {
      to: 'Google Play',
      text: 'Play Billing vende Quitar anuncios y SpotTheCam Pro. AdMob muestra el banner en la app.',
    },
    {
      to: 'GitHub Releases',
      text: 'Cada versión deja allí el APK, y el build de GitHub se actualiza solo desde allí.',
    },
  ],
  design,
  features,
};

export default arch;
