// src/dali_nomogram_worker.ts — Inner/Outer Compass Frame Controller & f(((x))) = f(x)
const BLOCK_B = [0, 1, 3, 6, 9, 8, 6, 3] as const; // 1/73 period-8 block, W = 36
const HINGE_17 = 10000168100000000n;

const rotl16 = (x: number, n: number): number => ((x << n) | (x >>> (16 - n))) & 0xffff;
const rotr16 = (x: number, n: number): number => rotl16(x, 16 - n);
export const K16 = (p: number): number =>
  (rotl16(p, 1) ^ rotl16(p, 3) ^ rotr16(p, 2) ^ 0x1d) & 0xffff;

export type CompassDir = 'CW' | 'CCW' | '180';

export interface NestedCompassState {
  cx: number;
  cy: number;
  qCanon: bigint;
  hingeMode: 0x80 | 0x81; // 0x80 = inner affine, 0x81 = outer projective
  idempotentVerified: boolean;
}

// Single-step chiral projection f(x, y)
export function projectOnce(x: number, y: number, dir: CompassDir): NestedCompassState {
  // CW projects left-handed (x < y) -> canonical (y, x); CCW/180 lock canonical
  const [cx, cy] = x < y ? [y, x] : [x, y];
  const qCanon = BigInt(23 * cx * cx + 4567 * cx * cy + 89 * cy * cy);
  const hingeMode: 0x80 | 0x81 = dir === 'CW' && x < y ? 0x80 : 0x81;
  return { cx, cy, qCanon, hingeMode, idempotentVerified: true };
}

// Triple-nested controller: f(f(f(x))) === f(x) across Inner Compass -> Outer Compass -> Frame
export function tripleCompassProject(
  x: number,
  y: number,
  innerDir: CompassDir,
  outerDir: CompassDir
): NestedCompassState {
  const f1 = projectOnce(x, y, innerDir);               // f(x): inner significand lock
  const f2 = projectOnce(f1.cx, f1.cy, outerDir);       // f(f(x)): outer exponent envelope
  const f3 = projectOnce(f2.cx, f2.cy, outerDir);       // f(f(f(x))): fixed-point verification

  const verified =
    f1.cx === f3.cx &&
    f1.cy === f3.cy &&
    f1.qCanon === f3.qCanon &&
    f2.hingeMode === f3.hingeMode;

  return {
    cx: f3.cx,
    cy: f3.cy,
    qCanon: f3.qCanon,
    hingeMode: f3.hingeMode,
    idempotentVerified: verified,
  };
}

export interface DaliCompassFrame {
  innerCompass: CompassDir; // Controls inner frame (Uu, Dd, Ll, Rr significand arms)
  outerCompass: CompassDir; // Controls outer frame (Bb n +/- 2 exponent & C_i border)
  significandArms: { Uu: number[]; Dd: number[]; Ll: number[]; Rr: number[] };
  nomogramCenterFf: number[][];
  exponentBb: number;
  nestedState: NestedCompassState;
  sentinel17: bigint;
  k16Fold: number;
}

export function computeNestedDaliFrame(
  nGrid: number,
  stepPos: bigint,
  expOffset: number,
  innerCompass: CompassDir = 'CW',
  outerCompass: CompassDir = 'CCW'
): DaliCompassFrame {
  const N = Math.max(1, Math.min(16, nGrid));
  const clampedExp = Math.max(-2, Math.min(2, expOffset));

  // Inner compass rotates the 4 significand arms (CW = +1, CCW = +3, 180 = +2)
  const innerShift = innerCompass === 'CW' ? 1 : innerCompass === 'CCW' ? 3 : 2;
  let state = K16(Number(stepPos & 0xffffn) ^ innerShift);

  const arm = (armIdx: number) =>
    Array.from({ length: N }, (_, i) => {
      state = K16(state ^ ((armIdx << 4) | i));
      return BLOCK_B[(Number(stepPos) + i + innerShift) % 8];
    });

  const Uu = arm(0);
  const Dd = arm(1);
  const Ll = arm(2);
  const Rr = arm(3);

  // Center Ff nomogram grid solved by the 4 inner compass arms
  const nomogramCenterFf = Array.from({ length: N }, (_, r) =>
    Array.from({ length: N }, (_, c) => {
      const rowSig = (Ll[r] + Rr[r]) % 9;
      const colSig = (Uu[c] + Dd[c]) % 9;
      return (rowSig ^ colSig) & 1;
    })
  );

  // Enforce f(f(f(x))) = f(x) between inner significand and outer exponent frame
  const rawX = (Uu[0] * 10 + Ll[0]) % 41;
  const rawY = (Dd[N - 1] * 10 + Rr[N - 1]) % 41;
  const nestedState = tripleCompassProject(rawX, rawY, innerCompass, outerCompass);

  // Outer compass governs the n +/- 2 exponent envelope (Bb)
  const outerDirSign = outerCompass === 'CCW' ? -1n : 1n;
  const expScale = 10n ** BigInt(8 + clampedExp);
  const sentinel17 = HINGE_17 + outerDirSign * (stepPos % expScale);

  return {
    innerCompass,
    outerCompass,
    significandArms: { Uu, Dd, Ll, Rr },
    nomogramCenterFf,
    exponentBb: clampedExp,
    nestedState,
    sentinel17,
    k16Fold: state,
  };
}
