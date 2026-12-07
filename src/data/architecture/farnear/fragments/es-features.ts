import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Install Farnear':
    'La página guarda el evento de instalación antes de cargar el idioma. Un clic abre su confirmación de un solo uso; el manifiesto abre la portada con los datos del navegador.',
  'Calls through a link':
    'El final del enlace lleva la clave de la sala, así que el Worker solo ve mensajes sellados. Luego WebRTC une hasta 4 dispositivos en malla.',
  'Recover a dropped call':
    'Tras un corte un lado manda una oferta de reinicio ICE, hasta 3 veces. Una cola por par evita que gane una respuesta vieja.',
  'Return to a call':
    'El navegador recuerda la llamada abierta 30 minutos, así que el enlace vuelve a entrar solo. Un Web Lock por sala deja que una pestaña más nueva tome la llamada.',
  'Relay for blocked networks':
    'El Worker da a cada navegador datos TURN de corta vida por su socket. ICE prueba antes los caminos directos y luego pasa a un relé.',
  'Share the call link':
    'El panel de invitación prepara un borrador para Gmail, WhatsApp o Telegram en el idioma de la app. Otras apps abre la hoja para compartir del sistema.',
  'Join with a room code':
    'El código es un hash de la clave de la sala. Un dispositivo de la sala responde con un saludo CPace en un vestíbulo de Nostr, así un relé que observa no lee el enlace.',
  'Saved rooms':
    'Un enlace de sala se guarda en el navegador con un nombre, y ningún servidor guarda la lista. La misma clave abre la misma sala cada vez.',
  Board:
    'Módulos puros guardan los trazos y los trazos borrados como 2 conjuntos, enviados por canales de datos WebRTC. Un canvas los dibuja fuera de React.',
  'Share an image or video':
    'El archivo va a trozos por su propio canal de datos a cada persona. Reproducir, pausar y saltar de quien comparte van por el canal de control.',
  'Music on the board':
    'Cada dispositivo lee la tasa de bits con music-metadata y calcula una FFT por columna del archivo decodificado. El archivo va por el canal de archivos de la pizarra como un vídeo, y el reproductor compartido usa la sincronización de vídeo.',
  Lessons:
    'El dispositivo del dueño envía el bloqueo, el tiempo restante y su zoom por el canal de control. La pizarra guarda las líneas de cada página, y las diapositivas esperan en IndexedDB.',
  'Lesson tasks':
    'La pregunta y las respuestas van por el canal de control. El cuaderno de cada alumno es una pizarra propia que solo recibe el profe, y una palabra o un sello arrastrado sale como copia más nueva.',
  'Contacts and ringing':
    'El timbre es un push web sellado para el otro dispositivo y enviado por el Worker. La app de Android lo recibe por los servicios de Google Play, sin Firebase.',
  'Ads and remove ads':
    'AdMob muestra el banner de Android y el anuncio tras una llamada. Play Billing vende la retirada, y la página de la sala no carga script de anuncios.',
  'Farnear Pro':
    'Play Billing vende Pro en la app de Android, y los navegadores tienen las herramientas gratis. Un dispositivo con Pro lo dice en su saludo sellado, y la sala abre la pizarra.',
  'Android app':
    'Un envoltorio WebView en Kotlin carga la web en vivo y le pasa la cámara y el micrófono. La CI firma cada APK y lo pone en una versión pública de GitHub.',
  'iPhone app':
    'Capacitor carga la web en vivo, y gemelos en Swift de las piezas de Kotlin añaden StoreKit, AdMob y la hoja para compartir. El código espera su primera compilación.',
  Languages:
    'i18next guarda los 9 catálogos, y una elección cambia cada pantalla al momento. La elección se queda en el dispositivo.',
  'App icon':
    'Un solo SVG es la fuente del favicon, los iconos web y los tamaños del lanzador de Android. Android recibe además un icono adaptable y uno temático.',
  'Call stage':
    'Un módulo de escena elige el mosaico grande y la tira según el fijado y la pantalla compartida. Cada dispositivo mide las voces por su cuenta para el anillo de quien habla.',
  'Share a screen':
    'Cada conexión guarda desde el inicio un hueco de vídeo libre, así que una pantalla compartida no pide una oferta nueva. La pizarra dibuja encima.',
  'Take a photo':
    'modern-screenshot capta la llamada visible como PNG, con el vídeo y la pizarra. La app de Android la guarda en Descargas, y la imagen no pasa por ningún servidor.',
  'Your name':
    'El nombre se queda en el navegador y llega a los demás en el saludo sellado. Un cambio se ve desde la siguiente llamada.',
  'Video background':
    'MediaPipe encuentra a la persona en el dispositivo, y un canvas la dibuja sobre un desenfoque o una imagen. Esa pista de canvas sustituye a la cámara antes de salir.',
  'Call transcript and summary':
    'Un dispositivo ejecuta Whisper en el navegador, en WebGPU cuando puede. Las líneas van a los demás por un canal de datos y quedan en IndexedDB. El resumidor integrado de Chrome escribe el resumen.',
  'Recover stalled media':
    'Una revisión lee cada 3 segundos los bytes y fotogramas que llegan de cada pista. Un atasco de 15 segundos lanza una reparación ICE y luego rehace ese par.',
  'Shared call titles':
    'El título va en la señalización sellada con un contador de versiones. Gana la versión más nueva en cada dispositivo, y el Worker no puede leerlo.',
  'Shared documents on the board':
    'PDF.js pinta una página PDF y un motor de PowerPoint pinta una diapositiva en el dispositivo. Pasar página y quitar archivos van por el canal de control.',
  'Board text':
    'Un texto es un trazo de la pizarra con palabras y un punto, así que se sincroniza, se borra y se deshace como la tinta. Su altura sigue la de la pizarra y conserva su lugar con cualquier zoom.',
  'Board stamps':
    'Un sello es una línea de la pizarra con un punto y un tipo, así que se sincroniza, se borra y se deshace como la tinta. Su tamaño es una parte de la altura de la pizarra.',
  'Board pages':
    'Una pizarra vacía usa el id de página blank, y cada mensaje de página lleva la página más alta, así quien llega tarde sabe cuántas hay. Los trazos guardan su página como en las diapositivas.',
  Colouring:
    'Los dibujos son trazados SVG cerrados, dibujados para Farnear. El dibujo de cada página y el color de cada zona van por el canal de control, gana el último.',
  'Noughts and crosses':
    'Cada jugada lleva su número, así una jugada fuera de turno o en una casilla ocupada se descarta en cada dispositivo. El estado del juego va a quien abre un canal.',
  'YouTube together':
    'La API YouTube IFrame Player solo se carga cuando alguien comparte un enlace, desde el host sin cookies. Reproducir, pausar y saltar salen como un estado, gana el último.',
  'Contacts and rooms':
    'Contactos y salas comparten una lista guardada en el navegador, cada uno con su tipo. Un nombre de contacto se queda en el dispositivo, y un título de sala se sincroniza.',
  'Search and share preview':
    'Un plugin de Vite prerenderiza la portada en cada uno de los 9 idiomas al compilar. Otro escribe el mapa del sitio, y cada página lleva sus etiquetas de vista previa.',
  'Messages in a call':
    'Una línea va sellada por la señalización de la sala, aparte del camino del vídeo. Cada dispositivo la guarda en IndexedDB y cambia las líneas que faltan en la siguiente llamada.',
  'Reactions and raised hands':
    'Cada reacción va como mensaje sellado por la señalización de la sala, 3 por segundo como máximo. Una mano levantada viaja en el estado del participante que la lista repite cada 5 segundos, así la ven quienes llegan tarde. Keyframes de CSS dibujan la subida y los destellos.',
  'Button hints':
    'Un módulo compartido muestra la burbuja tras pasar el ratón o una pulsación larga. La pulsación larga muestra el nombre y no pulsa el botón.',
  'Close Farnear and take back its permissions':
    'La página corta la llamada y el timbre, y pide al envoltorio de Android que suelte sus permisos y se cierre. Un navegador recibe los pasos para reiniciarlos a mano.',
  'Recovering an invitation':
    'La búsqueda del código conserva el estado de cancelación e ignora las respuestas tardías. Si falla el portapapeles o el envío, la invitación completa permanece como texto seleccionable.',
};

export default features;
