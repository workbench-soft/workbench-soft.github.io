import type { Arch } from '../../types';

const core: Arch['features'] = {
  'Daily reminder':
    'expo-notifications guarda recordatorios sueltos para los próximos 7 días, planificados desde el índice por la tarea de fondo. Un viaje al extranjero ese día elige el año.',
  Memories:
    'Una consulta a una tabla de fotos por día encuentra cada año con fotos en esta fecha. Unos disparadores mantienen esa tabla, así no se leen las filas de archivos.',
  Trips:
    'La app recorta las rachas de días en el extranjero a partir de los recuentos por día. El enlace del viaje abre las fotos del primer al último día. Añade una residencia anterior y sus fechas en Ajustes, Hogar. Memories usa esa residencia para detectar los viajes de ese periodo. La aplicación busca en la base de lugares sin conexión y usa la residencia de la fecha de cada foto. Los teléfonos de una misma galería comparten la configuración mediante WebDAV.',
  Photos:
    'FlashList dibuja las teselas en pantalla y una pantalla más allá. Cada tesela muestra la pequeña miniatura EXIF guardada en el móvil.',
  'Filter by place':
    'La búsqueda de lugares lee países y sitios de los recuentos por día. Lo elegido se vuelve una condición más en cada consulta de la galería.',
  'Camera and drone shots':
    'El modelo EXIF o el nombre del archivo decide durante la sincronización entre móvil, cámara o dron. El índice lo guarda por archivo.',
  'Tile size':
    'Un gestor del pellizco fija de 1 a 6 teselas por fila. Un solo valor guardado controla cada cuadrícula.',
  'Send many photos at once':
    'La app copia lo elegido en su caché, 3 a la vez. Un pequeño módulo nativo lo pasa de una vez al menú de compartir del sistema.',
  'Share an album by link':
    'La app escribe un archivo de álbum en el NAS por WebDAV. Un servidor Node del NAS lo muestra por Tailscale Funnel, con vistas previas hechas por sharp.',
  'Memories in the browser':
    'Un servidor Node del NAS sirve la versión web y pasa WebDAV en la misma dirección. Tailscale Serve lo mantiene dentro del tailnet.',
  Organize:
    'Cada tarjeta lanza una tarea: ordenar la cámara, subir o liberar espacio. Las reglas de carpetas en Rust planean carpeta y nombre antes de mover cada archivo. En Android, una cola de escritura compartida evita que la ordenación y la transferencia cambien los mismos archivos a la vez. Cada tarjeta muestra el avance del paso o un indicador indeterminado y conserva el resultado. Detener corta al instante las lecturas abiertas, y un cambio ya enviado al NAS termina en segundo plano. Si el NAS deja de responder, la tarea queda en pausa en su archivo.',
  'Synced photos stay for a chosen time':
    'El índice anota cuándo terminó cada subida. Pasado el tiempo elegido, una tarea de fondo vuelve a comprobar la copia del NAS y solo entonces borra el archivo del móvil.',
  'Import from Google Photos':
    'La API Picker de Google Fotos muestra solo lo que la persona elige. La app lo descarga en la carpeta de la cámara y la subida lo recoge.',
  'Sort picked photos on the NAS':
    'Las reglas de carpetas en Rust planean una carpeta y un nombre nuevos por archivo. Un MOVE de WebDAV lo deja allí y el índice del móvil lo sigue al momento. En la revisión, la ruta anterior aparece en rojo y la nueva en verde. Mientras se ordena, el encabezado de Organizar muestra las carpetas de origen. Al ordenar un mes, las carpetas 2025/5 y 2025/05, por ejemplo, se unifican en 2025/05. Al ordenar exportaciones antiguas de viajes, las ciudades y colecciones se guardan en una carpeta de viaje común. Las copias numeradas de un álbum se combinan.',
  Viewer:
    'expo-image muestra la foto completa sobre la miniatura en caché. expo-video transmite los vídeos del NAS con peticiones de rango.',
  'Connect to the NAS':
    'Una búsqueda mDNS lista los equipos del Wi-Fi, y una sonda encuentra el puerto WebDAV. El acceso queda en el almacén seguro del móvil.',
  'Photos away from home':
    'Una sonda a la dirección de casa corre al arrancar y en cada cambio de red. Sin respuesta la app pasa a la dirección de Tailscale.',
  'Sync progress':
    'El aviso lee el estado de la sincronización en vivo en el móvil. La parte del NAS sale de un archivo de estado que el indexador escribe cada minuto.',
  'Mobile data':
    'Una sola comprobación protege cada tarea del NAS con datos móviles. La respuesta guardada la deja correr o la hace esperar al Wi-Fi.',
  'Index from the NAS':
    'Un contenedor Node del NAS lee las cabeceras de su propio disco y escribe un archivo de índice junto a las fotos. El móvil lo descarga y añade las filas que le faltan.',
  'Move the index to a new phone':
    'SQLite copia la parte del NAS del índice en un archivo para el menú de compartir. El móvil nuevo adjunta ese archivo y copia sus filas.',
  Language:
    'i18next guarda los 9 catálogos, y expo-localization lee el idioma del móvil. Una elección en Ajustes manda y vuelve a planificar los recordatorios.',
  Theme:
    'Una paleta guarda un juego de colores claros y otro oscuro. Las pantallas la leen con un hook que sigue al móvil o a la elección guardada.',
  'Ads and remove ads':
    'Google Mobile Ads muestra los banners de AdMob y el anuncio a pantalla completa tras el consentimiento. expo-iap vende Quitar anuncios por Google Play.',
};

export default core;
