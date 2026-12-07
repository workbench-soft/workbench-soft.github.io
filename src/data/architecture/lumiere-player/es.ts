import type { Arch } from '../types';
import design from './fragments/es-design';
import features from './fragments/es-features';

const arch: Arch = {
  summary:
    'Una sola app en Kotlin para móviles Android y Google TV reproduce archivos del móvil, de un USB o de una carpeta SMB con libVLC. Las bibliotecas y las posiciones se quedan en el dispositivo en SQLite, y el APK de GitHub suma música en línea.',
  parts: [
    {
      name: 'Kotlin y Android Views',
      role: 'las pantallas para el mando y para el tacto, en una app para el móvil y la TV.',
    },
    { name: 'libVLC', role: 'reproduce el vídeo y la música, lee las etiquetas y recorre las carpetas SMB.' },
    { name: 'SQLite', role: 'las posiciones, las bibliotecas de música, libros y vídeos y el punto de cada libro.' },
    {
      name: 'Media3',
      role: 'la sesión de música con la notificación, la pantalla de bloqueo y los botones Bluetooth.',
    },
    { name: 'WorkManager', role: 'escanea las carpetas de música, libros y vídeos en segundo plano.' },
    { name: 'sherpa-onnx', role: 'el detector de palabra clave que oye Hey Lumi en el móvil.' },
    {
      name: 'Chaquopy y yt-dlp',
      role: 'el módulo en línea con los nombres de MusicBrainz y el sonido de YouTube, solo en el APK de GitHub.',
    },
    { name: 'Google Play Billing y AdMob', role: 'las compras Pro y Quitar anuncios, y el banner en el móvil.' },
  ],
  flow: [
    'La persona añade una carpeta del móvil, un USB o una carpeta SMB.',
    'Un escaneo en segundo plano guarda los nombres y las etiquetas en SQLite.',
    'La pantalla de inicio muestra los archivos, las canciones, los libros y los vídeos.',
    'Un toque, una tecla del mando o una orden de voz elige qué suena.',
    'libVLC lo reproduce, y la app guarda el punto sobre la marcha.',
  ],
  links: [
    {
      to: 'guitar-upscale',
      text: 'Buscar tabs abre Guitar Upscale en la canción que suena, con un enlace de Android.',
    },
    { to: 'spotthecam', text: 'Hey Lumi comparte el micrófono con Hey Spot, así las dos frases funcionan a la vez.' },
    {
      to: 'keeppad',
      text: 'Hey Lumi usa el mismo modelo de palabra clave que Hey Keep y comparte el micrófono con él.',
    },
    { to: 'GitHub', text: 'El APK y sus actualizaciones llegan de las versiones en GitHub.' },
    { to: 'Google Play', text: 'La versión de Play, sus actualizaciones y las compras Pro y Quitar anuncios.' },
  ],
  design,
  features,
};

export default arch;
