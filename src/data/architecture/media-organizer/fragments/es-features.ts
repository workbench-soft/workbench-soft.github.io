import type { Arch } from '../../types';

const features: Arch['features'] = {
  Scan: 'Un recorrido en Rust corre fuera del hilo de la interfaz y envía los archivos por lotes. La tabla los acumula, así una carpeta grande cuesta pocos redibujados por segundo.',
  'Capture dates':
    'Un grupo de procesos de ExifTool sigue abierto y lee cada lote en cuanto el escaneo lo encuentra. Corre con prioridad baja en la mitad de los núcleos.',
  'Places offline':
    'Un extracto de GeoNames y contornos de parques se cargan una vez en una rejilla de 1 grado. Una búsqueda lee solo las celdas cercanas y ningún punto GPS sale del PC.',
  'Plan first':
    'La crate compartida de reglas de carpetas da a cada archivo su carpeta y su nombre como ensayo. La tabla muestra cada plan antes de confirmar.',
  Moves:
    'Un solo módulo en Rust hace cada cambio de archivo, con un renombrado sin reemplazo o una copia verificada. Pausa y Cancelar detienen una copia larga a la mitad y borran la parte sin terminar. Si se pierde una carpeta, la pasada queda en pausa y Reanudar sigue con los archivos que quedan.',
  'History, undo and redo':
    'Cada pasada escribe un registro JSONL en la carpeta de datos de la app, una línea por archivo. Deshacer y Rehacer reproducen el registro con las mismas comprobaciones. Un deshacer detenido o interrumpido sigue con los archivos que quedan.',
  Settings:
    'El backend guarda el destino, los modos y la casa en un archivo JSON. El idioma elegido queda en el almacenamiento de la webview.',
  'File table':
    'React dibuja una fila por archivo a partir de los eventos del backend. Un doble clic en un lugar abre Leaflet sobre teselas de OpenStreetMap.',
  'Self-update':
    'tauri-plugin-updater lee el archivo de la última release al arrancar y al volver a la ventana. La descarga sigue a Actualizar y la instalación a Reiniciar ahora.',
  'One command install':
    'Un script de PowerShell lee la versión más nueva del archivo de release. Descarga el instalador y lo ejecuta en modo silencioso para el usuario actual.',
};

export default features;
