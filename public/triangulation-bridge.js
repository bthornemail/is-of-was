import assert from 'node:assert/strict';

export const TRIPOD_MAX_1_TO_11 = new Array(1, 2, 5, 8, 11, 14, 19, 23, 28, 32, 38);
export const PRIME_TRIPLETS_ANCHOR = new Array(
  new Array(37, 41, 43), // (p, p+4, p+6) containing hinge 41
  new Array(41, 43, 47), // (p, p+2, p+6) starting at hinge 41
  new Array(67, 71, 73)  // (p, p+4, p+6) ending at repetend prime 73
);
export const RAMP_5 = new Array(270, 180, 90, 180, 270);

export function isTwoComparable(a, b) {
  let less = 0;
  let greater = 0;
  for (let i = 0; i < 3; i++) {
    if (a.at(i) < b.at(i)) less += 1;
    else if (a.at(i) > b.at(i)) greater += 1;
  }
  return less >= 2 || greater >= 2;
}

export function triangulateAngle(preDiagDeg = -45) {
  const rampSum = RAMP_5.reduce((acc, d) => acc + d, 0); // 990 deg = 270 mod 360 (-90 signed)
  const netRamp = (rampSum % 360) - 360; // -90
  const combined = (((preDiagDeg + netRamp) % 360) + 360) % 360;
  return { preDiagDeg, netRamp, combinedDeg: combined, signedDeg: combined - 360 };
}

assert.equal(TRIPOD_MAX_1_TO_11.at(7), 23);  // n=8 -> delimiter prime 23
assert.equal(TRIPOD_MAX_1_TO_11.at(8), 28);  // n=9 -> 28-byte 0x1C frame
assert.equal(TRIPOD_MAX_1_TO_11.at(9), 32);  // n=10 -> 32 trigintaduonion units
assert.equal(isTwoComparable(PRIME_TRIPLETS_ANCHOR.at(0), PRIME_TRIPLETS_ANCHOR.at(2)), true);

const ang = triangulateAngle(-45);
assert.equal(ang.netRamp, -90);
assert.equal(ang.combinedDeg, 225);
assert.equal(ang.signedDeg, -135);
console.log('[OK] triangulation-bridge verified:', ang);
