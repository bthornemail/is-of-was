import assert from 'node:assert/strict';

const parity3 = (a) => (a ^ (a >> 1) ^ (a >> 2)) & 1;

// Exact ESP32 Parity Organ octet check (SEED = 60, m = 0..128)
const SEED = 60;
let firstOctet = 0;
let dev = 0;
for (let k = 0; k < 16; k++) {
  let octet = 0;
  for (let i = 0; i < 8; i++) {
    octet |= parity3((SEED ^ ((k << 3) | i)) & 7) << i;
  }
  if (k === 0) firstOctet = octet;
  dev |= octet ^ firstOctet;
}
assert.equal(firstOctet, 0x69);
assert.equal(dev, 0);
assert.equal(parity3((SEED ^ 64) & 7), parity3(SEED & 7));
assert.equal(parity3((SEED ^ 128) & 7), parity3(SEED & 7));

// 6 books of Aristotle's Organon as a 6-bit alphanumeric mask (0..63 = 6-dot Braille space)
export const ORGANON_6 = new Array(
  { bit: 0, code: 'CAT', label: 'Categories' },
  { bit: 1, code: 'INT', label: 'On Interpretation' },
  { bit: 2, code: 'PRI', label: 'Prior Analytics' },
  { bit: 3, code: 'POS', label: 'Posterior Analytics' },
  { bit: 4, code: 'TOP', label: 'Topics' },
  { bit: 5, code: 'SOP', label: 'Sophistical Refutations' }
);

export function filterOrganonRecords(records, requiredMask) {
  const mask = requiredMask & 0x3f;
  return records.filter((rec) => (rec.mask & mask) === mask);
}

const sample = new Array(
  { id: '0x69', mask: 0b000111 },
  { id: '0x1D', mask: 0b111111 },
  { id: '0x18', mask: 0b001010 }
);
assert.deepEqual(
  filterOrganonRecords(sample, 0b000101).map((r) => r.id),
  new Array('0x69', '0x1D')
);
console.log('[OK] Parity Organ 0x69 (dev=0) & 6-bit Organon mask filter verified');
