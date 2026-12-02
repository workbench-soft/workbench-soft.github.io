import { PARTS, WORLD, type Body, type Blueprint, type Kind, type Part } from '../shared/machine.ts';

import { LEVELS, locked, usedParts, partBudget } from '../shared/machine-levels.ts';
import { projection, unproject, releaseVelocity, coast, type Sample, type Velocity } from './camera.ts';
import type { WorkshopScene } from './scene.ts';

type Pose = [string, number, number, number];
type Cursor = { x: number; y: number; at: number };
type Incoming =
  | { t: 'state'; design: Blueprint; live: Body[]; running: boolean; count: number; level: number; won: boolean }
  | { t: 'frame'; live: Pose[] }
  | { t: 'cursor'; id: string; x: number; y: number }
  | { t: 'peers'; count: number }
  | { t: 'notice'; message: string }
  | { t: 'leave' | 'welcome'; id: string };

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const text = (id: string, value: string) => {
  el(id).textContent = value;
};

const bound = (v: number) => Math.max(-WORLD, Math.min(WORLD, v));

function samePose(a: Part, b: Part) {
  return a.id === b.id && a.x === b.x && a.y === b.y && a.a === b.a && a.kind === b.kind;
}

export function start() {
  const board = el<HTMLCanvasElement>('board');
  const context = board.getContext('2d');
  if (!context) return;
  const g = context;
  const url = new URL(location.href);
  let room = url.searchParams.get('room') ?? '';
  if (!/^[a-f0-9]{24}$/.test(room)) {
    room = Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => n.toString(16).padStart(2, '0')).join('');
    url.searchParams.set('room', room);
    history.replaceState(null, '', url);
  }
  let socket: WebSocket;
  let connected = false;
  let activePointer: number | null = null;
  let partListKey = '';
  let retry = 0;
  let running = false;
  let level = -1;
  let won = false;
  let orbit = false;
  let yaw = 0.32;
  let pitch = 0.38;
  let samples: Sample[] = [];
  let velocity: Velocity = { x: 0, y: 0 };
  let previousFrame = 0;
  let turning: { x: number; y: number; yaw: number; pitch: number } | null = null;
  let design: Blueprint = { parts: [], links: [] };
  let selected = '';
  let placement: Kind | null = null;
  let tool: 'select' | 'pan' | 'link' = 'select';
  let firstLink = '';
  let drag: { id: string; x: number; y: number; startX: number; startY: number } | null = null;
  let pan: { x: number; y: number } | null = null;
  let ghost: { x: number; y: number } | null = null;
  let lastCursor = 0;
  let dirty = true;
  let frameRequest: number | null = null;
  let cursorExpiry: ReturnType<typeof setTimeout> | undefined;
  let scene: WorkshopScene | null = null;
  let scenePending = false;
  let sceneUnavailable = false;
  const backgroundCanvas = document.createElement('canvas');
  const backgroundContext = backgroundCanvas.getContext('2d');
  let backgroundKey = '';
  let scale = 1;
  let ox = 0;
  let oy = 0;
  let width = 1;
  let height = 1;
  let own = '';
  const current = new Map<string, Part>();
  const targets = new Map<string, Part>();
  const cursors = new Map<string, Cursor>();

  function scheduleFrame() {
    if (frameRequest === null) frameRequest = requestAnimationFrame(draw);
  }
  function invalidate() {
    dirty = true;
    scheduleFrame();
  }
  function disableScene() {
    sceneUnavailable = true;
    scene?.dispose();
    scene = null;
    text('notice', '3D acceleration unavailable. Using compatible orbit view.');
    invalidate();
  }
  async function enableScene() {
    if (scene || scenePending || sceneUnavailable) return;
    scenePending = true;
    try {
      const { WorkshopScene } = await import('./scene.ts');
      scene = new WorkshopScene(board.parentElement!, disableScene);
      scene.setVisible(orbit);
    } catch {
      disableScene();
    } finally {
      scenePending = false;
      invalidate();
    }
  }

  function send(value: object) {
    if (!connected || socket.readyState !== WebSocket.OPEN) {
      text('notice', 'Connecting to the room. Please try again when connected.');
      return false;
    }
    socket.send(JSON.stringify(value));
    return true;
  }

  function connect() {
    const host =
      location.protocol === 'capacitor:' || location.protocol === 'ionic:' ? 'games.workbench-soft.com' : location.host;
    socket = new WebSocket(
      (location.protocol === 'http:' ? 'ws:' : 'wss:') + '//' + host + '/games/ws/machine/' + room,
    );
    socket.addEventListener('open', () => {
      retry = 0;
      text('status', 'Synchronizing…');
      inspector();
    });
    socket.addEventListener('close', () => {
      connected = false;
      running = false;
      activePointer = null;
      finish(false);
      cursors.clear();
      clearTimeout(cursorExpiry);
      inspector();
      text('status', 'Reconnecting…');
      setTimeout(connect, Math.min(10000, 700 * 2 ** Math.min(retry++, 4)));
    });
    socket.addEventListener('error', () => socket.close());
    socket.addEventListener('message', (event) => {
      let msg: Incoming;
      try {
        msg = JSON.parse(String(event.data)) as Incoming;
      } catch {
        return;
      }
      if (!msg || typeof msg !== 'object') return;
      if (msg.t === 'welcome') own = msg.id;
      if (msg.t === 'state') {
        connected = true;
        text('status', 'Connected');
        const oldDrag = drag && current.get(drag.id);
        const previousPart = oldDrag && design.parts.find((p) => p.id === oldDrag.id);
        design = msg.design;
        running = msg.running;
        level = msg.level;
        won = msg.won;
        el<HTMLSelectElement>('level').value = String(level);
        el('objective').hidden = level < 0;
        el('victory').hidden = !won;
        const mission = LEVELS[level];
        if (mission) {
          text('objective-title', mission.title);
          text('objective-copy', mission.description);
        }
        current.clear();
        targets.clear();
        for (const b of msg.live) {
          current.set(b.id, { ...b });
          targets.set(b.id, { ...b });
        }
        if (!design.parts.some((p) => p.id === selected)) selected = '';
        if (drag && oldDrag && previousPart && !running && design.parts.some((p) => samePose(p, previousPart))) {
          current.set(oldDrag.id, oldDrag);
        } else if (drag) {
          drag = null;
        }
        text('people', msg.count + ' online');
        inspector();
      } else if (msg.t === 'frame') {
        for (const [id, x, y, a] of msg.live) {
          const p = targets.get(id);
          if (p) Object.assign(p, { x, y, a });
        }
      } else if (msg.t === 'cursor' && msg.id !== own) {
        cursors.set(msg.id, { x: msg.x, y: msg.y, at: performance.now() });
        clearTimeout(cursorExpiry);
        cursorExpiry = setTimeout(invalidate, 3050);
      } else if (msg.t === 'leave') {
        cursors.delete(msg.id);
      } else if (msg.t === 'notice') {
        text('notice', msg.message);
      } else if (msg.t === 'peers') {
        text('people', msg.count + ' online');
      }
      invalidate();
    });
  }

  function inspector() {
    const p = design.parts.find((item) => item.id === selected);
    text('selection', p ? p.kind + (locked(p.id) ? ' (locked)' : '') : 'No part selected');
    const picker = el<HTMLSelectElement>('part-picker');
    const key = JSON.stringify(design.parts.map(({ id, kind }) => [id, kind]));
    if (key !== partListKey) {
      partListKey = key;
      picker.replaceChildren(
        new Option('Choose a part', ''),
        ...design.parts.map(
          (item, i) => new Option(`${i + 1}. ${item.kind}${locked(item.id) ? ' (locked)' : ''}`, item.id),
        ),
      );
    }
    picker.value = selected;
    const canEdit = connected && !running;
    const canAdd = canEdit && usedParts(design.parts) < partBudget(level);
    el<HTMLButtonElement>('place-center').disabled = !canAdd || !placement;
    el<HTMLButtonElement>('connect-selected').disabled = !canEdit || !selected;
    el<HTMLSelectElement>('level').disabled = !connected;
    for (const button of document.querySelectorAll<HTMLButtonElement>('[data-kind]')) button.disabled = !canAdd;
    text('pos-x', p ? String(Math.round(p.x)) : '—');
    text('pos-y', p ? String(Math.round(p.y)) : '—');
    text('angle', p ? Math.round((p.a * 180) / Math.PI) + '°' : '—');
    text('count', usedParts(design.parts) + ' / ' + partBudget(level));
    text('mode', running ? 'RUNNING' : 'EDIT');
    for (const id of [
      'rotate-left',
      'rotate-right',
      'duplicate',
      'delete',
      'move-up',
      'move-down',
      'move-left',
      'move-right',
    ]) {
      el<HTMLButtonElement>(id).disabled = !p || locked(p.id) || running || !connected;
    }
    el<HTMLButtonElement>('duplicate').disabled ||= !canAdd;
    el<HTMLButtonElement>('play').disabled = running || !connected;
    el<HTMLButtonElement>('pause').disabled = !running || !connected;
    el<HTMLButtonElement>('reset').disabled = !connected;
    invalidate();
  }

  function setTool(next: typeof tool, kind: Kind | null = null) {
    tool = next;
    placement = kind;
    firstLink = '';
    ghost = null;
    for (const button of document.querySelectorAll<HTMLButtonElement>('[data-kind]')) {
      button.setAttribute('aria-pressed', String(button.dataset.kind === kind));
    }
    for (const id of ['select', 'pan', 'link']) el(id).setAttribute('aria-pressed', String(id === next && !kind));
    text(
      'notice',
      kind
        ? 'Click the workbench to place a ' + kind + '.'
        : next === 'link'
          ? 'Select two parts to connect.'
          : next === 'pan'
            ? 'Drag to pan.'
            : 'Drag parts to move them. Run to see what happens.',
    );
    inspector();
  }

  function fit() {
    scale = Math.min(1, width / 960, height / 620);
    ox = (width - 960 * scale) / 2;
    oy = (height - 620 * scale) / 2;
    invalidate();
  }
  let initial = true;
  new ResizeObserver(() => {
    width = Math.max(1, board.clientWidth);
    height = Math.max(1, board.clientHeight);
    const dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(6_000_000 / (width * height)));
    board.width = Math.round(width * dpr);
    board.height = Math.round(height * dpr);
    if (initial) {
      initial = false;
      fit();
    }
    invalidate();
  }).observe(board);

  function zoom(amount: number, x = width / 2, y = height / 2) {
    const next = Math.max(0.15, Math.min(3, scale * amount));
    ox = x - ((x - ox) / scale) * next;
    oy = y - ((y - oy) / scale) * next;
    scale = next;
    invalidate();
  }
  function world(e: PointerEvent | WheelEvent) {
    const r = board.getBoundingClientRect();
    const x = (e.clientX - r.left - ox) / scale;
    const y = (e.clientY - r.top - oy) / scale;
    if (!orbit) return { x, y };
    const p = unproject(x - 480, y - 310, yaw, pitch);
    return { x: p.x + 480, y: p.y + 310 };
  }
  function hit(x: number, y: number) {
    return [...current.values()].toReversed().find((p) => {
      const d = PARTS[p.kind];
      const dx = x - p.x;
      const dy = y - p.y;
      const c = Math.cos(p.a);
      const s = Math.sin(p.a);
      return d.round
        ? Math.hypot(dx, dy) < d.w / 2 + 5 / scale
        : Math.abs(dx * c + dy * s) < d.w / 2 + 5 / scale && Math.abs(-dx * s + dy * c) < d.h / 2 + 5 / scale;
    });
  }
  board.addEventListener('pointerdown', (e) => {
    if (activePointer !== null) return;
    activePointer = e.pointerId;
    velocity = { x: 0, y: 0 };
    board.focus();
    board.setPointerCapture(e.pointerId);
    if (orbit && (tool === 'pan' || e.button === 2 || e.shiftKey)) {
      turning = { x: e.clientX, y: e.clientY, yaw, pitch };
      samples = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
      return;
    }
    if (tool === 'pan' || e.button === 1 || e.button === 2) {
      pan = { x: e.clientX - ox, y: e.clientY - oy };
      return;
    }
    if (running || !connected) return;
    const p = world(e);
    if (placement) {
      place(p.x, p.y);
      return;
    }
    const item = hit(p.x, p.y);
    if (tool === 'link') {
      if (item) connectPart(item.id);
      return;
    }
    selected = item?.id ?? '';
    if (item && !locked(item.id)) drag = { id: item.id, x: item.x, y: item.y, startX: p.x, startY: p.y };
    inspector();
  });
  board.addEventListener('pointermove', (e) => {
    if (activePointer !== null && e.pointerId !== activePointer) return;
    const p = world(e);
    if (turning) {
      samples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (samples.length > 20) samples.shift();
      yaw = Math.max(-1.15, Math.min(1.15, turning.yaw + (e.clientX - turning.x) * 0.006));
      pitch = Math.max(-1.05, Math.min(1.05, turning.pitch + (e.clientY - turning.y) * 0.006));
    } else if (pan) {
      ox = e.clientX - pan.x;
      oy = e.clientY - pan.y;
    } else if (drag) {
      const part = current.get(drag.id);
      if (part) Object.assign(part, { x: drag.x + p.x - drag.startX, y: drag.y + p.y - drag.startY });
    }
    ghost = p;
    const now = performance.now();
    if (now - lastCursor > 90 && connected) {
      lastCursor = now;
      send({ t: 'cursor', ...p });
    }
    invalidate();
  });
  function finish(commit: boolean) {
    if (drag) {
      const part = current.get(drag.id);
      if (part && commit && (part.x !== drag.x || part.y !== drag.y))
        send({ t: 'edit', part: { id: part.id, kind: part.kind, x: part.x, y: part.y, a: part.a } });
      if (part && !commit) Object.assign(part, { x: drag.x, y: drag.y });
    }
    if (turning && commit && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      velocity = releaseVelocity(samples, performance.now());
    drag = null;
    pan = null;
    turning = null;
    invalidate();
  }
  function endPointer(e: PointerEvent, commit: boolean) {
    if (e.pointerId !== activePointer) return;
    activePointer = null;
    finish(commit);
  }
  board.addEventListener('pointerup', (e) => endPointer(e, true));
  board.addEventListener('pointercancel', (e) => endPointer(e, false));
  board.addEventListener('lostpointercapture', (e) => endPointer(e, false));
  board.addEventListener('contextmenu', (e) => e.preventDefault());
  board.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const r = board.getBoundingClientRect();
      zoom(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
    },
    { passive: false },
  );
  board.addEventListener('pointerleave', () => {
    ghost = null;
    invalidate();
  });

  function place(x: number, y: number) {
    if (!placement || running || !connected || usedParts(design.parts) >= partBudget(level)) return;
    const part = {
      id: crypto.randomUUID(),
      kind: placement,
      x: bound(x),
      y: bound(y),
      a: placement === 'ramp' ? 0.3 : 0,
    };
    if (send({ t: 'put', part })) selected = part.id;
  }
  function connectPart(id: string) {
    if (!id || running || !connected) return;
    if (firstLink && id !== firstLink) {
      send({ t: 'link', from: firstLink, to: id });
      firstLink = '';
    } else {
      firstLink = id;
      text('notice', 'First part selected. Choose the second part.');
    }
    invalidate();
  }
  function nudge(x: number, y: number) {
    const p = design.parts.find((item) => item.id === selected);
    if (p && !locked(p.id) && !running) send({ t: 'edit', part: { ...p, x: bound(p.x + x), y: bound(p.y + y) } });
  }
  el<HTMLSelectElement>('part-picker').addEventListener('change', (e) => {
    selected = (e.target as HTMLSelectElement).value;
    inspector();
  });
  el('place-center').addEventListener('click', () => {
    const x = (width / 2 - ox) / scale;
    const y = (height / 2 - oy) / scale;
    const point = orbit ? unproject(x - 480, y - 310, yaw, pitch) : { x: x - 480, y: y - 310 };
    place(point.x + 480, point.y + 310);
  });
  el('connect-selected').addEventListener('click', () => connectPart(selected));
  el('move-up').addEventListener('click', () => nudge(0, -10));
  el('move-down').addEventListener('click', () => nudge(0, 10));
  el('move-left').addEventListener('click', () => nudge(-10, 0));
  el('move-right').addEventListener('click', () => nudge(10, 0));
  function rotate(direction: number) {
    const p = design.parts.find((item) => item.id === selected);
    if (p && !locked(p.id) && !running) send({ t: 'edit', part: { ...p, a: p.a + (direction * Math.PI) / 12 } });
  }
  function remove() {
    if (selected && !locked(selected) && !running) send({ t: 'delete', id: selected });
  }
  function duplicate() {
    const p = design.parts.find((item) => item.id === selected);
    if (p && !locked(p.id) && !running) {
      const part = { ...p, id: crypto.randomUUID(), x: p.x + 24, y: p.y + 24 };
      if (send({ t: 'put', part })) selected = part.id;
    }
  }
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-kind]')) {
    button.addEventListener('click', () => setTool('select', button.dataset.kind as Kind));
  }
  function chooseLevel(next: number) {
    if (next === level) return;
    if (!confirm('Start a new mission? This replaces the shared blueprint for everyone.')) {
      el<HTMLSelectElement>('level').value = String(level);
      return;
    }
    if (!send({ t: 'level', level: next })) el<HTMLSelectElement>('level').value = String(level);
  }
  el<HTMLSelectElement>('level').addEventListener('change', () =>
    chooseLevel(Number(el<HTMLSelectElement>('level').value)),
  );
  el('next-level').addEventListener('click', () => chooseLevel(level + 1 < LEVELS.length ? level + 1 : -1));
  el('orbit').addEventListener('click', () => {
    orbit = !orbit;
    scene?.setVisible(orbit);
    if (orbit) void enableScene();
    velocity = { x: 0, y: 0 };
    el('orbit').setAttribute('aria-pressed', String(orbit));
    setTool(orbit ? 'pan' : 'select');
    fit();
    text('notice', orbit ? 'Drag to orbit. Select tool to edit; right-drag to orbit.' : 'Precision 2D view.');
  });
  el('select').addEventListener('click', () => setTool('select'));
  el('pan').addEventListener('click', () => setTool('pan'));
  el('link').addEventListener('click', () => setTool('link'));
  el('play').addEventListener('click', () => {
    finish(false);
    setTool('select');
    send({ t: 'play' });
  });
  el('pause').addEventListener('click', () => send({ t: 'pause' }));
  el('reset').addEventListener('click', () => send({ t: 'reset' }));
  el('rotate-left').addEventListener('click', () => rotate(-1));
  el('rotate-right').addEventListener('click', () => rotate(1));
  el('duplicate').addEventListener('click', duplicate);
  el('delete').addEventListener('click', remove);
  el('zoom-in').addEventListener('click', () => zoom(1.25));
  el('zoom-out').addEventListener('click', () => zoom(0.8));
  el('zoom-reset').addEventListener('click', fit);
  el('share').addEventListener('click', async () => {
    try {
      const invite = new URL('/games/kinetic/', 'https://games.workbench-soft.com');
      invite.searchParams.set('room', room);
      await navigator.clipboard.writeText(invite.href);
      text('notice', 'Invite copied. Anyone with the link can edit.');
    } catch {
      prompt('Copy invite link', location.href);
    }
  });
  window.addEventListener('keydown', (e) => {
    if (
      e.target instanceof HTMLButtonElement ||
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLSelectElement ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey
    )
      return;
    if (e.key.startsWith('Arrow') && e.target === board) {
      e.preventDefault();
      if (e.repeat) return;
      const delta = e.shiftKey ? 1 : 10;
      nudge(
        e.key === 'ArrowLeft' ? -delta : e.key === 'ArrowRight' ? delta : 0,
        e.key === 'ArrowUp' ? -delta : e.key === 'ArrowDown' ? delta : 0,
      );
    } else if (e.key === 'Enter' && e.target === board && placement) {
      e.preventDefault();
      el('place-center').click();
    } else if (e.key === ' ') {
      e.preventDefault();
      send({ t: running ? 'pause' : 'play' });
    } else if (e.key.toLowerCase() === 'v' || e.key === 'Escape') setTool('select');
    else if (e.key.toLowerCase() === 'h') setTool('pan');
    else if (e.key.toLowerCase() === 'r') rotate(1);
    else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      remove();
    }
  });

  function shape(p: Part, alpha = 1) {
    const d = PARTS[p.kind];
    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.a);
    g.globalAlpha = alpha;
    if (orbit) {
      // Extruded sides follow the camera's projected depth axis.
      const m = projection(yaw, pitch);
      const dx = (m.zx / m.a) * 13;
      const dy = ((m.zy - (m.b * m.zx) / m.a) / m.d) * 13;
      const c = Math.cos(p.a);
      const s = Math.sin(p.a);
      for (let i = 4; i > 0; i--) {
        g.save();
        g.translate(((dx * c + dy * s) * i) / 4, ((-dx * s + dy * c) * i) / 4);
        g.fillStyle = '#101722';
        g.beginPath();
        if (d.round) g.arc(0, 0, d.w / 2, 0, Math.PI * 2);
        else g.roundRect(-d.w / 2, -d.h / 2, d.w, d.h, 3);
        g.fill();
        g.restore();
      }
    }
    const material = g.createLinearGradient(-d.w / 2, -d.h / 2, d.w / 2, d.h / 2);
    material.addColorStop(0, '#e7f0fc');
    material.addColorStop(0.22, p.id.startsWith('challenge-receiver') ? '#a9f3ba' : d.color);
    material.addColorStop(0.8, p.id.startsWith('challenge-receiver') ? '#68dca0' : d.color);
    material.addColorStop(1, '#536273');
    g.fillStyle = material;
    g.strokeStyle = '#0c1420';
    g.lineWidth = 2;
    g.beginPath();
    if (d.round) g.arc(0, 0, d.w / 2, 0, Math.PI * 2);
    else g.roundRect(-d.w / 2, -d.h / 2, d.w, d.h, 3);
    g.fill();
    g.stroke();
    if (p.kind === 'ball') {
      g.fillStyle = '#fff9';
      g.beginPath();
      g.ellipse(-d.w * 0.15, -d.h * 0.17, 6, 3, -0.7, 0, Math.PI * 2);
      g.fill();
    } else if (p.kind === 'crate') {
      g.strokeStyle = '#633e2e';
      g.lineWidth = 3;
      g.strokeRect(-18, -18, 36, 36);
      g.beginPath();
      g.moveTo(-16, -16);
      g.lineTo(16, 16);
      g.moveTo(16, -16);
      g.lineTo(-16, 16);
      g.stroke();
    } else if (p.kind === 'domino') {
      g.strokeStyle = '#685947';
      g.beginPath();
      g.moveTo(-7, 0);
      g.lineTo(7, 0);
      g.stroke();
      g.fillStyle = '#51473b';
      for (const y of [-19, 19]) {
        g.beginPath();
        g.arc(0, y, 3, 0, Math.PI * 2);
        g.fill();
      }
    } else if (p.kind === 'bumper') {
      g.fillStyle = '#ffe2da';
      g.fillRect(-30, -5, 60, 3);
    }
    if (p.kind === 'wheel' || p.kind === 'paddle') {
      g.fillStyle = '#182b40';
      g.beginPath();
      g.arc(0, 0, 5, 0, 7);
      g.fill();
      g.fillRect(8, -2, d.w * 0.26, 4);
    }
    if (p.id && (p.id === selected || p.id === firstLink)) {
      g.strokeStyle = '#a9f3ba';
      g.lineWidth = 1.5 / scale;
      g.setLineDash([4 / scale, 4 / scale]);
      g.strokeRect(-d.w / 2 - 5, -d.h / 2 - 5, d.w + 10, d.h + 10);
    }
    g.restore();
  }

  function paintBackground() {
    const key = [board.width, board.height, ox, oy, scale].join('/');
    if (backgroundContext && key === backgroundKey) {
      g.drawImage(backgroundCanvas, 0, 0, width, height);
      return;
    }
    const ctx = backgroundContext ?? g;
    if (backgroundContext) {
      backgroundCanvas.width = board.width;
      backgroundCanvas.height = board.height;
      ctx.setTransform(board.width / width, 0, 0, board.height / height, 0, 0);
    }
    const background = ctx.createRadialGradient(
      width / 2,
      height / 2,
      0,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.7,
    );
    background.addColorStop(0, '#1c3344');
    background.addColorStop(1, '#0c1621');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#33485d';
    const spacing = Math.max(16, 24 * scale);
    for (let x = ((ox % spacing) + spacing) % spacing; x < width; x += spacing) {
      for (let y = ((oy % spacing) + spacing) % spacing; y < height; y += spacing) ctx.fillRect(x, y, 1, 1);
    }

    if (backgroundContext) {
      backgroundKey = key;
      g.drawImage(backgroundCanvas, 0, 0, width, height);
    }
  }

  function draw(now: number) {
    frameRequest = null;
    const dt = Math.min(40, Math.max(0, now - previousFrame));
    previousFrame = now;
    if (orbit && !turning && Math.hypot(velocity.x, velocity.y) > 0.02) {
      const glide = coast(velocity, dt);
      yaw = Math.max(-1.15, Math.min(1.15, yaw + glide.dx * 0.006));
      pitch = Math.max(-1.05, Math.min(1.05, pitch + glide.dy * 0.006));
      velocity = glide.speed;
      dirty = true;
    }
    for (const [id, cursor] of cursors) {
      if (now - cursor.at > 3000) {
        cursors.delete(id);
        dirty = true;
      }
    }
    if (!dirty && !running) return;
    dirty = false;
    g.setTransform(board.width / width, 0, 0, board.height / height, 0, 0);
    const accelerated = orbit && scene !== null;
    if (accelerated) g.clearRect(0, 0, width, height);
    else paintBackground();
    g.save();
    g.translate(ox, oy);
    g.scale(scale, scale);
    if (orbit) {
      const m = projection(yaw, pitch);
      g.translate(480, 310);
      g.transform(m.a, m.b, m.c, m.d, 0, 0);
      g.translate(-480, -310);
    }
    const mission = LEVELS[level];
    for (const goal of mission?.goals ?? []) {
      g.save();
      g.strokeStyle = won ? '#e8ffbc' : '#a9f3ba';
      g.fillStyle = '#a9f3ba22';
      g.lineWidth = 2;
      g.setLineDash([5, 4]);
      g.beginPath();
      g.roundRect(goal.x - 46, goal.y - 29, 92, 58, 10);
      g.fill();
      g.stroke();
      g.setLineDash([]);
      g.font = '11px system-ui';
      g.fillStyle = '#a9f3ba';
      g.fillText(goal.kind === 'topple' ? 'TOPPLE' : 'RECEIVER', goal.x - 30, goal.y - 36);
      g.restore();
    }
    if (running) {
      const blend = 1 - Math.exp(-dt / 35);
      for (const [id, p] of current) {
        const t = targets.get(id);
        if (t) {
          p.x += (t.x - p.x) * blend;
          p.y += (t.y - p.y) * blend;
          p.a += (t.a - p.a) * blend;
        }
      }
    }
    if (accelerated) {
      try {
        scene?.render(current.values(), { width, height, scale, ox, oy, yaw, pitch });
      } catch {
        g.restore();
        disableScene();
        return;
      }
    }
    g.strokeStyle = '#a1b8d0';
    g.lineWidth = 1.7 / scale;
    for (const l of design.links) {
      const a = current.get(l.from);
      const b = current.get(l.to);
      if (!a || !b) continue;
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(b.x, b.y);
      g.stroke();
    }
    for (const p of current.values()) {
      const d = PARTS[p.kind];
      const r = Math.hypot(d.w, d.h) / 2;
      if (
        !orbit &&
        (p.x * scale + ox + r * scale < 0 ||
          p.y * scale + oy + r * scale < 0 ||
          p.x * scale + ox - r * scale > width ||
          p.y * scale + oy - r * scale > height)
      )
        continue;
      if (accelerated) {
        if (p.id === selected || p.id === firstLink) {
          g.save();
          g.translate(p.x, p.y);
          g.rotate(p.a);
          g.strokeStyle = '#a9f3ba';
          g.lineWidth = 2 / scale;
          g.setLineDash([4 / scale, 4 / scale]);
          g.strokeRect(-d.w / 2 - 5, -d.h / 2 - 5, d.w + 10, d.h + 10);
          g.restore();
        }
      } else shape(p);
    }
    if (ghost && placement && !running)
      shape({ id: '', kind: placement, ...ghost, a: placement === 'ramp' ? 0.3 : 0 }, 0.55);
    for (const [id, p] of cursors) {
      g.fillStyle = 'hsl(' + (parseInt(id.slice(0, 4), 16) % 360) + ' 85% 70%)';
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(p.x + 11 / scale, p.y + 24 / scale);
      g.lineTo(p.x + 17 / scale, p.y + 13 / scale);
      g.fill();
      g.font = 11 / scale + 'px system-ui';
      g.fillText('Builder ' + id.slice(0, 4), p.x + 21 / scale, p.y + 15 / scale);
    }
    g.restore();
    if (running || (orbit && Math.hypot(velocity.x, velocity.y) > 0.02)) scheduleFrame();
  }
  inspector();
  connect();
  invalidate();
}
