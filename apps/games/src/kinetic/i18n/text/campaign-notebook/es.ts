import type { CampaignNotebookText } from '../../../campaign-notebook-copy.ts';

export default {
  loading: 'Cargando el progreso de este dispositivo…',
  partial: 'Parte del progreso guardado no está disponible. Vuelve a abrir la campaña para reintentarlo.',
  stored: 'El progreso se guarda en este dispositivo. El servidor registra las victorias compartidas.',
  hintUnavailable: 'Pista de construcción no disponible.',
  hintInvalid: 'Respuesta de pista de construcción no válida.',
  hintNotSaved: 'Pista mostrada. No se pudo guardar el historial de pistas en este dispositivo.',
  hintFailed: 'No se pudo cargar la pista de construcción. Inténtalo de nuevo.',
  invalidIdentity: 'Identidad de misión no válida',
  invalidRecord: 'Registro del cuaderno de campaña no válido',
  mismatchedBest: 'El mejor resultado de la campaña no coincide',
  mismatchedVersions: 'Las versiones de la campaña no coinciden',
  invalidResult: 'Resultado de campaña no válido',
  invalidInventory: 'Inventario del resultado de campaña no válido',
  inventoryCount: 'El inventario del resultado de campaña no coincide con su número de piezas',
  invalidRun: 'Ejecución observada no válida',
  invalidHintStage: 'Etapa de pista no válida',
} satisfies CampaignNotebookText;
