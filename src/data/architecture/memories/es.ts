import type { Arch } from '../types';
import design from './fragments/es-design';
import advanced from './fragments/es-features-advanced';
import core from './fragments/es-features-core';

const arch: Arch = {
  summary:
    'Una app de Expo para Android, el iPhone y el navegador lee las fotos de un NAS de casa por WebDAV y lleva su propio índice SQLite. Unos contenedores opcionales en el NAS indexan las fotos, agrupan caras y sirven los enlaces de álbum.',
  parts: [
    {
      name: 'Expo y React Native',
      role: 'un solo código para la app de Android, la del iPhone y la versión de navegador.',
    },
    { name: 'expo-sqlite', role: 'el índice en el móvil, con la fecha, el lugar y el dispositivo de cada archivo.' },
    { name: 'WebDAV', role: 'el único enlace con el NAS para listas, cabeceras, subidas y traslados.' },
    {
      name: 'Crate folder-rules',
      role: 'las reglas en Rust de carpetas por año, lugar y día, compartidas con el organizador de escritorio.',
    },
    { name: 'places.db', role: 'un extracto de GeoNames y OpenStreetMap dentro de la app que nombra lugares sin red.' },
    {
      name: 'Contenedores Node del NAS',
      role: 'el indexador rápido, las páginas de álbum y la app de navegador en el NAS.',
    },
    {
      name: 'Motor de caras en Rust',
      role: 'ejecuta YuNet y SFace con tract en el NAS y agrupa las caras por persona.',
    },
    {
      name: 'Editor de fotos en Konva',
      role: 'un solo editor en un componente Expo DOM, compartido con Shuttrix y el escritorio.',
    },
  ],
  flow: [
    'Una tarea de fondo lista las carpetas del NAS cada pocas horas.',
    'Lee solo la cabecera de cada archivo nuevo para la fecha y el GPS.',
    'La base de lugares sin conexión nombra el sitio, y SQLite guarda la fila.',
    'La tarea planifica los recordatorios de los próximos 7 días.',
    'Las pantallas consultan el índice y traen las fotos completas del NAS.',
  ],
  links: [
    {
      to: 'media-organizer',
      text: 'El organizador de escritorio enlaza las mismas reglas de carpetas en Rust y muestra el mismo editor.',
    },
    { to: 'shuttrix', text: 'La cámara comparte el editor de fotos, la búsqueda de lugares y el mapa de puntos.' },
    { to: 'keeppad', text: 'Keeppad añade notas al diario de una persona en el NAS mediante un proveedor de Android.' },
    { to: 'memories-demo-webdav', text: 'La revisión de Google Play entra en este NAS de muestra.' },
    { to: 'Tailscale', text: 'Una segunda dirección llega al NAS fuera de casa. Funnel sirve los enlaces de álbum.' },
  ],
  design,
  features: { ...core, ...advanced },
};

export default arch;
