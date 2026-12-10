/** Blast impulse, in N s, that breaks each breakable material at its centre. */
export const BREAK_IMPULSE = { brick: 8, wood: 4 } as const;
export type Breakable = keyof typeof BREAK_IMPULSE;
