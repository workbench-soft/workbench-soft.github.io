import type { TutorialCopy } from '../../../tutorial-copy.ts';

const steps: TutorialCopy['steps'] = {
  inventory: {
    title: 'Encuentra tu primera pieza',
    body: 'En Parts, elige «Plataforma». Su tarjeta muestra tamaño, uso y existencias.',
    tip: 'Teclado: ve a «Plataforma» con Tab y pulsa Intro. Las existencias del modo libre no son un límite de misión.',
  },
  platform: {
    title: 'Coloca una plataforma',
    body: 'Haz clic o toca el taller para colocar tu «Plataforma».',
    tip: 'Teclado: enfoca «Colocar el tipo elegido en el centro» y pulsa Intro.',
  },
  ball: {
    title: 'Añade una bola',
    body: 'Elige «Bola de latón» y colócala encima de la plataforma.',
    tip: 'Teclado: colócala en el centro. En la siguiente tarea, mueve la plataforma debajo.',
  },
  move: {
    title: 'Mueve la plataforma',
    body: 'Elige «Plataforma» en «Elegir una pieza colocada». Muévela debajo de la bola.',
    tip: 'Teclado: pulsa ocho veces «Bajar», o suma 80 a «Y (px)» y elige «Aplicar posición».',
  },
  rotate: {
    title: 'Dale una pendiente',
    body: 'Deja «Plataforma» seleccionada y elige «Girar a la derecha» para una pendiente de 15°.',
    tip: '«Girar a la izquierda» también sirve. El campo «Rotación (grados)» admite un ángulo exacto.',
  },
  run: {
    title: 'Pon en marcha tu máquina',
    body: 'Elige «Iniciar máquina» y mira cómo se mueve la bola.',
    tip: 'La simulación usa tu diseño guardado. Las posiciones en movimiento no lo sustituyen.',
  },
  pause: {
    title: 'Pausa y observa',
    body: 'Elige «Pausar simulación» para congelar la simulación.',
    tip: 'Si la pausa no está disponible, elige antes «Iniciar máquina». «Reanudar» continúa la misma simulación.',
  },
  reset: {
    title: 'Vuelve a tu diseño',
    body: 'Elige «Restablecer simulación» para volver a editar.',
    tip: 'Si no la pusiste en marcha, elige «Iniciar máquina» y luego «Restablecer simulación». Tu diseño queda intacto.',
  },
  connect: {
    title: 'Conecta el motor de arranque',
    body: 'Tras «Restablecer simulación», elige «Interruptor manual» en «Elegir una pieza colocada» y luego «Conectar pieza elegida».',
    tip: 'Después elige «Rueda motorizada con interruptor» y «Conectar con la primera pieza». El cable lleva la señal del interruptor.',
  },
  debug: {
    title: 'Encuentra la señal que falta',
    body: 'Elige «Interruptor manual». Pon «Estado inicial del interruptor» en ENCENDIDO, elige «Aplicar ajuste» y luego «Iniciar máquina».',
    tip: 'El motor necesita un cable y una señal ENCENDIDO. La tarea se confirma cuando la señal le llega.',
  },
  invite: {
    title: 'Prepara una invitación',
    body: 'Abre «Gestionar invitaciones» y elige «Crear invitación» en «Invitaciones y acceso».',
    tip: 'Crear el enlace no lo envía. Elige «Editor» o «Lector»; copiar y compartir depende de ti.',
  },
};
export default steps;
