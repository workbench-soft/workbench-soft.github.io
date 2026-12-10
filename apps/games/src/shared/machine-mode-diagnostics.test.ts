import { expect, it } from 'vitest';
import { startTurns } from './machine-mode-turns.ts';
import { roundLevel } from './machine-room-round-migrate.ts';

it('rejects an empty turn order with a stable code', () => {
  const settings = { turnSeconds: 30, runPolicy: 'host' } as const;
  expect(() => startTurns([], settings, 0, 'h0')).toThrow('turn-order-empty');
});

it('rejects an unknown round level with a stable code', async () => {
  await expect(roundLevel(0.5)).rejects.toThrow('round-level-unknown');
});
