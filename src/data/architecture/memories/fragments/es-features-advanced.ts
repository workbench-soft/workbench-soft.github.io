import type { Arch } from '../../types';

const advanced: Arch['features'] = {
  'Memories Pro':
    'expo-iap vende el producto por Google Play y la App Store. Un solo módulo comprueba la compra antes de abrir cada función bloqueada. Un contador en el teléfono guarda las 5 búsquedas gratis del mes natural, y la lista de personas marca como gratis las 3 personas con más fotos.',
  'Desktop sorter':
    'Una app de Tauri con backend en Rust ordena una carpeta en el ordenador. Enlaza la misma crate de reglas de carpetas que el móvil.',
  Archive:
    'La lista de meses lee los recuentos de fotos por día, que mantienen los disparadores. Un toque pide los archivos del mes por hora de captura.',
  'Trip list and places map':
    'La lista de viajes une los viajes al extranjero con las escapadas por el país sacadas de los recuentos por día. Leaflet en una WebView dibuja el mapa con recuentos por celda pequeña. Los viajes al extranjero aparecen en tarjetas separadas por país, incluso cuando coinciden las fechas.',
  People:
    'Un motor en Rust en el NAS agrupa las caras con YuNet y SFace. El móvil descarga el resultado y devuelve al NAS los nombres y las fusiones. El NAS analiza fotogramas de vídeo y publica una puntuación de similitud con el grupo facial. La aplicación guarda varias correcciones en una sola escritura WebDAV. Ajusta el límite de confianza, mantén pulsado para seleccionar un rango y utiliza la barra de desplazamiento para recorrer listas largas. Los marcos dejan algo de espacio alrededor de cada cara. Las miniaturas muestran los nombres guardados en letra pequeña. Un mismo ajuste los muestra u oculta en ambas vistas. Toca un marco y confirma para quitar una asignación incorrecta.',
  'Journal about a person':
    'Cada persona tiene un archivo JSON en el NAS, escrito con If-Match para que dos apps puedan añadir notas. Los archivos elegidos se suben a su lado, las fotos del día salen de los grupos de caras y un Cloudflare Worker reescribe las notas del Google Doc y le devuelve los cambios de la app.',
  'Search by what a photo shows':
    'El motor de caras del NAS pasa cada foto por CLIP y guarda sus mejores etiquetas de 362. El móvil las descarga y las cruza con las caras y los lugares.',
  'Event folders in any file browser':
    'Un contenedor Node en el NAS lee cada noche las etiquetas de los nombres de carpeta y crea enlaces simbólicos a ellas. Samba sigue los enlaces, así que un cliente SMB ve carpetas normales.',
  'Indexing progress page':
    'El motor de caras y el indexador escriben archivos de estado en el NAS. Un servidor Node los convierte en una página en vivo con eventos del servidor.',
  'Albums about a person':
    'El archivo del álbum guarda a la persona, su fecha de nacimiento y las notas. El servidor de álbumes del NAS ordena las fotos por año de edad.',
  'Turn a photo':
    'El motor de caras prueba cada foto girada 90, 180 y 270 grados. El móvil fija la orientación EXIF y cambia el archivo en el NAS tras una comprobación.',
  'Edit a photo':
    'Konva ejecuta el editor dentro de un componente Expo DOM. Guardar copia escribe un JPEG en el móvil y en el NAS, y Guardar reemplaza el archivo tras comparar los bytes.',
  'Draw a new picture':
    'El mismo editor de Konva se abre en una hoja en blanco. Guardar deja el dibujo en el móvil y en el NAS según las reglas de subida.',
  'Photos on the phone':
    'Un módulo local de Expo en Kotlin lee la carpeta de la cámara con un permiso de una sola vez. Sus archivos entran en el mismo índice que los del NAS.',
  Settings:
    'Los valores pequeños viven en el almacén clave valor de expo-sqlite y se cargan al arrancar. La contraseña del NAS vive en el almacén seguro.',
  'Duplicates on the NAS':
    'El índice agrupa los archivos del NAS por hora de captura y tamaño. El indexador opcional del NAS comprueba el contenido con SHA-256. Si el indexador no está disponible, la app compara los bytes por WebDAV.',
  Updates:
    'Un paquete de actualización compartido lee la última release de GitHub y abre el instalador de Android. La versión de Google Play lo cambia por módulos vacíos.',
  'Light, blur and fonts':
    'Los filtros de Konva aplican los deslizadores de color y luego un desenfoque alrededor de una elipse o una franja. Cada texto guarda su familia de fuente.',
  'On the iPhone':
    'Unos archivos para iOS cambian los módulos de Android por versiones para la fototeca, URLSession y la App Store. Las reglas de carpetas corren como XCFramework de Rust mediante Swift.',
  'Keep selected phone copies during cleanup':
    'La selección de rutas verificadas se mantiene separada de la vista previa del NAS. Solo las rutas confirmadas pasan a la comprobación final y a las protecciones de eliminación existentes.',
  'Recover public album media':
    'El navegador sigue la solicitud multimedia activa y restaura el foco al cerrar. Ignora respuestas obsoletas; reintentar y descargar son acciones explícitas.',
};

export default advanced;
