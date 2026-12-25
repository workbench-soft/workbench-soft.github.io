import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Rooms by link':
    'El Worker asigna a cada código de sala su propio Durable Object. Un token aleatorio en el navegador representa al jugador, y la sala guarda solo su hash.',
  'Kids mode':
    'La voz del navegador lee cada palabra en alto. La lista infantil une 80 palabras con un dibujo en cada uno de los 9 idiomas.',
  'Guess the drawing':
    'El objeto de la sala elige la palabra y comprueba cada intento en el servidor. Las alarmas cierran cada turno, y los puntos siguen la rapidez del acierto.',
  'Drawing telephone':
    'La sala pasa cada frase y cada dibujo al siguiente jugador con un temporizador. Cada historia queda en el almacén de la sala para el álbum.',
  'Clue duel':
    'La sala reparte un tablero común de 12 palabras y 2 palabras secretas por equipo. El servidor cuenta aparte las palabras propias y las robadas.',
  'Drawing tools':
    'El pintor del lienzo convierte cada trazo en acciones sobre una rejilla fija. La sala las manda a los demás jugadores cada 80 ms, y deshacer quita la última acción.',
  Languages:
    'La app de la sala guarda sus textos en 9 archivos, y las listas de palabras vienen en 9 idiomas. Astro construye las páginas en inglés y en ruso.',
  Ads: 'AdSense pone el banner en las páginas del sitio. En las apps lo muestra el plugin de AdMob tras el formulario de consentimiento que pide la ley.',
  'Android and iOS apps':
    'Capacitor empaqueta las páginas construidas en apps nativas que las cargan desde archivos locales. Las apps abren sus sockets en el Worker de los juegos.',
  'Party look':
    'Un CSS común pone el brillo nocturno, los pasteles claros y un color por juego. El movimiento se detiene con el ajuste de reducir movimiento.',
  'Kinetic first-run choices':
    'El inicio abre la práctica, la campaña o un taller privado editable. Los enlaces directos omiten la selección y un error de creación conserva el diseño anterior. El menú se muestra tras cargar el idioma de la interfaz. Las campañas y los retos solicitan los datos de las misiones al abrirse.',
  'Kinetic sound mixer':
    'Cada una de las cinco campañas tiene su propia lista de reproducción a partir de 48 grabaciones. El menú y el taller libre conservan sus listas. Usa la nota musical o el control deslizante para silenciar o ajustar la música.',
  'Kinetic friction clutches':
    'El motor físico limita el par transmitido por cada correa en el eje del embrague; la sobrecarga permite el deslizamiento y el desacoplamiento elimina la unión.',
  'Kinetic mechanical parts':
    'Las formas de colisión de Planck definen las aberturas y las juntas limitan el recorrido de los topes.',
  'Kinetic saved part groups':
    'El plano guarda los grupos junto a las piezas y conexiones. Los cambios se registran en el historial de la sala compartida.',
  'Kinetic 2D and 3D worlds':
    'El menú crea un plano con el espacio elegido. Las insignias leen los datos de misión o el plano activo; la API de copia usa la versión de esquema correspondiente. Los controles de eje proyectan el rayo del puntero sobre un eje del mundo y reutilizan el movimiento validado y la función de deshacer. Un contador por pasos fijos controla los relés espaciales; la instantánea v3 restaura los pasos restantes. El biestable SET/RESET reutiliza el indicador de actividad guardado y la procedencia SET. El pulsador almacena los pasos restantes en el byte de interruptor de la pieza. La carga de contacto calculada por Rapier determina la fricción sobre la superficie orientada de la cinta. La instantánea del registro conserva la siguiente muestra junto a la salida actual. La instantánea v4 restaura la fase del reloj y la memoria de los circuitos. Las señales controlan la velocidad angular de los motores compatibles alrededor de su eje local. El filtro de contactos de Rapier sigue la cara marcada de la plataforma. Rapier calcula los rayos y actualiza los receptores para el siguiente paso del circuito. Los rotores controlados aplican su límite de par mediante la articulación giratoria. Las transmisiones espaciales comprueban que los ejes sean paralelos y coplanares y transfieren par con la relación que marcan los radios.',
  'Kinetic on a phone':
    'El editor calcula sus paneles según el espacio alrededor del tablero, así la tira, los objetivos y los controles nunca se tapan. Un segundo dedo o girar el móvil cancela un movimiento sin terminar y no lo añade al historial.',
};

export default features;
