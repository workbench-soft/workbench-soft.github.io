import type { Arch } from '../../types';

const design: Arch['design'] = {
  scale: [
    'Un APK para teléfonos Android y Google TV, una persona por instalación. Las bibliotecas se indexan en el dispositivo.',
    'El escaneo de vídeo lee solo los nombres, sin leer etiquetas, así que un recurso grande se indexa sin abrir cada archivo.',
    'Se entregan dos ABI, armeabi-v7a y arm64-v8a, para mantener pequeño el APK con libVLC.',
  ],
  data: [
    'SQLite en el dispositivo: positions.db, library.db, books.db, book-places.db y videos.db.',
    'positions.db indexa una fila por la URI sin el acceso al NAS, y un archivo USB también por nombre y tamaño.',
    'La copia de seguridad de Android guarda posiciones y lugares de libros, y deja fuera nas.xml y las bases con acceso al NAS.',
  ],
  interfaces: [
    'libVLC lee fuentes file://, content:// y smb://. Un MediaSessionService de Media3 da la notificación, la pantalla de bloqueo y los botones Bluetooth.',
    'La voz usa el SpeechRecognizer del dispositivo, y sherpa-onnx detecta la frase Hey Lumi. Guitar Upscale se abre con un enlace Android VIEW.',
    'El módulo en línea llama a MusicBrainz y Wikidata, y a YouTube con yt-dlp, solo en el APK de GitHub.',
  ],
  reliability: [
    'El reproductor guarda la posición cada 5 segundos, al pausar, al parar y al salir, así que un fallo cuesta segundos.',
    'ScanWorker corre en WorkManager con una carpeta nueva, al iniciar y a diario con Wi-Fi, y las consultas van despacio en un solo hilo.',
    'Un Bluetooth que no reproduce nada devuelve el sonido al altavoz.',
  ],
  security: [
    'Sin cuenta y sin servidor propio. Los nombres y las etiquetas se quedan en el dispositivo.',
    'La lista de NAS con sus contraseñas está en nas.xml, que la copia de Android deja fuera.',
    'SponsorBlock recibe solo un prefijo del hash del id de YouTube. El micrófono de activación corre como servicio en primer plano.',
  ],
  performance: [
    'libVLC reproduce cada archivo directamente, y un reproductor Media3 lo envuelve para el audio, así que un motor sirve vídeo y música.',
    'LoudnessGate da al modelo de palabra clave solo tramas fuertes y el medio segundo anterior, y una sala tranquila lo salta.',
    'Las carátulas se decodifican a su tamaño con caché, y el índice de palabras lista cada palabra una vez con sus libros.',
  ],
  operations: [
    'Un push a main lanza Checks y Release a la vez. Release firma el APK y lo publica cuando Checks pasan.',
    'Cada runner de compilación guarda su estado de Gradle, así que Gradle recompila solo lo cambiado. La lista de versiones conserva las 3 últimas.',
    'El APK se actualiza desde GitHub Releases al abrir. El bundle de Play deja fuera el actualizador y el módulo en línea.',
  ],
  tradeoffs: [
    'Kotlin nativo con Views simples en lugar de Expo, porque el reproductor es una vista libVLC que manejan las teclas del mando y el foco.',
    'libVLC sin modificar en lugar de Media3 ExoPlayer, por las pistas MKV, la navegación SMB y los subtítulos Windows-1251, a costa de un aviso LGPL y un APK grande.',
    'SMB con libVLC en lugar de una biblioteca aparte, sin dependencia extra, pero un listado de NAS no da el tamaño del archivo.',
    'Una sola compra Pro en lugar de una suscripción por app, así que una comprobación, Entitled.pro(), controla cada pantalla.',
  ],
};

export default design;
