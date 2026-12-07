import type { Kind } from '../shared/machine.ts';
import type { PartSpec } from '../shared/machine-materials.ts';

const groups: [Kind[], string][] = [
  [['ball', 'marble', 'steel', 'rubber', 'bowling', 'cork', 'woodBall'], 'sphere orb rolling round load'],
  [['crate', 'hardwoodCube'], 'box cargo container stack load'],
  [['domino', 'dominoTall', 'dominoHeavy'], 'tile topple chain reaction'],
  [['beam', 'shortBeam', 'longBeam', 'rail', 'timber', 'grip', 'ice'], 'platform bridge track support'],
  [['extendedRail', 'thinGuide'], 'platform bridge track support clearance'],
  [['rubberBrake', 'feltBrake'], 'brake friction grip braking damp rebound stop'],
  [['ramp'], 'slope incline inclined plane slide'],
  [['bumper', 'post', 'trampoline', 'rubber'], 'bounce bouncy rebound'],
  [['grip'], 'grippy rough traction friction'],
  [['ice'], 'slick slippery low friction slide'],
  [['cushion'], 'impact buffer collision soften damp'],
  [['wall', 'peg', 'post'], 'obstacle barrier deflect redirect'],
  [['ropeAnchor'], 'tether tie cable anchor maximum length'],
  [['liftingBlock'], 'hoist pulley counterweight balance lift rope load'],
  [['manualSwitch'], 'toggle on off switch manual control'],
  [['manualButton'], 'push press button momentary pulse trigger'],
  [['sensor'], 'detector beam optical trigger latch'],
  [['contactSensor'], 'detector overlap touch momentary trigger'],
  [['pressureSwitch'], 'weight mass pressure plate touch trigger'],
  [['limitSwitch'], 'end stop touch collision limit trigger'],
  [['setResetLatch'], 'sr latch memory set reset hold'],
  [['tickRegister'], 'memory delay feedback previous sample'],
  [['clock'], 'oscillator periodic square wave clock pulse'],
  [['edgeDetector'], 'transition rising edge trigger'],
  [['pulseGenerator'], 'one shot pulse trigger duration'],
  [['toggleLatch'], 'flip flop memory toggle'],
  [['counterThree'], 'count three events rising edges'],
  [['debounce'], 'filter chatter stable signal'],
  [['andGate', 'orGate', 'xorGate', 'nandGate', 'norGate', 'notGate'], 'boolean logic gate'],
  [['notGate'], 'inverter invert opposite'],
];

export function featureTerms(kind: Kind, part: PartSpec): string {
  return [
    ...groups.filter(([kinds]) => kinds.includes(kind)).map(([, terms]) => terms),
    part.motor !== undefined && 'motor powered rotate spin axle drive',
    part.belt !== undefined && 'conveyor transport carry moving surface',
    part.field === 'magnet' && 'magnetic field force magnet',
    part.field === 'fan' && 'fan wind air airflow blower push',
    part.buoyancy && 'buoyancy float floating lift rise air resistance',
    part.pneumatic && 'pneumatic air pressure compressed hose tubing',
    part.pivot && 'hinge pivot lever fulcrum balance swing',
    part.slide && 'linear slide slider carriage travel translation axis',
    part.slide?.speed && 'powered linear actuator push lift',
    part.winch && 'winch hoist reel cable rope pull lift',
    part.spring && 'spring elastic coil suspension compression extension damping oscillation',
    part.rack && 'rack pinion toothed gear linear motion',
    part.weldMount && 'weld rigid mount bracket attach fixture',
    part.transmission === 'gear' && 'gear cog toothed transmission rotation',
    part.transmission === 'belt' && 'pulley sheave belt transmission rotation',
    part.drive !== undefined && 'motor powered drive torque',
    part.clutch && 'clutch engage release couple decouple coast',
    part.clutchTorque && 'friction slip torque limit overload',
    part.signal && 'electrical circuit signal wire input output',
    part.signal === 'actuator' && 'switched controlled triggered',
    part.signal === 'timer' && 'timer delay relay wait timing',
  ]
    .filter(Boolean)
    .join(' ');
}
