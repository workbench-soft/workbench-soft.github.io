import { PARTS, type Body, type Blueprint, type Kind, type Part } from '../shared/machine.ts';

type Pose = [string, number, number, number];
type Cursor = { x: number; y: number; at: number };
type Incoming =
  | { t: 'state'; design: Blueprint; live: Body[]; running: boolean; count: number }
  | { t: 'frame'; live: Pose[] }
  | { t: 'cursor'; id: string; x: number; y: number }
  | { t: 'peers'; count: number }
  | { t: 'leave' | 'welcome'; id: string };

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const text = (id: string, value: string) => { el(id).textContent = value; };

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
  let retry = 0;
  let running = false;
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
  let scale = 1;
  let ox = 0;
  let oy = 0;
  let width = 1;
  let height = 1;
  let own = '';
  const current = new Map<string, Part>();
  const targets = new Map<string, Part>();
  const cursors = new Map<string, Cursor>();

  function send(value: object) {
    if (!connected || socket.readyState !== WebSocket.OPEN) {
      text('notice', 'Connecting to the room. Please try again when connected.');
      return false;
    }
    socket.send(JSON.stringify(value));
    return true;
  }

  function connect() {
    const host = location.protocol === 'http:' || location.protocol === 'https:' ? location.host : 'games.workbench-soft.com';
    socket = new WebSocket((location.protocol === 'http:' ? 'ws:' : 'wss:') + '//' + host + '/games/ws/machine/' + room);
    socket.onopen = () => {
      retry = 0;
      connected = true;
      text('status', 'Connected');
      inspector();
    };
    socket.onclose = () => {
      connected = false;
      running = false;
      inspector();
      text('status', 'Reconnecting…');
      setTimeout(connect, Math.min(10000, 700 * 2 ** Math.min(retry++, 4)));
    };
    socket.onerror = () => socket.close();
    socket.onmessage = (event) => {
      const msg = JSON.parse(String(event.data)) as Incoming;
      if (msg.t === 'welcome') own = msg.id;
      if (msg.t === 'state') {
        design = msg.design;
        running = msg.running;
        current.clear();
        targets.clear();
        for (const b of msg.live) {
          current.set(b.id, { ...b });
          targets.set(b.id, { ...b });
        }
        if (!design.parts.some((p) => p.id === selected)) selected = '';
        text('people', msg.count + ' online');
        inspector();
      } else if (msg.t === 'frame') {
        for (const [id, x, y, a] of msg.live) {
          const p = targets.get(id);
          if (p) Object.assign(p, { x, y, a });
        }
      } else if (msg.t === 'cursor' && msg.id !== own) {
        cursors.set(msg.id, { x: msg.x, y: msg.y, at: performance.now() });
      } else if (msg.t === 'leave') {
        cursors.delete(msg.id);
      } else if (msg.t === 'peers') {
        text('people', msg.count + ' online');
      }
      dirty = true;
    };
  }

  function inspector() {
    const p = design.parts.find((item) => item.id === selected);
    text('selection', p ? p.kind : 'No part selected');
    text('pos-x', p ? String(Math.round(p.x)) : '—');
    text('pos-y', p ? String(Math.round(p.y)) : '—');
    text('angle', p ? Math.round(p.a * 180 / Math.PI) + '°' : '—');
    text('count', design.parts.length + ' / 240');
    text('mode', running ? 'RUNNING' : 'EDIT');
    for (const id of ['rotate-left', 'rotate-right', 'duplicate', 'delete']) {
      el<HTMLButtonElement>(id).disabled = !p || running || !connected;
    }
    el<HTMLButtonElement>('play').disabled = running || !connected;
    el<HTMLButtonElement>('pause').disabled = !running || !connected;
    el<HTMLButtonElement>('reset').disabled = !connected;
    dirty = true;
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
    text('notice', kind ? 'Click the workbench to place a ' + kind + '.' : next === 'link' ? 'Select two parts to connect.' : next === 'pan' ? 'Drag to pan.' : 'Drag parts to move them. Run to see what happens.');
    dirty = true;
  }

  function fit() {
    scale = Math.min(1, width / 960, height / 620);
    ox = (width - 960 * scale) / 2;
    oy = (height - 620 * scale) / 2;
    dirty = true;
  }
  let initial = true;
  new ResizeObserver(() => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    width = Math.max(1, board.clientWidth);
    height = Math.max(1, board.clientHeight);
    board.width = Math.round(width * dpr);
    board.height = Math.round(height * dpr);
    if (initial) { initial = false; fit(); }
    dirty = true;
  }).observe(board);

  function zoom(amount: number, x = width / 2, y = height / 2) {
    const next = Math.max(0.15, Math.min(3, scale * amount));
    ox = x - (x - ox) / scale * next;
    oy = y - (y - oy) / scale * next;
    scale = next;
    dirty = true;
  }
  function world(e: PointerEvent | WheelEvent) {
    const r = board.getBoundingClientRect();
    return { x: (e.clientX - r.left - ox) / scale, y: (e.clientY - r.top - oy) / scale };
  }
  function hit(x: number, y: number) {
    return [...current.values()].reverse().find((p) => {
      const d = PARTS[p.kind];
      const dx = x - p.x;
      const dy = y - p.y;
      const c = Math.cos(p.a);
      const s = Math.sin(p.a);
      return d.round ? Math.hypot(dx, dy) < d.w / 2 + 5 / scale : Math.abs(dx * c + dy * s) < d.w / 2 + 5 / scale && Math.abs(-dx * s + dy * c) < d.h / 2 + 5 / scale;
    });
  }
  board.addEventListener('pointerdown', (e) => {
    board.focus();
    board.setPointerCapture(e.pointerId);
    if (tool === 'pan' || e.button === 1 || e.button === 2) {
      pan = { x: e.clientX - ox, y: e.clientY - oy };
      return;
    }
    if (running || !connected) return;
    const p = world(e);
    if (placement) {
      const part = { id: crypto.randomUUID(), kind: placement, ...p, a: placement === 'ramp' ? 0.3 : 0 };
      if (send({ t: 'put', part })) selected = part.id;
      return;
    }
    const item = hit(p.x, p.y);
    if (tool === 'link') {
      if (!item) return;
      if (firstLink && item.id !== firstLink) {
        send({ t: 'link', from: firstLink, to: item.id });
        firstLink = '';
      } else firstLink = item.id;
      dirty = true;
      return;
    }
    selected = item?.id ?? '';
    if (item) drag = { id: item.id, x: item.x, y: item.y, startX: p.x, startY: p.y };
    inspector();
  });
  board.addEventListener('pointermove', (e) => {
    const p = world(e);
    if (pan) {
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
    dirty = true;
  });
  function finish(commit: boolean) {
    if (drag) {
      const part = current.get(drag.id);
      if (part && commit && (part.x !== drag.x || part.y !== drag.y)) send({ t: 'put', part: { id: part.id, kind: part.kind, x: part.x, y: part.y, a: part.a } });
      if (part && !commit) Object.assign(part, { x: drag.x, y: drag.y });
    }
    drag = null;
    pan = null;
    dirty = true;
  }
  board.addEventListener('pointerup', () => finish(true));
  board.addEventListener('pointercancel', () => finish(false));
  board.addEventListener('contextmenu', (e) => e.preventDefault());
  board.addEventListener('wheel', (e) => {
    e.preventDefault();
    const r = board.getBoundingClientRect();
    zoom(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  board.addEventListener('pointerleave', () => { ghost = null; dirty = true; });

  function rotate(direction: number) {
    const p = design.parts.find((item) => item.id === selected);
    if (p && !running) send({ t: 'put', part: { ...p, a: p.a + direction * Math.PI / 12 } });
  }
  function remove() {
    if (selected && !running) send({ t: 'delete', id: selected });
  }
  function duplicate() {
    const p = design.parts.find((item) => item.id === selected);
    if (p && !running) {
      const part = { ...p, id: crypto.randomUUID(), x: p.x + 24, y: p.y + 24 };
      if (send({ t: 'put', part })) selected = part.id;
    }
  }
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-kind]')) {
    button.onclick = () => setTool('select', button.dataset.kind as Kind);
  }
  el('select').onclick = () => setTool('select');
  el('pan').onclick = () => setTool('pan');
  el('link').onclick = () => setTool('link');
  el('play').onclick = () => { finish(false); setTool('select'); send({ t: 'play' }); };
  el('pause').onclick = () => send({ t: 'pause' });
  el('reset').onclick = () => send({ t: 'reset' });
  el('rotate-left').onclick = () => rotate(-1);
  el('rotate-right').onclick = () => rotate(1);
  el('duplicate').onclick = duplicate;
  el('delete').onclick = remove;
  el('zoom-in').onclick = () => zoom(1.25);
  el('zoom-out').onclick = () => zoom(0.8);
  el('zoom-reset').onclick = fit;
  el('share').onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      text('notice', 'Invite copied. Anyone with the link can edit.');
    } catch {
      prompt('Copy invite link', location.href);
    }
  };
  window.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLButtonElement || e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === ' ') { e.preventDefault(); send({ t: running ? 'pause' : 'play' }); }
    else if (e.key.toLowerCase() === 'v' || e.key === 'Escape') setTool('select');
    else if (e.key.toLowerCase() === 'h') setTool('pan');
    else if (e.key.toLowerCase() === 'r') rotate(1);
    else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove(); }
  });

  function shape(p: Part, alpha = 1) {
    const d = PARTS[p.kind];
    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.a);
    g.globalAlpha = alpha;
    g.fillStyle = d.color;
    g.strokeStyle = '#0c1420';
    g.lineWidth = 2;
    g.beginPath();
    if (d.round) g.arc(0, 0, d.w / 2, 0, Math.PI * 2);
    else g.roundRect(-d.w / 2, -d.h / 2, d.w, d.h, 3);
    g.fill();
    g.stroke();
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

  function draw(now: number) {
    requestAnimationFrame(draw);
    for (const [id, cursor] of cursors) {
      if (now - cursor.at > 3000) { cursors.delete(id); dirty = true; }
    }
    if (!dirty && !running) return;
    dirty = false;
    g.setTransform(board.width / width, 0, 0, board.height / height, 0, 0);
    g.fillStyle = '#121c28';
    g.fillRect(0, 0, width, height);
    g.fillStyle = '#33485d';
    const spacing = Math.max(16, 24 * scale);
    for (let x = ((ox % spacing) + spacing) % spacing; x < width; x += spacing) {
      for (let y = ((oy % spacing) + spacing) % spacing; y < height; y += spacing) g.fillRect(x, y, 1, 1);
    }
    g.save();
    g.translate(ox, oy);
    g.scale(scale, scale);
    if (running) {
      for (const [id, p] of current) {
        const t = targets.get(id);
        if (t) { p.x += (t.x - p.x) * 0.38; p.y += (t.y - p.y) * 0.38; p.a += (t.a - p.a) * 0.38; }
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
      if (p.x * scale + ox + r * scale < 0 || p.y * scale + oy + r * scale < 0 || p.x * scale + ox - r * scale > width || p.y * scale + oy - r * scale > height) continue;
      shape(p);
    }
    if (ghost && placement && !running) shape({ id: '', kind: placement, ...ghost, a: placement === 'ramp' ? 0.3 : 0 }, 0.55);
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
  }
  inspector();
  connect();
  requestAnimationFrame(draw);
}
