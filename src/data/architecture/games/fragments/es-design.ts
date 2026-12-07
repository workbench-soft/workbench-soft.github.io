import type { Arch } from '../../types';

const design: Arch['design'] = {
  scale: [
    'Una sala admite hasta 12 jugadores, y el duelo de pistas necesita al menos 4.',
    'Workers Free da 100 000 peticiones al día, unas 40 horas de dibujo al día.',
    'Un mensaje se limita a 256 KB, y un dibujo a 3000 acciones.',
  ],
  data: [
    'Cada sala es un Durable Object con su propio almacenamiento SQLite y 3 tipos de clave: meta, canvas y chain:N.',
    'meta guarda los jugadores, las puntuaciones, los ajustes, la fase, el chat y el estado del juego tras cada cambio. canvas se guarda como mucho cada 2 segundos.',
    'Un dibujo es una lista de acciones sobre una cuadrícula de 800 por 600. El navegador guarda un token y ajustes bajo claves que empiezan por wg-.',
  ],
  interfaces: [
    'Un WebSocket por jugador en /games/ws/CODE. El Worker enlaza el código con el objeto de la sala mediante idFromName.',
    'El primer mensaje, hello, lleva la versión del protocolo, el token, el nombre y el color. Después vienen state, chat y draw.',
    'Las apps de Android e iOS abren los mismos sockets en el Worker de los juegos. Una comprobación de Origin deja pasar el sitio y las apps.',
  ],
  reliability: [
    'La API de hibernación deja que una sala inactiva salga de la memoria, y un mensaje de socket o una alarma la despierta desde el almacenamiento.',
    'Las alarmas llevan cada plazo y limpian una sala 30 minutos después de quedar vacía.',
    'Un número PROTOCOL deja que el Worker responda a una app antigua en su formato. Un jugador desconectado conserva su plaza hasta que la sala llega a 24 plazas.',
  ],
  security: [
    'Sin cuenta. El navegador guarda un token aleatorio, y la sala guarda su hash como id del jugador.',
    'El objeto de la sala elige la palabra y comprueba cada intento, así que la respuesta se queda en el servidor.',
    'Se rechazan los sockets de otros sitios. Los nombres se limitan a 20 caracteres, las líneas de chat a 100.',
  ],
  performance: [
    'El dibujo viaja en listas pequeñas de acciones cada 80 ms, no en píxeles.',
    'Con hibernación, 20 mensajes de WebSocket cuentan como 1 petición.',
    'Las páginas estáticas no cuestan nada, porque run_worker_first solo manda por el código del Worker los enlaces de sala y los sockets.',
  ],
  operations: [
    'Un Worker se despliega con wrangler: la carpeta estática dist/ y el objeto de sala. El workflow Games despliega en cada push a main.',
    'mise run check ejecuta oxlint, la comprobación de tipos y Vitest sobre las reglas de cada juego.',
    'La observabilidad del Worker está activa. La app de Android sale por la prueba cerrada de Google Play.',
  ],
  tradeoffs: [
    'Durable Objects con hibernación en lugar de Supabase Realtime, PartyKit o un VPS, sin servidor y con plan gratuito. El código de la sala está escrito para Cloudflare.',
    'Páginas estáticas de Astro con una isla de Preact en lugar de una aplicación de una página con Preact, para que los buscadores reciban HTML completo.',
    'Acciones de dibujo sobre una cuadrícula fija en lugar de píxeles, para que los mensajes sean pequeños y deshacer sea un paso.',
    'Capacitor en lugar de una Trusted Web Activity o React Native, para que las mismas páginas corran en las apps con un banner nativo de AdMob.',
  ],
};

export default design;
