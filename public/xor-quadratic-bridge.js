// Maps (5T, 10T) = (nil, cons) anchors and (8T, 6T) = (car, cdr) relays
// onto {c - r, c + r} = {6, 8} and Q(x, y) = 23x^2 + 4567xy + 89y^2.

export function evalAnchorQuadratic(count8T, count6T, dir = 'CW') {
  const x = BigInt(Math.max(0, count8T)); // car (8T = c + r, c=7, r=1)
  const y = BigInt(Math.max(0, count6T)); // cdr (6T = c - r, c=7, r=1)

  // Canonical chiral swap matching src/dali_nomogram_worker.ts
  const cx = x < y ? y : x;
  const cy = x < y ? x : y;
  const qCanon = 23n * cx * cx + 4567n * cx * cy + 89n * cy * cy;
  const hingeMode = dir === 'CW' && x < y ? 0x80 : 0x81;

  // Total discrete transistors: 5T (nil) + 8*x (car) + 6*y (cdr) + 10T (cons)
  const transistors = 5n + 8n * x + 6n * y + 10n;

  return {
    bracket: '5T (nil) .. 10T (cons)',
    pair: { car8T: Number(x), cdr6T: Number(y), c: 7, r: 1 },
    canonical: { cx: Number(cx), cy: Number(cy) },
    qCanon: qCanon.toString(),
    hingeMode: '0x' + hingeMode.toString(16),
    transistors: Number(transistors)
  };
}

export function postQuadraticToFrame(iframeEl, count8T, count6T, dir = 'CW') {
  const payload = evalAnchorQuadratic(count8T, count6T, dir);
  if (iframeEl && iframeEl.contentWindow) {
    iframeEl.contentWindow.postMessage({ type: 'MODULUS_XOR_QUADRATIC', payload }, '*');
  }
  return payload;
}
