import assert from 'node:assert/strict';

export const CUBE_FACES = new Array('Ff', 'Uu', 'Ll', 'Rr', 'Bb', 'Dd');
export const AEGEAN_VOWELS = new Array('A', 'E', 'I', 'O', 'U');
export const COXETER_ORDERS = new Array(
  { name: 'G2', h: 6,  turnDeg: 60 },
  { name: 'F4', h: 12, turnDeg: 30 },
  { name: 'E6', h: 12, turnDeg: 30 },
  { name: 'E7', h: 18, turnDeg: 20 },
  { name: 'E8', h: 30, turnDeg: 12 }
);

export function createModalTriadRouter() {
  const state = {
    panel: 'Open',   // 'Scale' | 'Inner' | 'Open'
    activeFaceIdx: 0,
    brailleByte: 0x20, // 0x20..0x5F 6-dot base inside 0x00..0xFF 8-dot space
    vowelIdx: 0,       // 0..4 -> A, E, I, O, U (I-251)
    coxeterIdx: 4      // default E8 (h = 30, 12 deg/step)
  };

  function snapshot() {
    const mainFace = CUBE_FACES.at(state.activeFaceIdx);
    const workerFaces = CUBE_FACES.filter((_, i) => i !== state.activeFaceIdx);
    return {
      panel: state.panel,
      mainFace,
      workerFaces, // always the other 5 faces
      brailleCell: String.fromCodePoint(0x2800 + state.brailleByte),
      brailleHex: '0x' + state.brailleByte.toString(16).toUpperCase().padStart(2, '0'),
      vowel: AEGEAN_VOWELS.at(state.vowelIdx),
      clock: COXETER_ORDERS.at(state.coxeterIdx)
    };
  }

  function press(control) {
    if (control === 'Scale' || control === 'Inner' || control === 'Open') {
      state.panel = control;
    } else if (control === 'East') {
      state.brailleByte = (state.brailleByte + 1) & 0xff;
    } else if (control === 'West') {
      state.brailleByte = (state.brailleByte + 255) & 0xff;
    } else if (control === 'North') {
      state.vowelIdx = (state.vowelIdx + 1) % AEGEAN_VOWELS.length;
    } else if (control === 'South') {
      state.vowelIdx = (state.vowelIdx + AEGEAN_VOWELS.length - 1) % AEGEAN_VOWELS.length;
    } else if (control === 'CycleFace') {
      state.activeFaceIdx = (state.activeFaceIdx + 1) % CUBE_FACES.length;
    } else if (control === 'CycleClock') {
      state.coxeterIdx = (state.coxeterIdx + 1) % COXETER_ORDERS.length;
    }
    return snapshot();
  }

  return { snapshot, press };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = createModalTriadRouter();
  const s0 = r.snapshot();
  assert.equal(s0.mainFace, 'Ff');
  assert.equal(s0.workerFaces.length, 5);
  assert.equal(r.press('Inner').panel, 'Inner');
  assert.equal(r.press('North').vowel, 'E');
  assert.equal(r.press('East').brailleHex, '0x21');
  assert.equal(r.press('Scale').clock.h, 30);
  console.log('[OK] modal-triad-router verified:', r.snapshot());
}

// 7 primal Fano points paired with their complements (14 non-constant rules + Scale/Inner = 16)
export const FANO_7_PAIRS = new Array(
  { point: 1, primal: 'NOR',         complement: 'OR',          mask: 0x01 },
  { point: 2, primal: 'B AND NOT A', complement: 'B IMPLIES A', mask: 0x02 },
  { point: 3, primal: 'NOT A',       complement: 'A',           mask: 0x04 },
  { point: 4, primal: 'A AND NOT B', complement: 'A IMPLIES B', mask: 0x08 },
  { point: 5, primal: 'NOT B',       complement: 'B',           mask: 0x10 },
  { point: 6, primal: 'XOR',         complement: 'XNOR',        mask: 0x20 },
  { point: 7, primal: 'NAND',        complement: 'AND',         mask: 0x40 }
);

export function createTwoStageOpenController() {
  let openStage = 0; // 0: closed | 1: outer-3d | 2: outer-4d-Bb (A/C/B pages)
  let headPoint = 1; // 1..7

  function stepOpen() {
    openStage = (openStage + 1) % 3;
    return status();
  }

  function stepHead() {
    headPoint = (headPoint % 7) + 1;
    return status();
  }

  function status() {
    const mode =
      openStage === 0 ? 'closed' : openStage === 1 ? 'outer-3d' : 'outer-4d-Bb (A,C,B)';
    const head = FANO_7_PAIRS.find((entry) => entry.point === headPoint);
    const workers = FANO_7_PAIRS.filter((entry) => entry.point !== headPoint);
    return {
      openStage,
      mode,
      hesseAnchors: new Array('Scale (empty 0x00)', 'Inner (full 0x7F)'),
      head,
      workerCount: workers.length // 6 sibling pairs (+ head = 7 primal / 14 rules)
    };
  }

  return { stepOpen, stepHead, status };
}

const twoStage = createTwoStageOpenController();
assert.equal(twoStage.status().mode, 'closed');
assert.equal(twoStage.stepOpen().mode, 'outer-3d');
assert.equal(twoStage.stepOpen().mode, 'outer-4d-Bb (A,C,B)');
assert.equal(twoStage.status().workerCount, 6);
console.log('[OK] two-stage Open (3D -> 4D Bb over A/C/B) & 1+6 Fano lanes verified');
