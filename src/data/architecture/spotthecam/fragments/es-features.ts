import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Camera map':
    'El build nocturno convierte los límites por horario de cada radar en ventanas para los próximos 35 días. El navegador elige la ventana del minuto actual.',
  'Search and filter':
    'La página construye un índice de barrios con el archivo de radares y lo busca en el navegador. No interviene ningún servidor.',
  'Camera types':
    'Cada radar lleva su tipo de la lista de origen. El navegador recuerda la elección, y la app de Android avisa solo de los tipos del mapa.',
  'Follow me':
    'La página gira el mapa según el rumbo del GPS mientras la persona se mueve. MapLibre gira los mosaicos de calles con su propio ángulo, y los nombres quedan derechos.',
  'Camera details':
    'La ventana lee el archivo de radares que llega con el sitio. Cada fuente de la lista de tipos lleva el enlace a su página oficial.',
  'Offline map':
    'Un service worker guarda la página, el archivo de radares y hasta 500 mosaicos en el dispositivo. Un manifiesto web deja que el navegador lo instale como app.',
  'Light and dark theme':
    'El tema se aplica antes de que la página se dibuje. Un estilo vectorial da calles claras al mapa oscuro desde el código.',
  Languages:
    'i18next tiene 9 catálogos para el mapa y las pantallas de la app. Las notificaciones de Android toman su texto de los archivos de cadenas de Android.',
  'Site pages and ads':
    'Next.js escribe en el build una página estática por estado, barrio y radar. AdSense llena el banner del sitio web.',
  'Speed badge':
    'Código en Kotlin une la posición GPS con las calles de OpenStreetMap y sus límites. Los informes de actividad de Android y el trazado de vías y pistas distinguen el coche del tren o el avión.',
  'Camera warnings':
    'Un servicio en Kotlin busca los radares por delante en el rumbo y habla unos 20 segundos antes. El trazado de las calles junto al radar dice en qué lado está.',
  'Camera alerts stay ready':
    'Los informes de actividad de Android y una valla de 300 m alrededor del último aparcamiento arrancan el servicio de conducción. Una pantalla transparente lo arranca de nuevo tras un reinicio o una actualización.',
  'Over the limit':
    'Los límites llegan de OpenStreetMap por Overpass y se quedan 60 días en el teléfono. Una comprobación en Kotlin habla tras 5 segundos por encima del límite.',
  'School zones':
    'Los límites por horario de OpenStreetMap dan las horas de la zona. Una lista de los trimestres escolares publicados de NSW dentro de la app da los días lectivos.',
  'Loud warnings':
    'Cada sonido suena como alarma por el altavoz integrado, y la app sube el volumen hasta que terminan las palabras. Los interruptores de Ajustes devuelven la salida al teléfono.',
  'Quiet over music':
    'Antes de cada aviso la app pregunta a Android o iOS si otra app reproduce sonido. Una regla común en Kotlin y Swift deja pasar todo, solo los radares reales o nada.',
  'Streets in the recorded voice':
    'El PC pronuncia cada calle de Australia y Nueva Zelanda con edge-tts y pone los clips en Cloudflare R2. El teléfono baja los clips de las calles cercanas y los guarda en caché.',
  "Author's voice":
    'Un modelo de voz abierto en un PC creó las palabras de aviso con la voz del propio autor. Los clips van dentro de la app, y Pro los desbloquea.',
  'Trip log':
    'Servicios en Kotlin graban cada viaje y cada paseo con la velocidad en cada radar. Los viajes se quedan 400 días en el almacenamiento privado de la app.',
  'Trip line by limit':
    'Cada punto grabado guarda la velocidad y el límite de la calle en OpenStreetMap. El mapa pinta cada tramo de la línea con esos dos datos.',
  'Trip stats':
    'La app calcula los datos en el teléfono con los puntos del viaje. Un tramo por debajo de 20 km/h durante 3 minutos o más cuenta como atasco.',
  'Share a trip':
    'La app envía una ruta aligerada a un Cloudflare Worker, que la guarda en KV con su propio id. Dejar de compartir la borra allí.',
  Distance:
    'Las cifras leen los totales que el servicio de conducción guarda en el teléfono. No interviene ningún servidor.',
  'Turn by turn routes':
    'Valhalla mide el tiempo entre cada par de paradas, y la app prueba cada orden. TomTom elige calles que evitan el tráfico, y una biblioteca de navegación de MapLibre sigue el coche.',
  'Route options':
    'Las casillas pasan a pie o sin peajes a los servicios de rutas. Los favoritos se quedan en el teléfono, y Hey Spot los reconoce por su nombre.',
  'Hey Spot':
    'sherpa-onnx oye las palabras de activación en el teléfono sin red. El servicio de voz de Android oye el resto, y Photon encuentra los lugares.',
  'Hey Spot, what street am I on?':
    'La app lee el nombre y el límite de la calle de OpenStreetMap bajo el coche. La voz sintética del teléfono los dice.',
  'Screen stays on':
    'La ventana de Android de la app pide al sistema que deje la pantalla encendida. La petición termina cuando la app pasa a segundo plano.',
  'Self-update':
    'El build de GitHub pregunta a GitHub Releases por un APK más nuevo y lo pasa al instalador de Android. El build de Google Play deja fuera el código de actualización.',
  'SpotTheCam Pro':
    'Una tabla en la página fija los límites gratis, y un contador en el teléfono guarda los usos sin servidor. El código Kotlin cuenta cada viaje que empieza solo, así que el límite vale con la app cerrada. Google Play Billing vende Pro.',
  'Same app on the iPhone':
    'Capacitor envuelve el mismo sitio para iOS. Versiones en Swift del código Kotlin de conducción y rutas hacen el trabajo nativo, y StoreKit 2 vende Pro.',
  'Recoverable map actions':
    'Los resultados de dirección están ligados al punto activo. Las operaciones de favoritos conservan sus datos para reintentar; las sugerencias tienen un estado de selección accesible.',
};

export default features;
