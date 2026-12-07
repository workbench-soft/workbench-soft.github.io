export const isCustomRevisionId = (id: unknown): id is string => typeof id === 'string' && /^[a-f0-9]{64}$/.test(id);
