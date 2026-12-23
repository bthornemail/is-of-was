const AXES = new Array('100', '101', '102');
const HIS = new Array('130', '131', '132', '133');
const encoder = new TextEncoder();

export function toBrailleCells(ascii) {
  const bytes = encoder.encode(ascii);
  return Array.from(bytes, (b) => String.fromCodePoint(0x2800 + b)).join('');
}

export function createStringKeymap(onUpdate) {
  const state = {
    axisIdx: 2,     // '102'
    hiIdx: 1,       // '131'
    bodyOffset: 39, // 0x107 + 39 = 0x12E ('12E')
    tailOffset: 0,  // 0..99999999 -> 8 decimal digits
    wrapped88: false,
    role: 'Main'
  };

  function format() {
    const axis = AXES.at(state.axisIdx);
    const hi = HIS.at(state.hiIdx);
    const body = (0x107 + state.bodyOffset).toString(16).toUpperCase();
    const tail = String(state.tailOffset).padStart(8, '0');
    const full24 = `U+0${axis}${hi}${body}1681${tail}`;
    const wire = state.wrapped88 ? `88${full24}88` : full24;
    return {
      full24,
      wire,
      byteLen: wire.length,
      braille: toBrailleCells(wire),
      role: state.role,
      bigintBase: 10000168100000000n + BigInt(state.tailOffset)
    };
  }

  function applyCode(code) {
    if (code === 'ArrowUp') state.axisIdx = 0;
    else if (code === 'ArrowRight') state.axisIdx = (state.axisIdx + 1) % 3;
    else if (code === 'ArrowDown') state.axisIdx = 2;
    else if (code === 'ArrowLeft') state.axisIdx = (state.axisIdx + 2) % 3;
    else if (code === 'Digit1') { state.hiIdx = 0; state.wrapped88 = false; }
    else if (code === 'Digit2') { state.hiIdx = 1; state.wrapped88 = false; }
    else if (code === 'Digit3') { state.hiIdx = 2; state.wrapped88 = false; }
    else if (code === 'Digit4') { state.hiIdx = 3; state.wrapped88 = false; }
    else if (code === 'Digit5') { state.hiIdx = 0; state.wrapped88 = true; }
    else if (code === 'KeyM') {
      state.role = state.role === 'Main' ? 'Worker' : 'Main';
      const delta = state.role === 'Main' ? 1 : 40;
      state.bodyOffset = (state.bodyOffset + delta) % 41;
    } else if (code === 'BracketRight') {
      state.tailOffset = (state.tailOffset + 1) % 100000000;
    } else if (code === 'BracketLeft') {
      state.tailOffset = (state.tailOffset + 99999999) % 100000000;
    } else if (code === 'KeyB') {
      state.wrapped88 = !state.wrapped88;
    } else {
      return null;
    }
    const snap = format();
    if (typeof onUpdate === 'function') onUpdate(snap);
    return snap;
  }

  function attach(target = window) {
    const listener = (e) => {
      if (e.target && e.target.closest && e.target.closest('input, textarea, select')) return;
      if (e.metaKey || e.ctrlKey) return;
      if (applyCode(e.code)) e.preventDefault();
    };
    target.addEventListener('keydown', listener);
    return () => target.removeEventListener('keydown', listener);
  }

  return { format, applyCode, attach };
}
