export type LogicGate = 'and' | 'or' | 'not' | 'xor' | 'nand' | 'nor';

export function isLogicGate(signal: string | undefined): signal is LogicGate {
  return signal !== undefined && ['and', 'or', 'not', 'xor', 'nand', 'nor'].includes(signal);
}
