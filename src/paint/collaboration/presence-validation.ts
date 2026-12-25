import { toolNames } from '../../../public/paint/modules/tool-presentation.js';
import { maxPresencePoints, type PaintPresence, type PresencePoint, type PresenceSize } from './presence-types';

import { isRetouchKind } from '../engine/retouch-stroke.js';
import { presenceColorPattern, validatePresenceIdentity } from './presence-identity';
export { validatePresenceIdentity } from './presence-identity';
const strokeTools = new Set(['brush', 'pencil', 'eraser', 'clone', 'inpaint', 'rect', 'ellipse', 'line', 'arrow']);
const object = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const number = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

function point(value: unknown, size: PresenceSize): PresencePoint {
  if (
    !object(value) ||
    !number(value.x) ||
    !number(value.y) ||
    value.x < 0 ||
    value.y < 0 ||
    value.x > size.width ||
    value.y > size.height
  )
    throw new TypeError('Invalid presence position.');
  return Object.freeze({ x: value.x, y: value.y });
}

export function validatePaintPresence(value: unknown, size: PresenceSize): PaintPresence | null {
  try {
    if (
      !object(value) ||
      value.version !== 1 ||
      !Number.isSafeInteger(size.width) ||
      !Number.isSafeInteger(size.height) ||
      size.width < 1 ||
      size.height < 1 ||
      size.width * size.height > 8_000_000
    )
      return null;
    const user = validatePresenceIdentity(value.user);
    const tool = value.tool ?? null;
    if (tool !== null && (typeof tool !== 'string' || !Object.hasOwn(toolNames, tool))) return null;
    const cursor = value.cursor == null ? null : point(value.cursor, size);
    let selection = null;
    if (value.selection != null) {
      const top = point(value.selection, size);
      if (
        !object(value.selection) ||
        !number(value.selection.w) ||
        !number(value.selection.h) ||
        value.selection.w <= 0 ||
        value.selection.h <= 0 ||
        top.x + value.selection.w > size.width ||
        top.y + value.selection.h > size.height
      )
        return null;
      selection = Object.freeze({ ...top, w: value.selection.w, h: value.selection.h });
    }
    let stroke = null;
    if (value.stroke != null) {
      const next = value.stroke;
      if (
        !object(next) ||
        !Number.isSafeInteger(next.id) ||
        (next.id as number) < 0 ||
        typeof next.tool !== 'string' ||
        !(strokeTools.has(next.tool) || isRetouchKind(next.tool)) ||
        !number(next.width) ||
        next.width < 1 ||
        next.width > 200 ||
        typeof next.color !== 'string' ||
        !presenceColorPattern.test(next.color) ||
        !number(next.opacity) ||
        next.opacity < 0 ||
        next.opacity > 1 ||
        !Array.isArray(next.points) ||
        !next.points.length ||
        next.points.length > maxPresencePoints
      )
        return null;
      stroke = Object.freeze({
        id: next.id as number,
        tool: next.tool,
        width: next.width,
        color: next.color.toLowerCase(),
        opacity: next.opacity,
        points: Object.freeze(next.points.map((entry) => point(entry, size))),
      });
    }
    return Object.freeze({ version: 1, user, tool, cursor, selection, stroke });
  } catch {
    return null;
  }
}
