import type { Arch } from '../types';
import design from './fragments/es-design';
import features from './fragments/es-features';

const arch: Arch = {
  summary:
    'Farnear es una sola app web en React, envuelta en Kotlin para Android y en Capacitor para el iPhone. Un Worker en Rust en Cloudflare pasa los mensajes sellados de la sala, y la llamada va directa entre los dispositivos.',
  parts: [
    { name: 'React y Vite', role: 'las pantallas, la página de la sala y la portada prerenderizada en 9 idiomas.' },
    {
      name: 'WebRTC',
      role: 'el sonido, el vídeo y los canales de datos de la pizarra, directos entre hasta 4 dispositivos.',
    },
    {
      name: 'Worker en Rust y Durable Object',
      role: 'un objeto por sala pasa los mensajes sellados y reparte los datos del relé.',
    },
    { name: 'Relés TURN', role: 'llevan el medio cifrado cuando falla un camino directo entre 2 redes.' },
    {
      name: 'Módulos de la pizarra',
      role: 'TypeScript puro guarda los trazos, los trazos borrados y el envío de archivos fuera de React.',
    },
    { name: 'Whisper y MediaPipe', role: 'la voz a texto y el fondo del vídeo, los dos en el dispositivo.' },
    {
      name: 'Envoltorio en Kotlin',
      role: 'la app de Android alrededor de la web en vivo, con AdMob, Play Billing y el timbre.',
    },
    {
      name: 'Capacitor y Swift',
      role: 'la app de iPhone alrededor de la misma web, con StoreKit y la hoja para compartir.',
    },
  ],
  flow: [
    'Un enlace de sala lleva su clave, y la página se abre con ella.',
    'La página entra en la sala del Worker por un WebSocket.',
    'Los dispositivos cambian ofertas selladas y caminos de red por el Worker.',
    'WebRTC une los dispositivos directamente o a través de un relé.',
    'Vídeo, sonido, trazos y archivos fluyen entre los dispositivos.',
  ],
  links: [
    { to: 'Cloudflare', text: 'El Worker, el Durable Object y un relé TURN funcionan en el plan gratuito.' },
    { to: 'consdr', text: 'El envoltorio de Android pasa a Kotlin el código de AdMob y Play Billing de Consdr.' },
    {
      to: 'Google Play',
      text: 'Play Billing vende Quitar anuncios y Farnear Pro, y AdMob muestra los anuncios de Android.',
    },
    { to: 'app-updater', text: 'WBS Updater compara la versión instalada con la última versión de GitHub.' },
    { to: 'Hugging Face', text: 'El escriba descarga de ahí una vez los pesos de Whisper.' },
  ],
  design,
  features,
};

export default arch;
