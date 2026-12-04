import assert from 'node:assert/strict';
import { isAvatar } from '../src/shared/avatars.ts';
import { isColor } from '../src/shared/canvas.ts';
import { isLang, MAX_CHAT, MAX_NAME, MAX_PHRASE, PROTOCOL, type ClientMsg } from '../src/shared/protocol.ts';
import { actions, drawing, fields, integer, settings, text } from './message-shapes.ts';

export function clientMessage(value: unknown): ClientMsg {
  assert.ok(value && typeof value === 'object' && !Array.isArray(value));
  const message = value as Record<string, unknown>;
  switch (message.t) {
    case 'hello':
      fields(message, ['t', 'v', 'token', 'name', 'color', 'lang'], ['avatar']);
      assert.equal(message.v, PROTOCOL);
      assert.ok(typeof message.token === 'string' && /^[a-f0-9]{32}$/.test(message.token));
      text(message.name, MAX_NAME);
      assert.ok(isColor(message.color));
      assert.ok(isLang(message.lang));
      if (message.avatar !== undefined) assert.ok(isAvatar(message.avatar));
      break;
    case 'profile':
      fields(message, ['t', 'name'], ['avatar']);
      text(message.name, MAX_NAME);
      if (message.avatar !== undefined) assert.ok(isAvatar(message.avatar));
      break;
    case 'settings':
      fields(message, ['t', 'settings']);
      settings(message.settings);
      break;
    case 'chat':
      fields(message, ['t', 'text']);
      text(message.text, MAX_CHAT);
      break;
    case 'clue':
      fields(message, ['t', 'text']);
      text(message.text, 24);
      break;
    case 'pick':
      fields(message, ['t', 'index']);
      integer(message.index, 2);
      break;
    case 'tap':
      fields(message, ['t', 'index']);
      integer(message.index, 3);
      break;
    case 'toggle':
      fields(message, ['t', 'index']);
      integer(message.index, 11);
      break;
    case 'draw':
      fields(message, ['t', 'ops']);
      drawing(message.ops);
      break;
    case 'submit':
      fields(message, ['t', 'step'], ['text', 'actions']);
      integer(message.step, 12);
      assert.notEqual(Object.hasOwn(message, 'text'), Object.hasOwn(message, 'actions'));
      if ('text' in message) text(message.text, MAX_PHRASE);
      else actions(message.actions);
      break;
    case 'team':
      fields(message, ['t', 'team']);
      assert.ok(['red', 'blue'].includes(String(message.team)));
      break;
    case 'kick':
      fields(message, ['t', 'id']);
      assert.ok(typeof message.id === 'string' && /^[a-f0-9]{18}$/.test(message.id));
      break;
    case 'start':
    case 'next':
    case 'lobby':
    case 'shuffle':
    case 'lock':
      fields(message, ['t']);
      break;
    default:
      assert.fail('Undeclared party-game operation: ' + String(message.t));
  }
  return value as ClientMsg;
}
