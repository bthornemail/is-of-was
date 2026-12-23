import { createStringKeymap } from './keymap-string-bridge.js';

export const DEC_START = 168100000000n;
export const DEC_INNER = 8888168188888888n;
export const DEC_END   = 9999168199999999n;
export const PRIME_GATES = new Array(23n, 4567n, 89n);

export function stepPrimePath(stepIndex = 0) {
  const gate = PRIME_GATES.at(((stepIndex % 3) + 3) % 3);
  const span = DEC_END - DEC_START;
  const cursor = DEC_START + ((BigInt(Math.max(0, stepIndex)) * gate * 1681n) % (span + 1n));
  return {
    start: DEC_START.toString().padStart(16, '0'),
    innerOrbit: DEC_INNER.toString(),
    end: DEC_END.toString(),
    gate: gate.toString(),
    cursor: cursor.toString().padStart(16, '0')
  };
}

export function drawComposeMeridian(canvas, snap, stepIndex = 0) {
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const w = canvas.width;
  const h = canvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.max(12, Math.min(w, h) * 0.34);
  const s = r * 0.56;
  const lr = s * 0.42;
  const path = stepPrimePath(stepIndex);

  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = '#666666';
  ctx.lineWidth = 1.25;

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();

  ctx.strokeRect(cx - s, cy - s, s * 2, s * 2);
  const corners = new Array(
    new Array(cx - s, cy - s),
    new Array(cx + s, cy - s),
    new Array(cx + s, cy + s),
    new Array(cx - s, cy + s)
  );
  for (const pt of corners) {
    ctx.beginPath();
    ctx.arc(pt.at(0), pt.at(1), lr, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#222222';
  ctx.font = '11px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${snap.wire} | inner:${path.innerOrbit} | gate:${path.gate} -> ${path.cursor}`, cx, h - 8);
  return path;
}

export function mountMeridianBridge() {
  let stepIndex = 0;
  const headerCanvas = document.getElementById('main-control-canvas');
  const km = createStringKeymap((snap) => {
    stepIndex += 1;
    const path = drawComposeMeridian(headerCanvas, snap, stepIndex);
    if (typeof window !== 'undefined' && typeof window.postMessage === 'function') {
      window.postMessage({ type: 'MERIDIAN_KEYMAP', snap, path }, '*');
    }
  });
  drawComposeMeridian(headerCanvas, km.format(), stepIndex);
  return km.attach(window);
}
