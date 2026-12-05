export const V2_PATTERNS = [
  {
    id: 'delayed-start',
    title: 'Wait, then transmit',
    objective: 'Start the transmission after the specified continuous delay.',
  },
  {
    id: 'registered-order',
    title: 'Sample before driving',
    objective: 'Sample a clock pulse, then delay it before transmitting torque.',
  },
  { id: 'pulse-count', title: 'The third pulse', objective: 'Count three rising edges before the receiver may turn.' },
  {
    id: 'two-permissions',
    title: 'Two physical permissions',
    objective: 'Two physical triggers must both permit the transmission.',
  },
  {
    id: 'exclusive-permission',
    title: 'Exactly one permission',
    objective: 'Drive only with both inputs connected and exactly one high.',
  },
  {
    id: 'inhibited-permission',
    title: 'Not both permissions',
    objective: 'Drive with both inputs connected while at least one remains low.',
  },
  {
    id: 'quiet-permission',
    title: 'Two quiet inputs',
    objective: 'Drive only while both connected inputs remain low.',
  },
  {
    id: 'remember-pulse',
    title: 'Remember a short pulse',
    objective: 'Keep the receiver powered after the original clock pulse ends.',
  },
  {
    id: 'automatic-stop',
    title: 'Start, then stop',
    objective: 'Run the wheel before the physical trigger, then stop it automatically.',
  },
  {
    id: 'resisting-load',
    title: 'Work against resistance',
    objective: 'Transmit directed power against an opposing motor for a sustained interval.',
  },
  {
    id: 'shared-ratios',
    title: 'One source, two speeds',
    objective: 'Power both receivers through one shared motor, with different speed ratios.',
  },
  {
    id: 'physical-delivery',
    title: 'Signal into motion',
    objective: 'Use a causal signal route and physical actuator to deliver the payload.',
  },
] as const;
export type V2PatternId = (typeof V2_PATTERNS)[number]['id'];
