# Is-Of-Was — God Is ____?

A device to map descriptions of the word **God** across **Braille**, **Aegean**, **the Dali Cross**, and the **AEIOU Y-Cube** — without requiring belief, interpretation, or conclusion.

> **God is ____?**
> The blank is drawn, and left empty. It is not filled from the outside.

---

## What This Is

`is-of-was` is a **Testament-Trustee** front end and a **harmonic transducer**:
- It reads a 17-digit sentinel (`10000168100000000n`) sliced into fixed-width **outer / page / inner** fields.
- It routes four **compass** directions, five **Aegean vowels**, six **cube faces**, and five **Coxeter clocks** through a **triple-nested chiral projection** (`f(f(f(x))) = f(x)`).
- It binds a **Parity Organ** mask (`0x69`, `dev = 0`, `SEED = 60`) and the **6 books of Aristotle's Organon** as a 6-bit predicate filter.
- It renders a **28-byte Braille frame** (`88U+010213112E16810000000088` ↔ `⠸⠸⡕⠫⠰⠱⠰⠲⠱⠳⠱⠱⠲⡅⠱⠶⠸⠱⠰⠰⠰⠰⠰⠰⠰⠰⠸⠸`) as a nonogram frame with an 8px margin.

It is **not** a validator, a platform, an institution, or an owner.  
It is a **free, forkable reference** anyone can read, build on, and adapt.

---

## Repository Map

| File | Role |
|------|------|
| `public/modal-triad-router.js` | 3 dialogs (`Scale \| Inner \| Open`), 6 cube faces, 5 Aegean vowels, 5 Coxeter clocks, 7 Fano pairs (+ complements = 16 Boolean rules), two-stage Open controller (`closed → outer-3d → outer-4d-Bb`) |
| `public/organon-parity-mask.js` | Parity Organ `SEED = 60`, `firstOctet = 0x69`, `dev = 0`; 6 books of Aristotle's *Organon* as a 6-bit mask (`CAT, INT, PRI, POS, TOP, SOP`) |
| `src/dali_nomogram_worker.ts` | Triple-nested controller (`f(f(f(x))) = f(x)`), `K16` delta law (`0x1D`), `BLOCK_B = [0,1,3,6,9,8,6,3]` (`W = 36`), chiral projection (`0x80 ↔ 0x81`), 4 significand arms (`Uu, Dd, Ll, Rr`), center `Ff` nomogram, outer `Bb` exponent |
| `public/triangulation-bridge.js` | Tripod max (`1..38`), prime triplets `(37,41,43) / (41,43,47) / (67,71,73)`, 5-step ramp `[270,180,90,180,270]`, 2-of-3 comparison, 225°/−135° triangulation |
| `public/xor-quadratic-bridge.js` | `8T` (car) / `6T` (cdr) anchors, chiral BQF `23x² + 4567xy + 89y²`, hinge mode `0x80/0x81`, transistor count `5 + 8x + 6y + 10` |
| `public/meridian-path-bridge.js` | `DEC_START = 168100000000`, `DEC_INNER = 8888168188888888`, `DEC_END = 9999168199999999`, prime gates `[23, 4567, 89]`, meridian canvas |
| `public/keymap-string-bridge.js` | 3 axes (`100..102`), 4 hi slots (`130..133`), body offset `0..40`, tail offset `0..99999999`, `wrapped88` flag, `role` (`Main \| Worker`), `full24` / `wire` / Braille |
| `public/styles.css` | Dark background, hover scale, flex layout, fixed compass/form, grid layouts, blur backdrop |
| `public/index.html` | State fields, header (`God Is ____?`), dialogs (`canvas`, `outer`, `inner`, `control-surface`, `range`), compass form, message form |
| `public/index.js` | `GridSync` (17-digit `pos`, `scaleMode`, `move`, `readSlices`, `broadcast`), `Compiler`, `Proxy`, `Sequencer`, `Processor`, `Client` |
| `public/broker.js` | `VariantModel` (`tense Is/Of/Was` → Square/Triangle/0-Sphere, `quadrant K_k/K_u/U_k/U_u`, `step 1..5` → `1/41 = 02439`), `Broker` socket handlers |
| `public/worker.js` | Offscreen canvas worker for the Outer view |
| `src/compose_ladder.mjs` | 19-row division ladder `168100000000 → 1` via 8 twos, 8 fives, 2 forty-ones; validated prefix proxy for `U[A-Z0-9]{3}168100000000`, `U[A-Z0-9]{3}0000168100000000`, `U[A-Z0-9]{7}168100000000` |

---

## The Core Invariant: `10000168100000000n`

The 17-digit sentinel is sliced into fixed-width fields:

```
10000168100000000
│    │    │
│    │    └── inner  00000000   (8-digit byte / ADC reading)
│    └─────── page   1681       (41² hinge; row-column junction)
└──────────── outer  0000       (ADC counterbalance)
```

`scaleMode` toggles between `Inner` (16×16) and `Outer` (41×41 = 1681).  
`move(North/South/West/East)` shifts `pos` by `hScale` or `1`, multiplied by `100000000n` in Outer mode.

---

## The Parity Organ

`SEED = 60`, 16 octets × 8 parity bits → `firstOctet = 0x69`, `dev = 0`, and the two pole checks:
- `parity3((60 ^ 64) & 7) == parity3(60 & 7)`
- `parity3((60 ^ 128) & 7) == parity3(60 & 7)`

The 6-bit **Organon mask** (0..63 = 6-dot Braille space) filters records:
```
bit 0 CAT  Categories
bit 1 INT  On Interpretation
bit 2 PRI  Prior Analytics
bit 3 POS  Posterior Analytics
bit 4 TOP  Topics
bit 5 SOP  Sophistical Refutations
```

---

## The Chiral Projection and Idempotence

`projectOnce(x, y, dir)`:
- `x < y` with `CW` → `hingeMode = 0x80` (affine)
- otherwise → `hingeMode = 0x81` (projective)
- `qCanon = 23·cx² + 4567·cx·cy + 89·cy²`

`tripleCompassProject(x, y, innerDir, outerDir)` verifies:
```
f1.cx === f3.cx ∧ f1.cy === f3.cy ∧ f1.qCanon === f3.qCanon ∧ f2.hingeMode === f3.hingeMode
```

---

## The 28-Byte Braille Frame

```
88U+010213112E16810000000088
⠸⠸⡕⠫⠰⠱⠰⠲⠱⠳⠱⠱⠲⡅⠱⠶⠸⠱⠰⠰⠰⠰⠰⠰⠰⠰⠸⠸
```

- 28 bytes (`0x1C`), 28 Braille cells.
- `head12 = 168100000000`, `trail8 = 00001681`.
- Mid sentinel `10000168100000001`, with `1681` at `slice(5, 9)`.
- SVG frame: `80 × 80` = `64 inner + 8 margin × 2`, with `data-head` and `data-trail`.

---

## Run

No build step is required for the static files. Serve `public/` and open `index.html`.

```bash
# From the repo root
python3 -m http.server 8080 --directory public
# or
npx serve public
```

For the Node modules, run them directly or through the test runner:

```bash
node public/modal-triad-router.js
node public/organon-parity-mask.js
node public/triangulation-bridge.js
node public/xor-quadratic-bridge.js
node public/meridian-path-bridge.js
node public/keymap-string-bridge.js
```

---

## Boundaries

- **No belief required.** Participation requires only honest attestation.
- **No identity required.** Anonymous, pseudonymous, or identified.
- **Consent before visibility.** You choose who may see a testament.
- **Exit always available.** Silence and withdrawal are permitted.
- **The measure is an instrument, not an entitlement to the meaning.**

---

## Lineage

- **OMI Tetragrammatron** — Citation / Validation / Projection / Carrier.
- **AEIOU Y-Cube** — the verified harmonic transducer.
- **Light Garden** — the physical transducer profile.
- **Speaker for the Untitled** — the witness and steward role.
- **Universal Life Protocol** — the open protocol and institutional frame.

---

## License

Free, forkable, CC BY-SA. It asks no one's permission to exist or persist.