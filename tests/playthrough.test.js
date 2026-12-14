{
// A robot player. It holds and presses keys when the figure reaches each "at" position.
// If one of these tests fails after you change a number or a level, the level may have become impossible.
STK.fixtures.playthrough = function (level, tuning, script, maxSeconds) {
  const run = STK.createRun(level, tuning);
  let held = {}, next = 0;
  for (let i = 0; i < maxSeconds / STK.STEP; i++) {
    const input = STK.noInput();
    while (next < script.length && run.world.player.x >= script[next].at) {
      held = {}; (script[next].hold || []).forEach(k => { held[k] = true; });
      (script[next].press || []).forEach(k => { input.pressed[k] = true; input.held[k] = true; });
      next++;
    }
    Object.keys(held).forEach(k => { input.held[k] = true; });
    const x = run.world.player.x, banked = STK.runDisplayScore(run);
    STK.stepRun(run, input);
    if (run.status === 'finished') return { finished: true, score: run.finalScore, attempts: 1, x: run.world.player.x };
    if (run.attempts > 1) return { finished: false, score: banked, attempts: 2, x: x };
  }
  return { finished: false, score: STK.runDisplayScore(run), attempts: 1, x: run.world.player.x };
};

const R = ['right'];
const LEVEL1_SCRIPT = [
  { at: 0,    hold: R },
  { at: 470,  hold: R, press: ['jump'] },    // over the first gap
  { at: 800,  hold: R, press: ['space'] },   // slide down the ramp
  { at: 1215, hold: R, press: ['front'] },   // flip off the trampoline
  { at: 1640, hold: R, press: ['space'] },   // slide under the hanging wall
  { at: 2070, hold: R, press: ['shift'] },   // wall ride over the big gap
  { at: 2935, hold: R, press: ['jump'] },    // onto the moving platform
  { at: 3185, hold: R, press: ['jump'] },    // and off it
  { at: 3600, hold: R, press: ['jump'] },    // jump...
  { at: 3660, hold: R, press: ['space'] }    // ...and dive through the hole in the wall
];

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

const LEVEL2_SCRIPT = [
  { at: 0,    hold: R },
  { at: 485,  hold: R, press: ['jump'] },    // running jump over the big gap
  { at: 1110, hold: R, press: ['shift'] },   // ride the billboard
  { at: 2235, hold: R, press: ['front'] },   // flip off the trampoline
  { at: 2700, hold: R, press: ['space'] },   // slide for speed...
  { at: 2830, hold: R, press: ['jump'] },    // ...jump...
  { at: 2940, hold: R, press: ['space'] }    // ...and dive into the finish line
];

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
}
