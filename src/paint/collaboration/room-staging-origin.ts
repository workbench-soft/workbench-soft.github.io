/// <reference types="astro/client" />

import { serviceOrigin } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-failure';

export const publishedRoomEditorOrigin = 'https://workbench-soft.com';
const productionHosts = new Set([
  new URL(publishedRoomEditorOrigin).hostname,
  new URL(serviceOrigin).hostname,
  'www.workbench-soft.com',
  'workbench-soft.github.io',
]);

function stagingOrigin(value: string) {
  try {
    const url = new URL(value);
    if (value === url.origin && url.protocol === 'https:' && !productionHosts.has(url.hostname.replace(/\.$/, '')))
      return value;
  } catch {
    // Invalid build configuration must not fall back to the production Worker.
  }
  throw new SharedRoomFailure('access');
}

export function configuredRoomStage() {
  const editor = import.meta.env?.PUBLIC_PAINT_STAGING_EDITOR_ORIGIN;
  const service = import.meta.env?.PUBLIC_PAINT_STAGING_SERVICE_ORIGIN;
  if (!editor && !service) return undefined;
  if (!editor || !service || editor === service || editor !== globalThis.location?.origin)
    throw new SharedRoomFailure('access');
  return { editor: stagingOrigin(editor), service: stagingOrigin(service) };
}

export function defaultRoomServiceOrigin() {
  return configuredRoomStage()?.service ?? serviceOrigin;
}
