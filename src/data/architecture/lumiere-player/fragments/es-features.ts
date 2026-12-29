import playback from './playback.json';
import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Direct folder browsing and playback':
    'Las carpetas USB se abren con el sistema de archivos de Android, y libVLC recorre las carpetas SMB. La lista de NAS se queda en el dispositivo, fuera de la copia de Android. La actualización del árbol guarda una copia independiente de los identificadores de las carpetas abiertas y el foco en las preferencias (Android) o el almacenamiento local (webOS y escritorio). Solo restaura esas ramas e ignora las solicitudes automáticas obsoletas. Si el destino no aparece en el árbol en caché, se actualiza la lista una vez. La pantalla Música de iPhone crea una fila temporal a partir de la cola activa sin modificar la biblioteca. La próxima versión limita los identificadores de carpetas desplegadas a la ruta seleccionada, por lo que una lista que llega tarde no vuelve a abrir una rama cerrada.',
  'Compact lists':
    'Solo existen las filas cercanas a la pantalla, en Android con ListView y en la página con una lista virtual. El cambio da a esas filas su nueva altura en su sitio, así que ninguna imagen se carga de nuevo. La fila con el foco, o la primera visible, conserva su lugar. En Android la vista compacta deja 4 dp por encima y por debajo de cada nombre. En el ordenador la lista virtual reserva 64 px por archivo y 76 px para el buscador.',
  Queue:
    'El botón de inicio pulsa el de la barra de música, así que la cola se abre de una sola forma. La lista dibuja solo las filas cercanas a la pantalla, probada con 100.000 canciones. Al cerrarla, el foco vuelve al botón pulsado.',
  'Play next and Add to queue':
    'Cada canción añadida lleva una marca y su propia identidad, así que la misma canción puede estar dos veces en la cola. La siguiente va al final del grupo marcado, tras la actual. El modo aleatorio mueve solo las canciones sin marca. El elemento del reproductor no cambia, así que la reproducción no se reinicia.',
  'List item context menus':
    'Android y la página compartida de webOS/escritorio crean las acciones a partir de la identidad de la fila seleccionada, no del elemento que se está reproduciendo. La reproducción, las propiedades y las acciones compatibles de copiar, cola y favoritos permanecen vinculadas a esa fila. Solo la versión de escritorio usa el servicio nativo para mostrar el archivo seleccionado en el Explorador o Finder.',
  Resume: 'El reproductor busca la posición guardada para el archivo elegido.',
  ...playback.es,
  'Subtitles and audio':
    'libVLC lista las pistas integradas y los archivos de subtítulos de la carpeta. Los subtítulos de texto se leen como UTF-8, si no como Windows-1251.',
  Controls:
    'El reproductor maneja en libVLC los saltos y la velocidad; un módulo de cola guarda el orden, el aleatorio y la repetición. El reproductor de audiolibros ofrece saltos etiquetados de ±5/10/30 s, botones separados de capítulo anterior/siguiente y acciones de libro anterior/siguiente. Cambiar de capítulo o libro pide confirmación; los saltos de tiempo son inmediatos. Android limita los saltos al capítulo actual y mantiene el progreso del libro completo en solo lectura; el reproductor compartido de webOS/escritorio usa la misma navegación. Android guarda el aleatorio, la repetición y la velocidad de audio en SharedPreferences; las colas de audiolibros desactivan temporalmente el aleatorio y la repetición sin sobrescribir los modos de música guardados. iOS guarda el aleatorio, la repetición y la velocidad de los libros en UserDefaults; webOS y escritorio guardan los modos, la velocidad y el volumen local en localStorage. El volumen local del reproductor es independiente del volumen del sistema.',
  Updates:
    'Al abrir, el APK lee la última versión en GitHub y baja un APK más nuevo. El instalador de Android pide luego la confirmación.',
  Ads: 'AdMob muestra el banner en el móvil tras el formulario de consentimiento de Google. Una sola comprobación lo oculta tras una compra Pro o Quitar anuncios, y la TV no muestra anuncios.',
  Languages:
    'Los recursos de texto de Android guardan los 9 idiomas. La API de idioma de AppCompat aplica la elección de los ajustes o el idioma del dispositivo.',
  'Touch on a phone':
    'Una capa de gestos sobre el vídeo convierte toques y arrastres en saltos, búsqueda, brillo y volumen. El mando de la TV pasa por encima de esa capa.',
  'Panel buttons':
    'La elección se guarda en las preferencias del reproductor en el dispositivo. El reproductor arma su fila de botones con ella, y libVLC escala la imagen. Android filtra la selección guardada de botones; la página compartida de webOS y escritorio filtra los controles montados en la barra. El menú se ancla a su botón y se cierra sin activar los controles situados debajo. Con los controles de la película ocultos, pulsa OK en el mando o Intro para pausar o reanudar. El botón Atrás aparece en los controles al pausar. Úsalo o pulsa Atrás en el mando para volver a la lista.',
  'Sponsor skip':
    'El reproductor lee los capítulos de SponsorBlock del archivo, o consulta la API de SponsorBlock con un hash del ID del vídeo. libVLC salta luego cada segmento.',
  'Phone speaker':
    'Una pista de audio muda que prefiere el altavoz del móvil arrastra el sonido de libVLC. Una comprobación cada segundo devuelve un Bluetooth mudo al altavoz.',
  Look: 'Android Views sencillas hechas en código comparten un juego de colores, letras y la píldora de foco. En el logotipo de Lumière, el símbolo de reproducción separa la luz blanca en los colores del icono.',
  'Music library':
    'Una tarea de WorkManager recorre cada carpeta y lee las etiquetas con libVLC. Las canciones van a SQLite en el dispositivo, fuera de la copia de Android.',
  'Music player':
    'Una sesión de Media3 reproduce las canciones con libVLC sin vídeo. Dibuja la notificación y la pantalla de bloqueo, y la barra la sigue en cada pantalla. Android combina el foco de audio y los metadatos de grabación, sin acceder al audio ni a la identidad de las aplicaciones. El reconocimiento en el formato mono de 16 kHz del detector compartido de palabras de activación depende del foco de audio.',
  'MusicBrainz and YouTube':
    'MusicBrainz nombra las canciones, los artistas y los álbumes. yt-dlp corre en Python con Chaquopy y toma el sonido de YouTube, en el APK de GitHub.',
  Audiobooks:
    'El escaneo agrupa archivos de audio en libros mediante metadatos OPF, etiquetas y nombres de carpeta. BookScreen en Android y el reproductor compartido de webOS/escritorio muestran portada, lista de capítulos y progreso total. Se usan marcas integradas si existen; si no, cada archivo de audio es un capítulo. La línea de tiempo solo busca dentro del capítulo actual; el progreso del libro completo es de solo lectura. Las acciones de capítulo y libro anterior/siguiente requieren confirmación y se reanudan las posiciones guardadas. En Android y Google TV, las marcas de capítulo detectadas con retraso actualizan la lista sin reiniciar la reproducción. En Android, Google TV, webOS y escritorio, seleccionar la única fila del capítulo actual no rebobina el libro. En Android, Google TV, LG webOS y ordenadores, Audiolibros se abre por autor. Todos los libros incluye los títulos de autor desconocido.',
  'Video library':
    'El escaneo guarda solo la ruta de cada vídeo en SQLite. Un analizador lee la serie, la temporada y el episodio de los nombres, y Wikidata suma sus otros nombres. El teléfono lee y escribe los datos de películas del televisor LG en un archivo junto a las películas en el NAS, por SMB con smbj.',
  'Find tabs':
    'La barra del reproductor envía a Guitar Upscale un enlace de Android con el artista y el título. El botón aparece solo cuando Android encuentra esa app.',
  'Google Play build':
    'Un segundo tipo de build quita la autoactualización, el acceso completo a los archivos y el módulo en línea. Google Play la actualiza.',
  'Voice commands':
    'sherpa-onnx oye Hey Lumi en el móvil, y el reconocimiento de voz de Android toma la orden. Una búsqueda halla la canción, el libro o el vídeo, y la voz sintética responde.',
  'Online music':
    'El módulo en línea ejecuta yt-dlp en Python con Chaquopy. MusicBrainz nombra las canciones y YouTube da el sonido, en el APK de GitHub en un móvil de 64 bits.',
  'Lumiere Pro':
    'Google Play Billing vende un solo producto Pro, y la app consulta Google Play en cada inicio. Una sola comprobación abre las funciones de voz y oculta el banner.',
  'LG Magic Remote voice controls':
    'El reproductor lee el dictado del campo de búsqueda y cancela las solicitudes pendientes al cambiar de pista.',
  'Desktop voice controls':
    'Con tu permiso, el navegador transcribe la voz. Solo el marco principal puede acceder al micrófono.',
  'LG webOS app':
    'Una página web en TypeScript reproduce con el reproductor de la tele. Un servicio Node en el mismo paquete webOS lista las memorias USB y el NAS por WebDAV, y envía los archivos a la página.',
  'Optional library setup and NAS finder':
    'NasFind llama al puerto 445 en toda la red /24 del televisor y pide cada nombre por NetBIOS. Tras el acceso, libVLC lista las carpetas compartidas, y las carpetas de la biblioteca guardan el tipo de cada carpeta en SharedPreferences.',
  'Windows and Mac app':
    'Electron ejecuta la página webOS y su servicio Node sin cambios. La página carga desde su propio origen lumiere://, y el servicio lista la carpeta personal y los discos en lugar de las memorias USB.',
  'Windows notification area':
    'La aplicación de escritorio para Windows mantiene la reproducción cuando se cierra su ventana. El icono del área de notificación alterna la reproducción y su menú abre la ventana o cierra la aplicación.',
  'iPhone app':
    'El cliente para iOS 17 o posterior es nativo, con SwiftUI y AVFoundation. Usa marcadores de seguridad para las carpetas, guarda las posiciones de reproducción local, admite audio en la pantalla bloqueada e incluye comandos de voz traducidos y Hey Lumi opcional.',
  'Continue Watching':
    'El historial se forma con las posiciones de reproducción guardadas. Android Views y la página que comparten webOS y escritorio usan el acordeón del sistema de diseño. Se abre primero el grupo más reciente. El filtro por tipo muestra una lista plana.',
  'Film look':
    'Una capa de grano dibujada sobre el vídeo no le cuesta nada al decodificador, así que el HDR y la decodificación por hardware se mantienen. En Android 12 o más nuevo el reproductor pasa la frecuencia de la película a Surface.setFrameRate.',
  'Caught songs':
    'Un receptor en el APK de GitHub comprueba que SongCatcher envió la captura y la guarda en liked-songs.db. Una canción de las carpetas apunta a su archivo, y otra guarda su dirección de YouTube.',
  'Titles of films, series and books':
    'La búsqueda de películas pide a Wikidata el título ruso e inglés y el año. Una función por app arma la línea: Titles.label en Android, titleLine en webOS.',
  'Library scan':
    'Cada carpeta de la biblioteca es una tarea con una fase. Una función calcula con las tareas la parte hecha y el tiempo que queda: ScanProgress.kt en Android y scan-progress.ts en webOS, con las mismas pruebas. Las carpetas se agrupan por dispositivo, y 3 grupos corren a la vez. Lumiere lee la carpeta seleccionada y sus subcarpetas. Si no puede leer una de ellas, conserva el índice anterior.',
  'Play all and Shuffle all on a folder':
    'FolderPlay.kt en Android y folder-play.ts en webOS recorren la carpeta y cada subcarpeta en profundidad, en el orden del árbol. Las canciones van a la cola de música y los vídeos a la cola de vídeo, con el modo aleatorio puesto antes.',
  'Breadcrumbs and one level up or down':
    'CrumbTrail.kt en Android y crumbs.ts en webOS eligen las migas que se muestran: cada una hasta 4, si no la primera, puntos suspensivos y las dos últimas. Cada pantalla guarda la fila que recibe el foco al subir un nivel.',
  'Lumiere as the default player':
    'OpenActivity en Android recibe cada archivo de vídeo y de música y pasa el permiso de lectura al reproductor. En el escritorio el instalador registra los tipos, y la página toma el archivo una vez desde /luna/opened y lo reproduce desde su carpeta. En Android, Lumiere se desplaza hasta la canción en el álbum o en la lista del artista. Si la canción no está en la biblioteca, muestra su carpeta en Dispositivos. Desde el Explorador o Finder, siempre abre la carpeta en Dispositivos.',
  'Four home destinations and a content filter':
    'El destino y el filtro de tipo de medio son estados independientes. El recorrido de carpetas conserva los archivos coincidentes y sus carpetas superiores; el filtro también limita Reproducir todo y Aleatorio. Los selectores de destino y tipo de contenido son controles independientes con borde y 8 unidades de separación; el foco se distingue de la selección. Películas, series, dibujos animados, música y audiolibros se ordenan de forma ascendente por el nombre mostrado. Cada biblioteca guarda su propio orden.',
  'Filter this list':
    'Android lee el texto de cada fila en el adaptador de la lista, y la página común de webOS y escritorio lo lee en la propia fila. Ambos conservan las filas cuyo texto contiene cada palabra escrita, sin distinguir mayúsculas. La comprobación avanza en lotes cortos, así que una lista larga sigue respondiendo. Al elegir un resultado se ejecuta la acción de la fila original. La búsqueda en todas las bibliotecas es independiente y lee el índice local.',
  'Headset seeking':
    'Siguiente y Anterior por Bluetooth o desde el sistema cambian de canción una vez por pulsación en música y desplazan la reproducción en audiolibros y películas. Avance rápido y Rebobinar siempre desplazan la reproducción. La política compartida convierte las órdenes recibidas en pasos cortos o acelerados, detiene la repetición al soltar y guarda el paso fijo en los ajustes. Elige Auto, 5, 10 o 30 segundos directamente en «Más acciones».',
};

export default features;
