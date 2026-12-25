import type { FaultCopy } from './fault-en';

export const es: FaultCopy = {
  connection: 'No se pudo conectar con el servicio. Exporta una copia del proyecto para conservar tu trabajo.',
  storage: 'El almacenamiento local de proyectos compartidos no está disponible. Exporta una copia antes de salir.',
  access: 'Tu permiso de edición cambió. Exporta una copia para conservar los cambios sin confirmar.',
  conflict:
    'El documento compartido cambió de un modo que el editor no puede aplicar. La edición está en pausa. Exporta una copia.',
  projection:
    'No se pudieron mostrar los cambios compartidos. La edición está en pausa. Exporta una copia antes de salir.',
  commit: 'No se pudo compartir una edición. La edición está en pausa. Exporta una copia antes de salir.',
  rejectedDraft:
    'El servidor rechazó un cambio tras otra edición. Tu borrador está guardado en el dispositivo. Sal y abre su copia en los proyectos compartidos guardados para exportarla o descartarla. Aquí ves la imagen actual del servidor.',
  rejectedCopy:
    'Esta copia de solo lectura contiene el cambio rechazado. Expórtala antes de descartarla. La imagen del servidor no cambia.',
  paused: 'La edición compartida está en pausa. Exporta tu trabajo o sal y vuelve a entrar.',
  wait: 'Espera a que se guarden los cambios compartidos.',
  viewOnly: 'Proyecto compartido de solo lectura.',
  unlockDelete: 'Desbloquea la capa antes de eliminarla.',
  unlockChange: 'Desbloquea la capa antes de cambiarla.',
  finishFirst: 'Termina la edición actual antes de cambiar las capas compartidas.',
  tooMany:
    'Este proyecto compartido guarda demasiadas capas eliminadas. Guarda un punto de control e inténtalo de nuevo.',
  rejectedFirst: 'Exporta o descarta primero el cambio rechazado en los proyectos compartidos guardados.',
  toolOff: 'Esta herramienta no está disponible en esta sala o con esta conexión.',
  notYet: 'Esta acción aún no está disponible en este proyecto compartido.',
  readOnly: 'Esta copia del proyecto compartido es de solo lectura.',
  lastLayer: 'No se puede eliminar la última capa compartida.',
  broken: 'El cambio compartido no se aplicó. Inténtalo de nuevo.',
  saveFirst: 'Guarda tu proyecto local antes de unirte. No se pudo guardar su copia de recuperación.',
  exportFailed: 'No se pudo exportar el proyecto compartido.',
};
