# STK PARCOR Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A keyboard-played 2D parkour browser game with a dress-up menu, a tutorial level and a rooftop level, whose numbers and levels a child can edit in plain files.

**Architecture:** Plain `<script>` files hang everything off one global, `STK`. Game rules (world, player moves, scoring, saving, key state) are pure functions over plain objects with no DOM access, so they run under the Mac's built-in `jsc` for tests. Drawing, the menu and the frame loop sit on top and are checked by hand in the browser. The designer's files (`design/`) are data only.

**Tech Stack:** HTML, CSS, JavaScript (ES2017, no modules), Canvas 2D, `localStorage`. Tests: `jsc` via `sh tests/run.sh`, and the same tests in `tests.html`. No Node, no npm, no dependencies.

**Spec:** `docs/superpowers/specs/2026-12-13-stk-parcor-design.md`. Drawing: `docs/design-sheet.jpg`. Read both before starting.

## Global Constraints

- Project root: `/Users/joe117/Documents/Claude/Projects/nate-game`. All paths below are relative to it.
- No build step, no dependencies, no ES modules. `index.html` must work when double-clicked (`file://`) in Chrome and Safari on a Mac.
- Every game file only *defines* things on `STK` when loaded. Only `game/main.js` runs anything at load. `game/core.js` loads first; the rest in any order.
- Files in `game/` other than `main.js`, `draw.js` and `menu.js` never touch `document`, `window` or `localStorage` directly.
- Units: pixels and seconds. `y` grows downwards. The player's `x, y` is the middle of the feet.
- Rules run at a fixed step `STK.STEP = 1/120` seconds.
- `design/` holds data only: named numbers and lists, each with a one-line plain-word comment a child can read. No logic.
- All test files load into one shared scope under `jsc`, so each `tests/*.test.js` wraps its whole contents in a block (`{ ... }`). The test code in this plan is shown without that wrapper.
- Rules tests use the fixed numbers in `tests/fixtures.js`, never `design/tuning.js`, so the designer's edits cannot break them. Only the validation and playthrough tests read `design/`.
- Rules marked "(designer)" in the spec are not changed. Anything this plan or the builder decides beyond them is listed in `RULES.md` under "Claude guessed".
- No polish the spec doesn't list: no sound, particles or screen shake.
- Commit after each task. End commit messages with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.

## Review Focus

1. A typo in a design file stops it loading. Expected: an on-screen message naming the file, not a blank page. Test in Task 1.
2. The tab is hidden or the Mac stalls, so one frame lasts seconds. Expected: the game does not jump ahead or drop the figure through the floor. Test in Task 6.
3. The designer sets a speed very high. Expected: the figure still cannot pass through walls or floors. Test in Task 3.
4. Saved data is damaged, from an older shape, refers to clothes or levels that were since removed, or storage is unavailable. Expected: the game starts with sensible defaults. Test in Task 7.
5. Keyboard edge cases: Shift held makes A report as "A"; Space and arrows scroll the page; a key is held while the window loses focus. Expected: keys map by physical key, the page never scrolls, no key sticks. Test in Task 8.

## File Structure

```
index.html                 canvas, script tags, error box
tests.html                 runs the same tests in a browser
RULES.md                   every rule: "you decided" / "Claude guessed"
design/tuning.js           STK.tuning: every gameplay number, clothes list
design/levels/level1.js    STK.addLevel({...}) tutorial
design/levels/level2.js    STK.addLevel({...}) rooftops
game/core.js               STK global, STEP, addLevel, noInput
game/validate.js           checks design files, returns messages
game/world.js              level pieces, collision queries, moving platforms
game/player.js             the figure's moves and events
game/scoring.js            chains and run score
game/run.js                one attempt at a level: world + score + restart/finish
game/save.js               best scores, finished levels, outfit, unlocks
game/keys.js               key codes to actions, held/pressed state
game/draw.js               level, figure, clothes, HUD, debug boxes
game/menu.js               menu and results screens
game/main.js               loads, validates, frame loop, screen switching
tests/run.sh               runs all tests under jsc
tests/harness.js           test(), assert helpers, summary
tests/fixtures.js          fixed tuning and small test levels
tests/*.test.js            one per game file, plus playthrough.test.js
tests/finish.js            prints the summary, sets exit code
```

## Shared shapes

Defined once here; every task uses these names.

```js
// Input (from STK.noInput() or keys.frame())
{ held:    {left, right, jump, space, shift, front, back, restart},   // booleans
  pressed: {left, right, jump, space, shift, front, back, restart} }  // true only on the step the key went down

// Level piece types and fields (all numbers are pixels unless noted)
{type:'platform',       x, y, w, h}
{type:'ramp',           x, y, w, h}            // top surface runs from (x, y) down to (x+w, y+h)
{type:'trampoline',     x, y, w}               // top surface at y; throws to the right
{type:'hangingWall',    x, y, w, h}            // solid; placed so only a slide fits under
{type:'blueWall',       x, y, w, h, look}      // look: 'glow' or 'billboard'; not solid
{type:'movingPlatform', x, y, w, h, moveY, seconds}  // y travels y..y+moveY and back, one full cycle per `seconds`
{type:'gapWall',        x, y, w, h, gapY, gapH}      // solid except the hole from gapY to gapY+gapH
{type:'finish',         x, y, w, h}

// Level
{ name, background, platformColor, scenery,    // scenery: 'none' | 'rooftops'
  start: {x, y}, fallY, pieces: [...], prompts: [{x, text}] }

// Player (world.player)
{ x, y, vx, vy, facing,          // facing: 1 right, -1 left
  state,                         // 'ground' | 'air' | 'slide' | 'dive' | 'wallRide' | 'crash'
  rotation }                     // radians of the current flip, 0 when not flipping

// Events returned by STK.stepWorld
{type:'trick', trick}            // trick: 'frontFlip' | 'backFlip' | 'wallRide' | 'dive' | 'slideUnder'
{type:'grounded'}                // the figure is standing or walking (state 'ground') this step
{type:'crash'} {type:'fell'} {type:'finish'}
```

Test tuning (`STK.fixtures.tuning()`), used by every rules test:

```js
{ runSpeed:300, jumpHeight:120, gravity:2000, coyoteTime:0.1, jumpBuffer:0.1,
  slideSeconds:0.5, slideSpeed:420, rampSlideBoost:600,
  diveSpeed:520, diveDrop:100, wallRideSpeed:400,
  flipSeconds:0.4, crashSeconds:0.6, trampolinePower:900, trampolineAngle:25,
  bodyWidth:24, standHeight:60, lowHeight:24,
  points:{frontFlip:100, backFlip:100, wallRide:50, dive:40, slideUnder:30}, chainCap:5,
  clothes:{ head:[{name:'None',score:0,shape:'none',color:'#fff'},{name:'Cap',score:500,shape:'cap',color:'#e33'}],
            body:[{name:'None',score:0,shape:'none',color:'#fff'}],
            legs:[{name:'None',score:0,shape:'none',color:'#fff'}] } }
```

Test helpers in `tests/fixtures.js`:

- `STK.fixtures.flat(extraPieces)` → a Level: floor `{type:'platform', x:0, y:400, w:3000, h:40}`, `start:{x:100,y:400}`, `fallY:800`, finish `{x:2900,y:300,w:40,h:100}`, plus `extraPieces`.
- `STK.fixtures.hold(...names)` / `STK.fixtures.press(...names)` → an Input with those `held` (and for `press`, also `pressed`) set.
- `STK.fixtures.sim(world, seconds, input)` → steps `STK.stepWorld` at `STK.STEP` for `seconds` with `input` (its `pressed` applied on the first step only); returns all events.

---

### Task 1: Project shell, design files, validation

**Files:**
- Create: `.gitignore`, `index.html`, `tests.html`, `game/core.js`, `game/validate.js`, `design/tuning.js`, `design/levels/level1.js`, `tests/run.sh`, `tests/harness.js`, `tests/fixtures.js`, `tests/finish.js`, `tests/validate.test.js`

**Interfaces:**
- Produces:
  - `STK` global with `STK.STEP = 1/120`, `STK.levels = []`, `STK.tuning = null`, `STK.addLevel(level)`, `STK.noInput() -> Input`.
  - `STK.validate(tuning, levels) -> string[]` (empty when all is well).
  - `test(name, fn)`, `assertEqual(actual, expected, msg)`, `assertNear(actual, expected, tolerance, msg)`, `assertTrue(value, msg)`.
  - `sh tests/run.sh` prints one line per failure and ends with `ALL PASSED (N tests)` and exit 0, or `FAILED: k of N` and exit 1.
  - `STK.fixtures` as described under Shared shapes.

- [ ] **Step 1: `git init` in the project root; `.gitignore` with `.DS_Store`.**

- [ ] **Step 2: Write `tests/harness.js`, `tests/finish.js`, `tests/fixtures.js` and `tests/run.sh`.**

`run.sh` must not need editing when files are added:

```sh
#!/bin/sh
cd "$(dirname "$0")/.." || exit 1
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
for f in game/*.js design/tuning.js design/levels/*.js; do
  grep -q "src=\"$f\"" index.html || { echo "index.html is missing $f"; exit 1; }
done
RULES=$(ls game/*.js | grep -v -e game/core.js -e game/main.js -e game/draw.js -e game/menu.js)
"$JSC" game/core.js $RULES design/tuning.js design/levels/*.js \
  tests/harness.js tests/fixtures.js tests/*.test.js tests/finish.js
```

`finish.js` calls `quit(1)` on any failure. `harness.js` uses `print` under jsc and collects lines for `tests.html` when `print` is absent.

- [ ] **Step 3: Write the failing tests in `tests/validate.test.js`**

```js
test('real design files are valid', () => assertEqual(STK.validate(STK.tuning, STK.levels), []));
test('tuning file that did not load', () =>
  assertEqual(STK.validate(null, [STK.fixtures.flat()]),
    ['design/tuning.js did not load. Look for a typo such as a missing comma or bracket.']));
test('no levels loaded', () =>
  assertEqual(STK.validate(STK.fixtures.tuning(), []),
    ['No levels loaded. Check the files in design/levels for a typo.']));
test('number that is not a number', () => {
  const t = STK.fixtures.tuning(); t.jumpHeight = 'big';
  assertEqual(STK.validate(t, [STK.fixtures.flat()]),
    ['design/tuning.js: jumpHeight must be a number bigger than 0 (it is "big")']);
});
test('missing points entry', () => {
  const t = STK.fixtures.tuning(); delete t.points.dive;
  assertEqual(STK.validate(t, [STK.fixtures.flat()]),
    ['design/tuning.js: points.dive must be a number, 0 or bigger (it is missing)']);
});
test('unknown piece type', () => {
  const l = STK.fixtures.flat([{type:'trampolin', x:1, y:1, w:1}]);
  assertEqual(STK.validate(STK.fixtures.tuning(), [l]),
    ['Level 1 "Test", piece 3: "trampolin" is not a kind of piece. Kinds: platform, ramp, trampoline, hangingWall, blueWall, movingPlatform, gapWall, finish']);
});
test('piece missing a field', () => {
  const l = STK.fixtures.flat([{type:'trampoline', x:1, y:1}]);
  assertEqual(STK.validate(STK.fixtures.tuning(), [l]),
    ['Level 1 "Test", piece 3 (trampoline): w must be a number (it is missing)']);
});
test('level with no finish', () => {
  const l = STK.fixtures.flat(); l.pieces = l.pieces.filter(p => p.type !== 'finish');
  assertEqual(STK.validate(STK.fixtures.tuning(), [l]), ['Level 1 "Test" has no finish piece']);
});
test('clothes slot must start with a free item', () => {
  const t = STK.fixtures.tuning(); t.clothes.head[0].score = 10;
  assertEqual(STK.validate(t, [STK.fixtures.flat()]),
    ['design/tuning.js: the first head item must have score 0 so there is always something to wear']);
});
```

(`fixtures.flat()` names its level `"Test"`; its floor and finish are pieces 1 and 2.)

- [ ] **Step 4: Run `sh tests/run.sh`. Expected: FAIL, `STK.validate` is not defined.**

- [ ] **Step 5: Write `game/core.js`, `game/validate.js`, `design/tuning.js`, `design/levels/level1.js`, `index.html`, `tests.html`.**

- `validate` checks every top-level number in the test-tuning shape is finite and > 0, every `points.*` is finite and ≥ 0, `chainCap` ≥ 1, each clothes slot is a non-empty list whose items have `name`, numeric `score`, `shape`, `color`; each level has `name`, `start.x/y`, `fallY`, a `pieces` list with known types and the numeric fields listed under Shared shapes, and at least one `finish`. It collects every problem, in file order.
- `design/tuning.js` sets `STK.tuning` with the same keys as the test tuning, starting from the same values, each with a comment such as `// How high W jumps, in pixels. Bigger = floatier.` Clothes: three or four placeholder items per slot with rising `score`.
- `design/levels/level1.js`: for now a floor, a finish and `scenery:'none'`, `background:'#000'`, `platformColor:'#fff'`. Task 9 replaces it.
- `index.html`: a 960×540 `<canvas id="game">`, a hidden `<pre id="errors">`, script tags for `game/core.js`, the other game files, `design/tuning.js`, `design/levels/level1.js`, with `game/main.js` last (the tag may point at a file that does not exist yet). A `window` `error` listener, set in an inline script before the others, writes `"<file name>, line <n>: <message>"` into `#errors` and shows it.
- `tests.html`: loads the same files as `run.sh` and writes the harness output into the page.

- [ ] **Step 6: Run `sh tests/run.sh`. Expected: `ALL PASSED (9 tests)`.**

- [ ] **Step 7: Commit** (include `docs/`): `git add -A && git commit -m "chore: project shell, design files, validation"`

---

### Task 2: World and level pieces

**Files:**
- Create: `game/world.js`, `tests/world.test.js`

**Interfaces:**
- Consumes: Level and piece shapes; `STK.STEP`.
- Produces:
  - `STK.createWorld(level, tuning) -> world` with `world.level`, `world.tuning`, `world.time = 0`, `world.pieces` (one state object per level piece: a copy of its fields plus `id` (its index), and for `trampoline` `fallen:false`, for `movingPlatform` `offsetY:0`), `world.player = null` (Task 3 fills it).
  - `STK.movePieces(world, dt)`: advances `world.time` and each moving platform's `offsetY`.
  - `STK.solidRects(world) -> [{x, y, w, h, id}]`: every solid rectangle right now. Platforms, hanging walls, moving platforms at `y + offsetY`, each gap wall as the two rectangles above and below its hole. Not ramps, trampolines, blue walls or finishes.
  - `STK.groundYAt(world, x, fromY) -> {y, id, kind} | null`: the highest surface at or below `fromY` under point `x`, across solids, ramps and trampolines that have not fallen. `kind` is the piece type. On a ramp, `y` is interpolated along its slope.
  - `STK.overlapping(world, rect, type) -> piece | null`: the first piece of that type whose rectangle overlaps `rect`.

- [ ] **Step 1: Write the failing tests in `tests/world.test.js`**

```js
const W = (pieces) => STK.createWorld(STK.fixtures.flat(pieces), STK.fixtures.tuning());
test('moving platform goes down and comes back', () => {
  const w = W([{type:'movingPlatform', x:500, y:300, w:100, h:20, moveY:120, seconds:4}]);
  const mp = w.pieces[2];
  STK.movePieces(w, 1); assertNear(mp.offsetY, 60, 1);
  STK.movePieces(w, 1); assertNear(mp.offsetY, 120, 1);
  STK.movePieces(w, 2); assertNear(mp.offsetY, 0, 1);
});
test('gap wall is two solids around the hole', () => {
  const w = W([{type:'gapWall', x:500, y:100, w:20, h:300, gapY:300, gapH:40}]);
  const parts = STK.solidRects(w).filter(r => r.id === 2);
  assertEqual(parts.map(r => [r.y, r.h]), [[100, 200], [340, 60]]);
});
test('ground on a ramp follows the slope', () => {
  const w = W([{type:'ramp', x:500, y:200, w:200, h:100}]);
  assertNear(STK.groundYAt(w, 600, 0).y, 250, 0.01);
  assertEqual(STK.groundYAt(w, 600, 0).kind, 'ramp');
});
test('fallen trampoline is not ground', () => {
  const w = W([{type:'trampoline', x:500, y:350, w:80}]);
  assertEqual(STK.groundYAt(w, 540, 0).kind, 'trampoline');
  w.pieces[2].fallen = true;
  assertEqual(STK.groundYAt(w, 540, 0).kind, 'platform');
});
test('no ground over a hole', () => {
  const w = STK.createWorld({name:'T', start:{x:0,y:0}, fallY:800, pieces:[{type:'finish',x:0,y:0,w:1,h:1}]}, STK.fixtures.tuning());
  assertEqual(STK.groundYAt(w, 50, 0), null);
});
test('overlapping finds a blue wall', () => {
  const w = W([{type:'blueWall', x:500, y:200, w:300, h:150, look:'glow'}]);
  assertEqual(STK.overlapping(w, {x:520, y:250, w:24, h:60}, 'blueWall').id, 2);
  assertEqual(STK.overlapping(w, {x:100, y:250, w:24, h:60}, 'blueWall'), null);
});
```

- [ ] **Step 2: Run `sh tests/run.sh`. Expected: FAIL, `STK.createWorld` is not defined.**
- [ ] **Step 3: Implement `game/world.js`.** Moving platform offset is a triangle wave of `world.time` with period `seconds`. Add its script tag to `index.html`.
- [ ] **Step 4: Run `sh tests/run.sh`. Expected: `ALL PASSED (15 tests)`.**
- [ ] **Step 5: Commit:** `feat: level pieces and collision queries`

---

### Task 3: Walk, jump, fall, collide

**Files:**
- Create: `game/player.js`, `tests/player-basics.test.js`
- Modify: `game/world.js` (`createWorld` now sets `world.player`)

**Interfaces:**
- Consumes: everything Task 2 produces; Input and Player shapes.
- Produces:
  - `STK.createPlayer(level) -> Player` at `level.start`, `state:'ground'`, `facing:1`, `vx:0, vy:0, rotation:0`.
  - `STK.playerRect(world) -> {x, y, w, h}`: `bodyWidth × standHeight` in `ground`, `air`, `wallRide`, `crash`; `bodyWidth × lowHeight` in `slide` and `dive`; bottom centre at the player's `x, y`.
  - `STK.stepWorld(world, input, dt) -> Event[]`: calls `STK.movePieces`, then moves the player. This is the one entry point the rest of the game uses.

Rules this task pins:
- A/D set `vx` to `±runSpeed` and `facing`; neither held sets `vx` to 0 on the ground. Air control is the same as ground control.
- Jump start speed is `sqrt(2 * gravity * jumpHeight)` upwards.
- Coyote: jump still works for `coyoteTime` after walking off an edge. Buffer: a jump pressed up to `jumpBuffer` before landing fires on landing.
- Standing on a ramp or moving platform follows its surface; a moving platform carries the rider.
- Solids block from all sides; hitting a ceiling zeroes `vy`.
- No single move may exceed 8 pixels: if `speed * dt` is larger, the step is split into sub-moves.
- `y > level.fallY` emits `{type:'fell'}`. Overlapping a `finish` emits `{type:'finish'}`.
- Each step in state `ground` emits `{type:'grounded'}`.

- [ ] **Step 1: Write the failing tests in `tests/player-basics.test.js`**

```js
const F = STK.fixtures, T = F.tuning;
const W = (pieces) => STK.createWorld(F.flat(pieces), T());
test('D walks right at run speed', () => {
  const w = W(); F.sim(w, 1, F.hold('right'));
  assertNear(w.player.x, 400, 3); assertEqual(w.player.facing, 1); assertEqual(w.player.state, 'ground');
});
test('A walks left and faces left', () => {
  const w = W(); F.sim(w, 0.2, F.hold('left'));
  assertNear(w.player.x, 40, 3); assertEqual(w.player.facing, -1);
});
test('jump reaches jump height and lands', () => {
  const w = W(); let top = 400;
  F.sim(w, STK.STEP, F.press('jump'));
  for (let i = 0; i < 120; i++) { STK.stepWorld(w, STK.noInput(), STK.STEP); top = Math.min(top, w.player.y); }
  assertNear(top, 280, 3); assertEqual(w.player.state, 'ground'); assertNear(w.player.y, 400, 0.01);
});
test('cannot jump again in the air', () => {
  const w = W(); F.sim(w, 0.1, F.press('jump')); const vy = w.player.vy;
  F.sim(w, STK.STEP, F.press('jump')); assertTrue(w.player.vy > vy);
});
test('coyote time: jump just after running off an edge', () => {
  const l = F.flat(); l.pieces[0].w = 200; const w = STK.createWorld(l, T());
  F.sim(w, 0.4, F.hold('right'));                 // x ~ 220, past the edge by ~0.07 s
  assertEqual(w.player.state, 'air');
  F.sim(w, STK.STEP, F.press('jump')); assertTrue(w.player.vy < 0);
});
test('no coyote jump after the window', () => {
  const l = F.flat(); l.pieces[0].w = 200; const w = STK.createWorld(l, T());
  F.sim(w, 0.6, F.hold('right')); F.sim(w, STK.STEP, F.press('jump')); assertTrue(w.player.vy > 0);
});
test('jump buffer: pressed just before landing', () => {
  const w = W(); F.sim(w, STK.STEP, F.press('jump')); F.sim(w, 0.64, STK.noInput());  // about to land
  F.sim(w, 0.1, F.press('jump')); assertEqual(w.player.state, 'air'); assertTrue(w.player.vy < 0);
});
test('wall blocks walking', () => {
  const w = W([{type:'platform', x:300, y:200, w:20, h:200}]); F.sim(w, 2, F.hold('right'));
  assertNear(w.player.x, 288, 1);
});
test('very high speed still cannot pass a wall', () => {
  const t = T(); t.runSpeed = 20000;
  const w = STK.createWorld(F.flat([{type:'platform', x:300, y:200, w:20, h:200}]), t);
  F.sim(w, 1, F.hold('right')); assertNear(w.player.x, 288, 1);
});
test('very high gravity still cannot pass the floor', () => {
  const t = T(); t.gravity = 400000; const w = STK.createWorld(F.flat(), t);
  w.player.y = 0; w.player.state = 'air'; F.sim(w, 1, STK.noInput()); assertNear(w.player.y, 400, 0.01);
});
test('walking down a ramp stays on it', () => {
  const l = F.flat([{type:'ramp', x:100, y:200, w:200, h:100}]); l.start = {x:110, y:205};
  const w = STK.createWorld(l, T()); F.sim(w, 0.3, F.hold('right'));
  assertEqual(w.player.state, 'ground'); assertNear(w.player.y, 200 + (w.player.x - 100) / 2, 2);
});
test('moving platform carries the rider', () => {
  const l = F.flat([{type:'movingPlatform', x:80, y:200, w:100, h:20, moveY:100, seconds:4}]); l.start = {x:130, y:200};
  const w = STK.createWorld(l, T()); F.sim(w, 1, STK.noInput());
  assertNear(w.player.y, 250, 2); assertEqual(w.player.state, 'ground');
});
test('falling below fallY emits fell', () => {
  const l = F.flat(); l.pieces[0].w = 150; const w = STK.createWorld(l, T());
  assertTrue(F.sim(w, 3, F.hold('right')).some(e => e.type === 'fell'));
});
test('touching the finish emits finish', () => {
  const l = F.flat(); l.start = {x:2850, y:400}; const w = STK.createWorld(l, T());
  assertTrue(F.sim(w, 0.5, F.hold('right')).some(e => e.type === 'finish'));
});
test('standing emits grounded, jumping does not', () => {
  const w = W(); assertTrue(F.sim(w, STK.STEP, STK.noInput()).some(e => e.type === 'grounded'));
  F.sim(w, STK.STEP, F.press('jump'));
  assertEqual(F.sim(w, 0.1, STK.noInput()).filter(e => e.type === 'grounded').length, 0);
});
```

- [ ] **Step 2: Run `sh tests/run.sh`. Expected: FAIL, `STK.stepWorld` is not defined.**
- [ ] **Step 3: Implement `game/player.js` and set `world.player` in `createWorld`.** Move X then Y per sub-move, resolving against `STK.solidRects`; use `STK.groundYAt` for ramps and trampolines (trampoline bounce comes in Task 5; for now it is plain ground).
- [ ] **Step 4: Run `sh tests/run.sh`. Expected: `ALL PASSED (30 tests)`.**
- [ ] **Step 5: Commit:** `feat: walking, jumping and collision`

---

### Task 4: Slide and dive

**Files:**
- Modify: `game/player.js`
- Create: `tests/player-slide-dive.test.js`

**Interfaces:**
- Consumes: Task 3.
- Produces: states `slide` and `dive`; events `{type:'trick', trick:'slideUnder'}` and `{type:'trick', trick:'dive'}`.

Rules this task pins:
- Space pressed in `ground` starts a slide in the facing direction at `slideSpeed` for `slideSeconds`; A/D are ignored during it; then back to `ground`.
- A slide cannot end while there is not room to stand: it continues at `slideSpeed` until there is.
- On a ramp, a slide lasts as long as the figure is on the ramp and gains `rampSlideBoost` pixels/second every second, travelling downhill whatever the facing was. Speed above `slideSpeed` is kept after the ramp and through a slide off an edge.
- Sliding off an edge becomes `air`, keeping `vx`.
- W during a slide jumps, keeping `vx`.
- `slideUnder` is emitted once per hanging wall per slide, on the step the figure's rectangle first lies under that wall.
- Space pressed in `air` (not mid-flip, once per airtime) starts a dive: `vx = facing * diveSpeed`, `vy = diveDrop`, gravity still applies, A/D ignored; emits the `dive` trick at that moment.
- A dive that lands becomes a `slide` (fresh `slideSeconds`), keeping `vx` if it is above `slideSpeed`.

- [ ] **Step 1: Write the failing tests in `tests/player-slide-dive.test.js`**

```js
const F = STK.fixtures, T = F.tuning;
const W = (pieces, start) => { const l = F.flat(pieces); if (start) l.start = start; return STK.createWorld(l, T()); };
const tricks = (ev) => ev.filter(e => e.type === 'trick').map(e => e.trick);
test('space on the ground slides, then stands', () => {
  const w = W(); F.sim(w, 0.25, F.press('space'));
  assertEqual(w.player.state, 'slide'); assertNear(w.player.vx, 420, 1);
  assertEqual(STK.playerRect(w).h, 24);
  F.sim(w, 0.3, STK.noInput()); assertEqual(w.player.state, 'ground');
});
test('slide passes under a hanging wall and scores once', () => {
  const w = W([{type:'hangingWall', x:200, y:100, w:60, h:270}]);   // 30 px gap above the floor
  const ev = F.sim(w, 1, F.press('space'));
  assertTrue(w.player.x > 260); assertEqual(tricks(ev), ['slideUnder']);
});
test('walking cannot pass under a hanging wall', () => {
  const w = W([{type:'hangingWall', x:200, y:100, w:60, h:270}]); F.sim(w, 2, F.hold('right'));
  assertNear(w.player.x, 188, 1);
});
test('slide does not end under a wall', () => {
  const w = W([{type:'hangingWall', x:150, y:100, w:600, h:270}]); F.sim(w, 0.6, F.press('space'));
  assertEqual(w.player.state, 'slide');
});
test('sliding down a ramp speeds up and keeps the speed', () => {
  const w = W([{type:'ramp', x:100, y:100, w:600, h:300}], {x:110, y:105});
  F.sim(w, 0.8, F.press('space')); assertEqual(w.player.state, 'slide'); assertTrue(w.player.vx > 420);
});
test('space in the air dives forwards', () => {
  const w = W(); F.sim(w, 0.2, F.press('jump')); const ev = F.sim(w, STK.STEP, F.press('space'));
  assertEqual(w.player.state, 'dive'); assertNear(w.player.vx, 520, 1); assertEqual(tricks(ev), ['dive']);
  assertEqual(STK.playerRect(w).h, 24);
});
test('only one dive per airtime', () => {
  const w = W(); F.sim(w, 0.2, F.press('jump')); F.sim(w, 0.05, F.press('space'));
  assertEqual(tricks(F.sim(w, 0.05, F.press('space'))), []);
});
test('dive lands in a slide', () => {
  const w = W(); F.sim(w, 0.2, F.press('jump')); F.sim(w, STK.STEP, F.press('space'));
  let s = null; for (let i = 0; i < 240 && !s; i++) { STK.stepWorld(w, STK.noInput(), STK.STEP); if (w.player.y === 400) s = w.player.state; }
  assertEqual(s, 'slide');
});
test('dive fits through a gap wall, a jump does not', () => {
  const wall = {type:'gapWall', x:300, y:0, w:20, h:400, gapY:290, gapH:50};
  const a = W([wall]); F.sim(a, 0.45, F.hold('right')); F.sim(a, 0.12, {held:{right:true}, pressed:{jump:true}});
  F.sim(a, STK.STEP, F.press('space')); F.sim(a, 0.5, STK.noInput()); assertTrue(a.player.x > 320);
  const b = W([wall]); F.sim(b, 0.45, F.hold('right')); F.sim(b, 1, {held:{right:true}, pressed:{jump:true}});
  assertTrue(b.player.x < 300);
});
test('W during a slide jumps and keeps speed', () => {
  const w = W(); F.sim(w, 0.1, F.press('space')); F.sim(w, STK.STEP, F.press('jump'));
  assertEqual(w.player.state, 'air'); assertNear(w.player.vx, 420, 1);
});
```

(If the gap-wall numbers do not line up with the pinned physics, adjust the wall's `x`, `gapY` and the timings in that one test so the dive passes and the jump is blocked; do not change the rules.)

- [ ] **Step 2: Run `sh tests/run.sh`. Expected: FAIL in the new file.**
- [ ] **Step 3: Implement slide and dive in `game/player.js`.**
- [ ] **Step 4: Run `sh tests/run.sh`. Expected: `ALL PASSED (40 tests)`.**
- [ ] **Step 5: Commit:** `feat: slide and dive`

---

### Task 5: Wall ride, flips, crash, trampoline

**Files:**
- Modify: `game/player.js`
- Create: `tests/player-tricks.test.js`

**Interfaces:**
- Consumes: Tasks 3–4.
- Produces: states `wallRide` and `crash`; events `wallRide`, `frontFlip`, `backFlip` tricks and `{type:'crash'}`; trampoline `fallen` set by the player code.

Rules this task pins:
- Shift pressed while the figure's rectangle overlaps a `blueWall`, in `ground` or `air`, starts a ride: `vy = 0`, `vx = facing * wallRideSpeed`, no gravity, A/D ignored; emits the `wallRide` trick at that moment. The ride ends when the rectangle no longer overlaps that wall (state `air`, keeping `vx`), or on W (a normal jump, keeping `vx`).
- The same wall cannot be ridden again until the figure has been in `ground` or `slide`.
- Right Arrow / Left Arrow pressed in `air` (not `dive`, not `wallRide`) starts a rotation of one full turn lasting `flipSeconds`; `rotation` runs 0 → 2π (front) or 0 → −2π (back), then resets to 0 and emits `frontFlip` / `backFlip`. One press during a rotation is remembered and starts the next rotation when this one finishes.
- Landing with a rotation unfinished: state `crash` for `crashSeconds`, `vx = 0`, no input accepted, emits `{type:'crash'}`, `rotation` reset to 0; then `ground`. `grounded` is not emitted during `crash`.
- Landing on a trampoline that has not fallen (in any state, moving downwards): `vx = trampolinePower * sin(trampolineAngle°)`, `vy = -trampolinePower * cos(trampolineAngle°)`, state `air`, `facing = 1`, dive and wall-ride allowances reset. A landing with a rotation unfinished is still a bounce, but the rotation is cancelled and `crash` is emitted.
- The first flip started while airborne from a trampoline bounce sets that trampoline's `fallen = true` immediately.

- [ ] **Step 1: Write the failing tests in `tests/player-tricks.test.js`**

```js
const F = STK.fixtures, T = F.tuning;
const W = (pieces, start) => { const l = F.flat(pieces); if (start) l.start = start; return STK.createWorld(l, T()); };
const tricks = (ev) => ev.filter(e => e.type === 'trick').map(e => e.trick);
const has = (ev, type) => ev.some(e => e.type === type);
const BLUE = {type:'blueWall', x:200, y:250, w:400, h:150, look:'glow'};
test('shift near a blue wall rides it level', () => {
  const w = W([BLUE], {x:220, y:400}); F.sim(w, 0.1, F.press('jump')); const y = w.player.y;
  const ev = F.sim(w, 0.5, F.press('shift'));
  assertEqual(w.player.state, 'wallRide'); assertNear(w.player.y, y, 3); assertNear(w.player.vx, 400, 1);
  assertEqual(tricks(ev), ['wallRide']);
});
test('shift away from a wall does nothing', () => {
  const w = W([BLUE]); assertEqual(tricks(F.sim(w, 0.1, F.press('shift'))), []); assertEqual(w.player.state, 'ground');
});
test('ride ends at the end of the wall', () => {
  const w = W([BLUE], {x:220, y:400}); F.sim(w, 0.1, F.press('jump')); F.sim(w, 1.2, F.press('shift'));
  assertTrue(w.player.x > 600); assertTrue(w.player.state !== 'wallRide');
});
test('W jumps off a ride', () => {
  const w = W([BLUE], {x:220, y:400}); F.sim(w, 0.1, F.press('jump')); F.sim(w, 0.2, F.press('shift'));
  F.sim(w, STK.STEP, F.press('jump')); assertEqual(w.player.state, 'air'); assertTrue(w.player.vy < 0);
});
test('same wall cannot be ridden twice in one airtime', () => {
  const w = W([BLUE], {x:220, y:400}); F.sim(w, 0.1, F.press('jump')); F.sim(w, 0.1, F.press('shift'));
  F.sim(w, STK.STEP, F.press('jump')); assertEqual(tricks(F.sim(w, 0.05, F.press('shift'))), []);
});
test('front flip completes and scores', () => {
  const w = W(); F.sim(w, 0.05, F.press('jump')); const ev = F.sim(w, 0.45, F.press('front'));
  assertEqual(tricks(ev), ['frontFlip']); assertEqual(w.player.rotation, 0);
});
test('back flip turns the other way', () => {
  const w = W(); F.sim(w, 0.05, F.press('jump')); F.sim(w, 0.2, F.press('back'));
  assertTrue(w.player.rotation < 0);
});
test('no flips on the ground', () => {
  const w = W(); assertEqual(tricks(F.sim(w, 0.6, F.press('front'))), []); assertEqual(w.player.rotation, 0);
});
test('landing mid flip is a crash', () => {
  const w = W(); F.sim(w, 0.4, F.press('jump')); const ev = F.sim(w, 0.4, F.press('front'));
  assertTrue(has(ev, 'crash')); assertEqual(tricks(ev), []); assertEqual(w.player.state, 'crash');
  assertTrue(!has(F.sim(w, 0.3, F.hold('right')), 'grounded')); assertEqual(w.player.vx, 0);
  F.sim(w, 0.4, STK.noInput()); assertEqual(w.player.state, 'ground');
});
test('a second press queues a second flip', () => {
  const t = T(); t.jumpHeight = 600; const w = STK.createWorld(F.flat(), t);
  F.sim(w, 0.05, F.press('jump')); F.sim(w, 0.1, F.press('front'));
  assertEqual(tricks(F.sim(w, 0.9, F.press('front'))), ['frontFlip', 'frontFlip']);
});
const TRAMP = {type:'trampoline', x:150, y:380, w:100};
test('trampoline throws forwards and up', () => {
  const w = W([TRAMP], {x:200, y:300}); w.player.state = 'air'; F.sim(w, 0.4, STK.noInput());
  assertTrue(w.player.vx > 300); assertTrue(w.player.y < 380); assertEqual(w.player.state, 'air');
});
test('bouncing without a flip leaves the trampoline', () => {
  const w = W([TRAMP], {x:200, y:300}); w.player.state = 'air'; F.sim(w, 2, STK.noInput());
  assertEqual(w.pieces[2].fallen, false);
});
test('flipping off the trampoline makes it fall at once', () => {
  const w = W([TRAMP], {x:200, y:300}); w.player.state = 'air'; F.sim(w, 0.4, STK.noInput());
  F.sim(w, STK.STEP, F.press('front')); assertEqual(w.pieces[2].fallen, true);
});
test('a flip from a normal jump does not drop a trampoline', () => {
  const w = W([TRAMP], {x:600, y:400}); F.sim(w, 0.05, F.press('jump')); F.sim(w, 0.5, F.press('front'));
  assertEqual(w.pieces[2].fallen, false);
});
```

- [ ] **Step 2: Run `sh tests/run.sh`. Expected: FAIL in the new file.**
- [ ] **Step 3: Implement in `game/player.js`.**
- [ ] **Step 4: Run `sh tests/run.sh`. Expected: `ALL PASSED (54 tests)`.**
- [ ] **Step 5: Commit:** `feat: wall ride, flips, crash and trampolines`

---

### Task 6: Scoring and runs

**Files:**
- Create: `game/scoring.js`, `game/run.js`, `tests/scoring.test.js`, `tests/run.test.js`

**Interfaces:**
- Consumes: `STK.createWorld`, `STK.stepWorld`, Event shapes.
- Produces:
  - `STK.createScore() -> {banked: 0, chain: []}` (`chain` is a list of trick names).
  - `STK.chainValue(chain, tuning) -> number`: sum of `tuning.points[trick]` × `min(chain.length, tuning.chainCap)`.
  - `STK.applyEvents(score, events, tuning)`: `trick` appends to the chain; `grounded` adds `chainValue` to `banked` and empties the chain; `crash` empties the chain without adding.
  - `STK.createRun(level, tuning) -> run` with `run.world`, `run.score`, `run.status = 'playing'`, `run.finalScore = null`, `run.attempts = 1`, `run.leftover = 0`.
  - `STK.restartRun(run)`: fresh world from the same level and tuning, fresh score, `attempts + 1`, status `'playing'`.
  - `STK.stepRun(run, input)`: one `STK.STEP`. `fell`, or `input.pressed.restart`, restarts. `finish` adds the chain in progress to `banked`, sets `finalScore = banked`, status `'finished'`. Does nothing once finished.
  - `STK.advance(run, keys, frameSeconds)`: adds `min(frameSeconds, 0.1)` to `run.leftover` and calls `stepRun` once per whole `STK.STEP` in it, asking `keys.frame()` for a fresh Input before each step. Count steps with a small tolerance (`1e-9`) so that 0.1 seconds is exactly 12 steps despite rounding.
  - `STK.runDisplayScore(run) -> number`: `banked` plus the current chain's value (for the HUD).

- [ ] **Step 1: Write the failing tests**

`tests/scoring.test.js`:

```js
const T = STK.fixtures.tuning();
const trick = (t) => ({type:'trick', trick:t});
test('one trick is worth its points', () => assertEqual(STK.chainValue(['frontFlip'], T), 100));
test('chain multiplies by its length', () => assertEqual(STK.chainValue(['frontFlip','dive','wallRide'], T), (100+40+50)*3));
test('multiplier stops at the cap', () => assertEqual(STK.chainValue(Array(7).fill('dive'), T), 40*7*5));
test('grounded banks the chain', () => {
  const s = STK.createScore(); STK.applyEvents(s, [trick('dive'), trick('slideUnder'), {type:'grounded'}], T);
  assertEqual(s.banked, 140); assertEqual(s.chain, []);
});
test('crash loses only the chain in progress', () => {
  const s = STK.createScore();
  STK.applyEvents(s, [trick('dive'), {type:'grounded'}, trick('frontFlip'), {type:'crash'}, {type:'grounded'}], T);
  assertEqual(s.banked, 40);
});
```

`tests/run.test.js`:

```js
const F = STK.fixtures, T = F.tuning;
const steps = (run, n, input) => { for (let i = 0; i < n; i++) STK.stepRun(run, i === 0 ? input : {held: input.held, pressed: {}}); };
test('falling restarts with score zero and trampolines back', () => {
  const l = F.flat([{type:'trampoline', x:120, y:380, w:60}]); l.pieces[0].w = 400; const run = STK.createRun(l, T());
  run.score.banked = 500; run.world.pieces[2].fallen = true; run.world.player.x = 500; run.world.player.state = 'air';
  steps(run, 240, STK.noInput());
  assertEqual(run.attempts, 2); assertEqual(run.score.banked, 0); assertEqual(run.world.pieces[2].fallen, false);
  assertEqual(run.world.player.x, 100); assertEqual(run.status, 'playing');
});
test('R restarts', () => { const run = STK.createRun(F.flat(), T()); run.score.banked = 90; steps(run, 1, F.press('restart'));
  assertEqual(run.attempts, 2); assertEqual(run.score.banked, 0); });
test('finishing banks the run, including a chain in the air', () => {
  const l = F.flat(); l.start = {x:2700, y:400}; const run = STK.createRun(l, T());
  steps(run, 1, F.press('jump')); steps(run, 20, STK.noInput()); steps(run, 240, F.press('space'));
  assertEqual(run.status, 'finished'); assertEqual(run.finalScore, 40);
});
test('nothing changes after finishing', () => {
  const l = F.flat(); l.start = {x:2890, y:400}; const run = STK.createRun(l, T()); steps(run, 5, STK.noInput());
  const x = run.world.player.x; steps(run, 60, F.hold('left')); assertEqual(run.world.player.x, x);
});
test('a very long frame is capped at a tenth of a second', () => {
  const run = STK.createRun(F.flat(), T()); let asked = 0;
  STK.advance(run, {frame: () => { asked++; return F.hold('right'); }}, 30);
  assertEqual(asked, 12); assertNear(run.world.player.x, 130, 1);
});
test('leftover time carries to the next frame', () => {
  const run = STK.createRun(F.flat(), T()); let asked = 0; const keys = {frame: () => { asked++; return STK.noInput(); }};
  STK.advance(run, keys, 0.006); assertEqual(asked, 0); STK.advance(run, keys, 0.006); assertEqual(asked, 1);
});
```

- [ ] **Step 2: Run `sh tests/run.sh`. Expected: FAIL, `STK.chainValue` is not defined.**
- [ ] **Step 3: Implement `game/scoring.js` and `game/run.js`; add both script tags.**
- [ ] **Step 4: Run `sh tests/run.sh`. Expected: `ALL PASSED (65 tests)`.**
- [ ] **Step 5: Commit:** `feat: scoring chains and runs`

---

### Task 7: Saving, level order, clothes unlocks

**Files:**
- Create: `game/save.js`, `tests/save.test.js`

**Interfaces:**
- Consumes: `tuning.clothes`.
- Produces (storage is any object with `getItem(key)` and `setItem(key, value)`, or `null`; key `'stk-parcor-save-v1'`):
  - `STK.loadSave(storage, tuning, levelCount) -> save` where `save = {best: number[levelCount], finished: boolean[levelCount], outfit: {head, body, legs}}` (outfit values are indexes into the clothes lists). Missing, unreadable or wrongly shaped data gives all zeros / false / index 0. Arrays are padded or cut to `levelCount`. An outfit index that is out of range, or points at an item not unlocked, becomes 0.
  - `STK.storeSave(storage, save)`: writes JSON; swallows any storage error.
  - `STK.bankRun(save, levelIndex, score) -> {newBest: boolean, unlocked: string[]}`: marks the level finished, raises `best` if beaten, and lists the names of clothes newly unlocked by the change.
  - `STK.totalScore(save) -> number`: sum of `best`.
  - `STK.isLevelOpen(save, i) -> boolean`: level 0 always; otherwise `finished[i-1]`.
  - `STK.isUnlocked(item, save) -> boolean`: `totalScore(save) >= item.score`.
  - `STK.cycleOutfit(save, tuning, slot, direction)`: moves `outfit[slot]` to the next unlocked item in that direction, wrapping, skipping locked ones.

- [ ] **Step 1: Write the failing tests in `tests/save.test.js`**

```js
const T = STK.fixtures.tuning();
const mem = (v) => ({v, getItem() { return this.v; }, setItem(k, x) { this.v = x; }});
const fresh = {best:[0,0], finished:[false,false], outfit:{head:0, body:0, legs:0}};
test('no saved data gives a fresh save', () => assertEqual(STK.loadSave(mem(null), T, 2), fresh));
test('no storage at all gives a fresh save', () => assertEqual(STK.loadSave(null, T, 2), fresh));
test('garbage gives a fresh save', () => assertEqual(STK.loadSave(mem('{oops'), T, 2), fresh));
test('wrong shapes give a fresh save', () => assertEqual(STK.loadSave(mem('{"best":"lots","outfit":7}'), T, 2), fresh));
test('storage that throws gives a fresh save and storing does not throw', () => {
  const bad = {getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); }};
  assertEqual(STK.loadSave(bad, T, 2), fresh); STK.storeSave(bad, fresh);
});
test('round trip', () => { const m = mem(null); const s = STK.loadSave(m, T, 2); STK.bankRun(s, 0, 700); s.outfit.head = 1;
  STK.storeSave(m, s); assertEqual(STK.loadSave(m, T, 2), {best:[700,0], finished:[true,false], outfit:{head:1, body:0, legs:0}}); });
test('a level was added since saving', () =>
  assertEqual(STK.loadSave(mem('{"best":[50],"finished":[true],"outfit":{"head":0,"body":0,"legs":0}}'), T, 3).best, [50,0,0]));
test('saved clothes that no longer exist or are locked reset to the first', () => {
  assertEqual(STK.loadSave(mem('{"best":[900],"finished":[true],"outfit":{"head":9,"body":0,"legs":0}}'), T, 1).outfit.head, 0);
  assertEqual(STK.loadSave(mem('{"best":[10],"finished":[true],"outfit":{"head":1,"body":0,"legs":0}}'), T, 1).outfit.head, 0);
});
test('best only goes up; a worse run still counts as finished', () => {
  const s = STK.loadSave(null, T, 2);
  assertEqual(STK.bankRun(s, 0, 300), {newBest:true, unlocked:[]});
  assertEqual(STK.bankRun(s, 0, 100), {newBest:false, unlocked:[]}); assertEqual(s.best[0], 300);
});
test('unlocks use best scores added together', () => {
  const s = STK.loadSave(null, T, 2); STK.bankRun(s, 0, 300);
  assertEqual(STK.bankRun(s, 1, 250), {newBest:true, unlocked:['Cap']}); assertEqual(STK.totalScore(s), 550);
});
test('levels open in order', () => {
  const s = STK.loadSave(null, T, 3); assertEqual([0,1,2].map(i => STK.isLevelOpen(s, i)), [true,false,false]);
  STK.bankRun(s, 0, 0); assertEqual([0,1,2].map(i => STK.isLevelOpen(s, i)), [true,true,false]);
});
test('cycling skips locked clothes', () => {
  const s = STK.loadSave(null, T, 1); STK.cycleOutfit(s, T, 'head', 1); assertEqual(s.outfit.head, 0);
  STK.bankRun(s, 0, 500); STK.cycleOutfit(s, T, 'head', 1); assertEqual(s.outfit.head, 1);
  STK.cycleOutfit(s, T, 'head', 1); assertEqual(s.outfit.head, 0);
});
```

- [ ] **Step 2: Run `sh tests/run.sh`. Expected: FAIL, `STK.loadSave` is not defined.**
- [ ] **Step 3: Implement `game/save.js`; add its script tag.**
- [ ] **Step 4: Run `sh tests/run.sh`. Expected: `ALL PASSED (77 tests)`.**
- [ ] **Step 5: Commit:** `feat: saving, level order and clothes unlocks`

---

### Task 8: Keys, drawing, frame loop: a playable level

**Files:**
- Create: `game/keys.js`, `game/draw.js`, `game/main.js`, `tests/keys.test.js`

**Interfaces:**
- Consumes: `STK.validate`, `STK.createRun`, `STK.advance`, `STK.runDisplayScore`, `STK.playerRect`, `STK.solidRects`, world and player shapes.
- Produces:
  - `STK.actionForCode(code) -> string | null`: `KeyA`→`left`, `KeyD`→`right`, `KeyW`→`jump`, `Space`→`space`, `ShiftLeft` and `ShiftRight`→`shift`, `ArrowRight`→`front`, `ArrowLeft`→`back`, `KeyR`→`restart`; for the menu, `Enter`→`enter`, `KeyS`→`down`, `Escape`→`escape`, `Backquote`→`debug`. Anything else `null`.
  - `STK.createKeys() -> keys` with `keys.down(code) -> boolean` (true when the code is one of ours, meaning the caller should `preventDefault`), `keys.up(code)`, `keys.blur()` (releases everything), `keys.frame() -> Input` (the `pressed` flags are true for keys that went down since the last `frame()` call and are then cleared; a key-repeat `down` for a key already held is not a new press). `held`/`pressed` carry all the action names above.
  - `STK.drawRun(ctx, run, save, tuning, debug)` and `STK.drawFigure(ctx, pose, outfit, tuning)` where `pose = {x, y, state, facing, rotation, time}`.
  - `STK.start()` in `main.js`.

Drawing decisions:
- Canvas is 960×540, scaled with CSS to fit the window, keeping its shape, on a black page.
- Camera: the player sits 35% from the left edge; the view never shows left of `x = 0`. Vertical: the camera follows the player's `y` smoothly so the figure stays in the middle third.
- Level 1 look (designer): background `level.background`, pieces filled with `level.platformColor`. Blue walls are a translucent blue panel with a soft blue glow (`shadowBlur`), brighter while the figure overlaps one. Finish is a chequered block. Trampolines are a tilted pad on two legs, as in the drawing; a fallen one drops off the bottom of the screen over about half a second. Moving platforms are drawn like platforms.
- Figure: a stick figure about `standHeight` tall drawn with lines, with simple poses per state (running legs that swing with `time`, a tucked spin using `rotation`, a low stretched pose for `slide` and `dive`, a sideways run for `wallRide`, a sprawl for `crash`). Clothes are drawn on top from the outfit's items by `shape` and `color`; supported shapes are whatever the placeholder list in `design/tuning.js` uses, plus `none`.
- HUD: score (`STK.runDisplayScore`) top left, current chain as `x3` beside it when longer than one, best score top right, level name top centre. Tutorial prompts are drawn in the world at their `x`, above the ground, in the platform colour.
- Debug (toggled with the `` ` `` key): outlines of `STK.solidRects`, ramps, the player rectangle, and a text line with `state`, `vx`, `vy`.

`main.js` decisions:
- On load: run `STK.validate`; if it returns anything, show the messages in `#errors` and stop. Otherwise load the save and (until Task 9 adds the menu) start a run of level 1.
- `keydown`/`keyup` on `window` feed `keys`; call `preventDefault` when `keys.down` returns true. `blur` and `visibilitychange` call `keys.blur()`.
- Each animation frame: `STK.advance(run, keys, secondsSinceLastFrame)`, then draw. When the run finishes, `STK.bankRun`, `STK.storeSave`, and (until Task 9) start the level again after a key press.

- [ ] **Step 1: Write the failing tests in `tests/keys.test.js`**

```js
test('keys map by physical key', () => {
  assertEqual(['KeyA','KeyD','KeyW','Space','ShiftLeft','ShiftRight','ArrowRight','ArrowLeft','KeyR','KeyQ'].map(STK.actionForCode),
    ['left','right','jump','space','shift','shift','front','back','restart',null]);
});
test('down reports whether the key is ours', () => { const k = STK.createKeys();
  assertEqual(k.down('Space'), true); assertEqual(k.down('ArrowLeft'), true); assertEqual(k.down('KeyQ'), false); });
test('pressed is true for one frame only', () => { const k = STK.createKeys(); k.down('KeyW');
  const a = k.frame(), b = k.frame(); assertEqual([a.held.jump, a.pressed.jump, b.held.jump, b.pressed.jump], [true, true, true, false]); });
test('key repeat is not a new press', () => { const k = STK.createKeys(); k.down('KeyW'); k.frame(); k.down('KeyW');
  assertEqual(k.frame().pressed.jump, false); });
test('a quick tap between frames still counts', () => { const k = STK.createKeys(); k.down('KeyW'); k.up('KeyW');
  const a = k.frame(); assertEqual([a.pressed.jump, a.held.jump], [true, false]); });
test('either shift holds shift', () => { const k = STK.createKeys(); k.down('ShiftLeft'); k.down('ShiftRight'); k.up('ShiftLeft');
  assertEqual(k.frame().held.shift, true); });
test('losing focus releases everything', () => { const k = STK.createKeys(); k.down('KeyD'); k.frame(); k.blur();
  assertEqual(k.frame().held.right, false); });
```

- [ ] **Step 2: Run `sh tests/run.sh`. Expected: FAIL, `STK.actionForCode` is not defined.**
- [ ] **Step 3: Implement `game/keys.js`. Run `sh tests/run.sh`. Expected: `ALL PASSED (84 tests)`.**
- [ ] **Step 4: Implement `game/draw.js` and `game/main.js`; add script tags.**
- [ ] **Step 5: Check in the browser.** Open `index.html` in Chrome (`open -a "Google Chrome" index.html`). Expected: black screen, white floor, a stick figure that walks, jumps, slides, dives and flips; the score rises on a landed flip; `` ` `` shows boxes; no console errors. Then put a deliberate typo in `design/tuning.js` (delete a comma) and reload: an on-screen message names `tuning.js`. Set `jumpHeight: 'big'` and reload: the validation message shows. Undo both.
- [ ] **Step 6: Commit:** `feat: keyboard, drawing and frame loop`

---

### Task 9: Level 1, the tutorial

**Files:**
- Modify: `design/levels/level1.js`, `design/tuning.js` (starting values only, if needed)
- Create: `tests/playthrough.test.js`

**Interfaces:**
- Consumes: `STK.createRun`, `STK.stepRun`, `STK.levels`, `STK.tuning`.
- Produces: `STK.fixtures.playthrough(level, tuning, script, maxSeconds) -> {finished, score, attempts, x}` in `tests/playthrough.test.js`. `script` is a list of `{at: x, hold: [names], press: [names]}`; when the player's `x` first reaches `at`, `press` fires once and `hold` replaces the held set from then on. Stops at finish, at the first restart, or at `maxSeconds`.

Level 1 layout, left to right, following `docs/design-sheet.jpg` (designer):

1. Start platform. Prompt: `A and D to move`.
2. A gap, then a ramp sloping down to the right. Prompts: `W to jump`, then at the top of the ramp `Space to slide down`.
3. A trampoline at the foot of the ramp, lower than everything else, throwing the figure up and right onto the next platform. Prompt: `Right Arrow or Left Arrow to flip`.
4. A long platform with a hanging wall. Prompt: `Space to slide under`.
5. A gap wider than a jump with a blue-glow wall hanging over it. Prompt: `Shift to wall ride the blue glow`.
6. A platform, a moving platform going up and down, a platform. No prompt.
7. A gap wall whose hole is in mid-air. Prompt: `W then Space to dive through`.
8. A platform with the finish. 

Layout rules:
- `background:'#000'`, `platformColor:'#fff'`, `scenery:'none'`.
- Below the trampoline's landing platform, and under every gap, there is nothing: a miss is always a fall past `fallY`.
- The ramp's bottom edge must line up with the trampoline so a slide down the ramp lands on it.
- The wall-ride gap cannot be crossed with a jump or a dive alone.
- The gap wall's hole fits `lowHeight` but not `standHeight`, and sits at a height a jump reaches.
- The level is finishable with the values in `design/tuning.js`.

- [ ] **Step 1: Write the failing tests in `tests/playthrough.test.js`**

```js
test('level 1 can be finished', () => {
  const r = STK.fixtures.playthrough(STK.levels[0], STK.tuning, LEVEL1_SCRIPT, 60);
  assertTrue(r.finished, 'stopped at x=' + Math.round(r.x)); assertTrue(r.score > 0);
});
test('level 1 holding right alone falls', () => {
  const r = STK.fixtures.playthrough(STK.levels[0], STK.tuning, [{at:0, hold:['right']}], 60);
  assertEqual(r.finished, false);
});
test('level 1 has every teaching piece and a prompt for each key', () => {
  const kinds = STK.levels[0].pieces.map(p => p.type);
  ['ramp','trampoline','hangingWall','blueWall','movingPlatform','gapWall','finish'].forEach(k => assertTrue(kinds.includes(k), k));
  const text = STK.levels[0].prompts.map(p => p.text).join(' ');
  ['A and D','W','Space','Shift','Arrow'].forEach(k => assertTrue(text.includes(k), k));
});
```

`LEVEL1_SCRIPT` is a `const` at the top of the test file, written alongside the level: hold right throughout, with presses for jump, slide, a flip off the trampoline, slide under the wall, shift at the blue wall, and jump + dive at the gap wall.

- [ ] **Step 2: Run `sh tests/run.sh`. Expected: the three new tests FAIL.**
- [ ] **Step 3: Write the level and the script together until the tests pass.** Give each piece in `level1.js` a short comment (`// the ramp you slide down`). Tune starting values in `design/tuning.js` only if the level needs it.
- [ ] **Step 4: Run `sh tests/run.sh`. Expected: `ALL PASSED (87 tests)`.**
- [ ] **Step 5: Play it in Chrome from start to finish by hand.** Expected: each prompt is readable where its move is needed; the trampoline drops after a flip and is back after R; the blue wall glows; finishing shows the score. Adjust positions that feel unfair, keeping the tests green.
- [ ] **Step 6: Commit:** `feat: level 1 tutorial`

---

### Task 10: Menu, dress-up, results

**Files:**
- Create: `game/menu.js`
- Modify: `game/main.js`, `index.html`

**Interfaces:**
- Consumes: `STK.createKeys`, `STK.drawFigure`, save functions from Task 7, `STK.createRun`.
- Produces: `STK.createMenu(save, tuning, levels) -> menu`; `STK.updateMenu(menu, input) -> {play: levelIndex} | null`; `STK.drawMenu(ctx, menu, time)`; `STK.drawResults(ctx, result)` where `result = {levelName, score, best, newBest, unlocked: string[], nextOpen: boolean}`.

Decisions:
- Screens in `main.js`: `menu` → `play` → `results` → `menu`. The game starts on the menu.
- Menu layout follows the drawing: title `STK PARCOR` at the top; the stick figure large in the middle with a `<` and `>` arrow beside its head, body and legs; under it the name of each chosen item. To the right, the level list: name and best score per level, locked levels greyed with `Finish <previous level name> first`. Bottom: total score and `Next unlock: <item name> at <score>` (or nothing when all are unlocked), and the line `W/S choose · A/D change · Enter play`.
- Rows: head, body, legs, level. W/S move between rows; A/D cycle the row (`STK.cycleOutfit` for clothes; the level row moves between open levels only). Enter or Space plays the selected level. The arrows and levels are also clickable. Every outfit change is saved at once.
- Locked clothes are never selectable. Under each slot, the next locked item in that slot is shown greyed with the score it needs (`Cap · 500`), and a count line reads `<unlocked> of <total>`.
- During play, Escape returns to the menu without banking.
- Results screen: level name, `Score`, `Best` (with `New best!` when beaten), each newly unlocked item as `Unlocked: <name>`, `Level <n+1> is open!` when this run opened it, and `Enter to continue · R to play again`.

- [ ] **Step 1: Implement `game/menu.js` and the screen switching in `main.js`; add the script tag.**
- [ ] **Step 2: Run `sh tests/run.sh`. Expected: `ALL PASSED (87 tests)`.**
- [ ] **Step 3: Check in Chrome.** Expected: menu appears first; A/D on a clothes row with nothing unlocked stays on the first item; finishing Level 1 with enough points shows `Unlocked: …`; back on the menu the item can be worn and the figure wears it in play; reload keeps the outfit, best score and open levels; Escape during play returns to the menu with the best score unchanged. In the browser console, `localStorage.setItem('stk-parcor-save-v1', '{oops')` then reload: the menu appears with a fresh save.
- [ ] **Step 4: Commit:** `feat: menu, dress-up and results`

---

### Task 11: Level 2, rooftops

**Files:**
- Create: `design/levels/level2.js`
- Modify: `index.html` (script tag), `game/draw.js` (rooftop scenery), `tests/playthrough.test.js`

**Interfaces:**
- Consumes: level shape; `STK.fixtures.playthrough`.
- Produces: `scenery:'rooftops'` drawing.

Level 2 layout (designer):

1. Start rooftop, then a big gap to the second roof. "Big" means a plain jump from a standstill falls short: it needs a running jump, and a dive makes it comfortable.
2. A billboard (`blueWall` with `look:'billboard'`) spanning the gap from the second roof to the third. The gap cannot be crossed without riding it.
3. A trampoline on the third roof throwing up to a higher fourth roof. The fourth roof cannot be reached without it.
4. The last roof: a run-up, then a gap to the finish that a slide, then W, then Space reaches and a plain running jump does not. The finish is a `finish` piece standing in the gap's far side so the dive carries the figure into it.

Look: `scenery:'rooftops'` draws a night-sky background with a far layer of building silhouettes that scrolls slower than the level, and each `platform` as the top of a building whose wall runs down off the bottom of the screen with a few lit windows. A billboard is drawn as a framed sign on posts with the same blue glow. Colours come from `level.background` and `level.platformColor`. No prompts in this level.

- [ ] **Step 1: Add the failing tests to `tests/playthrough.test.js`**

```js
test('level 2 can be finished', () => {
  const r = STK.fixtures.playthrough(STK.levels[1], STK.tuning, LEVEL2_SCRIPT, 60);
  assertTrue(r.finished, 'stopped at x=' + Math.round(r.x)); assertTrue(r.score > 0);
});
test('level 2 cannot be finished without the billboard ride', () => {
  const r = STK.fixtures.playthrough(STK.levels[1], STK.tuning, LEVEL2_SCRIPT.map(s => ({...s, press: (s.press || []).filter(p => p !== 'shift')})), 60);
  assertEqual(r.finished, false);
});
test('level 2 ending needs the dive', () => {
  const r = STK.fixtures.playthrough(STK.levels[1], STK.tuning, LEVEL2_SCRIPT.map(s => ({...s, press: (s.press || []).filter(p => p !== 'space')})), 60);
  assertEqual(r.finished, false);
});
test('level 2 has a billboard and a trampoline', () => {
  const p = STK.levels[1].pieces;
  assertTrue(p.some(x => x.type === 'blueWall' && x.look === 'billboard')); assertTrue(p.some(x => x.type === 'trampoline'));
});
```

- [ ] **Step 2: Run `sh tests/run.sh`. Expected: the new tests FAIL (and `index.html is missing design/levels/level2.js` until the tag is added).**
- [ ] **Step 3: Write `design/levels/level2.js` and `LEVEL2_SCRIPT` together until the tests pass; add the script tag; draw the rooftop scenery.**
- [ ] **Step 4: Run `sh tests/run.sh`. Expected: `ALL PASSED (91 tests)`.**
- [ ] **Step 5: Play both levels in Chrome.** Expected: Level 2 is locked until Level 1 is finished; the billboard glows blue; the final dive ends the level in mid-air and its points count.
- [ ] **Step 6: Commit:** `feat: level 2 rooftops`

---

### Task 12: Rules page, designer notes, both browsers

**Files:**
- Create: `RULES.md`, `README.md`
- Modify: `design/tuning.js` and `design/levels/*.js` (comments only)

**Interfaces:**
- Consumes: the finished game.

- [ ] **Step 1: Write `RULES.md` for the designer, in short plain sentences.** Two sections. "You decided": every rule tagged (designer) in the spec, including the ones he accepted after review (wall ride, trampoline, combos, R to restart, dive wall, levels in order). "Claude guessed, change it if you want": every other rule the game follows, each as one line with the name in `design/tuning.js` that controls it where one exists. It must include at least: points per trick and that flips score most; the combo multiplier and its cap; score only counts at the finish; clothes unlock from best scores added together; the placeholder clothes; jump grace and jump buffer; crash length; one dive per jump; one ride per wall per jump; a second flip can be queued; tutorial prompt wording; menu keys and clickable arrows; Escape to the menu; the debug key; no sound yet. End with the open design questions from the spec's "Open items for the designer".

- [ ] **Step 2: Write `README.md`, one screen long:** how to play (double-click `index.html`), how to change a number (`design/tuning.js`, save, refresh), how to change or add a level (copy a level file, add one `<script>` line in `index.html` next to the others; the piece kinds and their fields), what the red error box means, how to run the tests (`sh tests/run.sh`) and that a failing "can be finished" test means a change made a level impossible.

- [ ] **Step 3: Read every comment in `design/` as a child would.** Each number says what it does and which way is "more". Fix any that don't.

- [ ] **Step 4: Run `sh tests/run.sh`. Expected: `ALL PASSED (91 tests)`.**

- [ ] **Step 5: Check both browsers from `file://`.** `open -a "Google Chrome" index.html` and `open -a Safari index.html`. In each: the menu loads with no console errors; Level 1 can be finished; the score, outfit and open levels survive a reload; Space and the arrow keys do not scroll the page; holding Shift while pressing A/D still moves; `tests.html` shows `ALL PASSED (91 tests)`. If Safari does not keep saves on `file://`, note in `README.md` that Chrome is the browser to use, or that `python3 -m http.server` from the project folder and `http://localhost:8000` works in both.

- [ ] **Step 6: Commit:** `docs: rules page and designer notes`
