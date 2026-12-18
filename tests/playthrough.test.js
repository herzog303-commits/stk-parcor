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
  { at: 3550, hold: R, press: ['jump'] },    // jump...
  { at: 3645, hold: R, press: ['space'] }    // ...and dive through the hole in the wall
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
  ['A and D','W to jump','S to slide','I to wall ride','L or J'].forEach(k => assertTrue(text.includes(k), k));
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
const flatJump = (extra) => {
  const F = STK.fixtures, w = STK.createWorld(F.flat(extra), STK.tuning);
  F.sim(w, 0.1, STK.noInput());
  return F.sim(w, STK.STEP, F.press('jump')).concat(F.sim(w, STK.STEP, F.press('front')), F.sim(w, 3, STK.noInput()));
};
test('a jump from flat ground is too short to land a flip', () => {
  const ev = flatJump();
  assertEqual(ev.filter(e => e.type === 'trick').length, 0); assertTrue(ev.some(e => e.type === 'crash'), 'should crash');
});
test('a trampoline gives enough air for a flip, even landing on a higher roof after a slow reaction', () => {
  const F = STK.fixtures, l = F.flat([{type:'trampoline', x:150, y:520, w:130}]);
  l.pieces[0].x = 420; l.start = {x:200, y:480}; l.fallY = 2000;            // landing roof is 120 above the trampoline
  const w = STK.createWorld(l, STK.tuning); w.player.state = 'air';
  for (let i = 0; i < 240 && w.player.trampolineId === null; i++) STK.stepWorld(w, F.hold('right'), STK.STEP);
  assertTrue(w.player.trampolineId !== null, 'never bounced');
  F.sim(w, 0.1, F.hold('right'));
  const ev = F.sim(w, 3, F.press('front'));
  assertEqual(ev.filter(e => e.type === 'trick').map(e => e.trick), ['frontFlip']); assertEqual(ev.some(e => e.type === 'crash'), false);
});
// Levels 3 and up. Each step is [where the robot is, the action it presses]. It holds right the whole time.
const LATER_SCRIPTS = [
  { level: 3, steps: [[262,'shift'], [1390,'space'], [1970,'space'], [3015,'jump'], [3895,'jump'], [4485,'jump'], [5300,'jump'], [5395,'space']] },
  { level: 4, steps: [[285,'jump'], [1005,'jump'], [1235,'jump'], [1465,'jump'], [2132,'shift'], [3285,'jump'], [4232,'shift'], [5455,'jump'], [6135,'jump'], [6770,'jump'], [6865,'space']] },
  { level: 5, steps: [[195,'jump'], [762,'shift'], [1915,'jump'], [2985,'front'], [3890,'space'], [4415,'jump'], [5290,'space'], [5885,'jump'], [6700,'jump'], [6795,'space']] },
  { level: 6, steps: [[385,'front'], [1385,'jump'], [1635,'jump'], [2275,'jump'], [3195,'jump'], [3425,'jump'], [3655,'jump'], [4250,'space'], [4945,'front'], [5930,'space'], [6955,'jump'], [7495,'jump'], [7725,'jump'], [7955,'jump'], [8690,'jump'], [8785,'space']] },
  { level: 7, steps: [[190,'space'], [695,'jump'], [1285,'jump'], [1985,'jump'], [2940,'space'], [4155,'front'], [5132,'shift'], [6455,'front'], [7365,'jump'], [7905,'jump'], [8135,'jump'], [8365,'jump'], [9100,'jump'], [9195,'space']] }
];
LATER_SCRIPTS.forEach(({ level, steps }) => {
  const script = [{ at: 0, hold: R }].concat(steps.map(([at, key]) => ({ at, hold: R, press: [key] })));
  test('level ' + level + ' can be finished', () => {
    const r = STK.fixtures.playthrough(STK.levels[level - 1], STK.tuning, script, 120);
    assertTrue(r.finished, 'stopped at x=' + Math.round(r.x)); assertTrue(r.score > 0);
  });
  test('level ' + level + ' holding right alone does not finish', () => {
    const r = STK.fixtures.playthrough(STK.levels[level - 1], STK.tuning, [{ at: 0, hold: R }], 120);
    assertEqual(r.finished, false);
  });
});
test('levels 3 to 7 are city rooftops with the new pieces', () => {
  const kinds = new Set();
  STK.levels.slice(2, 7).forEach(l => { assertEqual(l.scenery, 'rooftops'); l.pieces.forEach(p => kinds.add(p.type)); });
  ['spikes', 'crumblePlatform', 'fan'].forEach(k => assertTrue(kinds.has(k), k));
});
// The farm levels. A step is [where the robot is, the action it presses, 'sprint' if it holds Shift from there on].
const FARM_SCRIPTS = [
  { level: 8, steps: [[190, 'space'], [726, 'jump'], [1382, 'shift'], [2705, 'front'], [3610, 'space'], [4242, 'shift'], [5510, 'jump'], [5605, 'space']] },
  { level: 9, steps: [[285, 'jump'], [920, null, 'sprint'], [1258, 'jump', 'sprint'], [1520, null], [2105, 'jump'], [2335, 'jump'], [2565, 'jump'], [3255, 'jump'], [4125, 'front'], [5102, 'shift'], [6230, 'space'], [6930, 'jump'], [7025, 'space']] },
  { level: 10, steps: [[285, 'jump'], [535, 'jump'], [1175, 'jump'], [2050, 'space'], [2690, 'space'], [3782, 'shift'], [4870, null, 'sprint'], [5208, 'jump', 'sprint'], [5470, null], [6055, 'jump'], [6285, 'jump'], [6515, 'jump'], [7135, 'jump'], [7390, 'space'], [8370, 'jump'], [8465, 'space']] },
  { level: 11, steps: [[215, 'jump'], [470, 'space'], [1525, 'front'], [2525, 'jump'], [2775, 'jump'], [3390, 'space'], [3995, 'jump'], [4225, 'jump'], [4455, 'jump'], [4685, 'jump'], [5475, 'front'], [6376, 'jump'], [7020, 'space'], [8036, 'jump'], [8740, 'jump'], [8835, 'space']] },
  { level: 12, steps: [[150, null, 'sprint'], [488, 'jump', 'sprint'], [765, null], [1377, 'shift'], [2530, 'jump'], [2785, 'space'], [3641, 'jump'], [4250, 'jump'], [4480, 'jump'], [4710, 'jump'], [4940, 'jump'], [5630, 'jump'], [6515, 'front'], [7500, 'space'], [8545, 'jump'], [9445, 'jump'], [9700, 'space'], [10700, 'jump'], [10795, 'space']] },
  { level: 13, steps: [[285, 'jump'], [1057, 'shift'], [2210, 'jump'], [3071, 'jump'], [3351, 'jump'], [3980, 'jump'], [4230, 'jump'], [4805, null, 'sprint'], [5143, 'jump', 'sprint'], [5430, null], [5956, 'jump'], [6236, 'jump'], [6850, 'space'], [7895, 'jump'], [8150, 'space'], [8990, null, 'sprint'], [9328, 'jump', 'sprint'], [9605, null], [10145, 'space'], [10845, 'jump'], [10940, 'space']] },
  { level: 14, steps: [[385, 'front'], [1370, 'space'], [2415, 'jump'], [2670, 'space'], [3536, 'jump'], [3816, 'jump'], [4445, 'jump'], [5340, 'front'], [6270, 'jump'], [7105, null, 'sprint'], [7443, 'jump', 'sprint'], [7730, null], [8350, 'space'], [9465, 'jump'], [10210, 'jump'], [10440, 'jump'], [10670, 'jump'], [10900, 'jump'], [11130, 'jump'], [11820, 'jump'], [12070, 'jump'], [12825, 'jump'], [12920, 'space']] },
  { level: 15, steps: [[262, 'shift'], [1390, 'space'], [1700, 'space'], [2330, 'space'], [3350, 'space'], [3660, 'space'], [4235, 'jump'], [4490, 'space'], [5465, 'jump'], [6260, 'jump'], [6510, 'jump'], [7320, 'front'], [8185, null, 'sprint'], [8523, 'jump', 'sprint'], [8810, null], [9395, 'jump'], [9625, 'jump'], [9855, 'jump'], [10085, 'jump'], [10315, 'jump'], [10896, 'jump'], [11176, 'jump'], [11782, 'shift'], [12935, 'jump'], [13950, 'jump'], [14045, 'space']] }
];
const farmScript = steps => [{ at: 0, hold: R }].concat(steps.map(([at, key, sprint]) =>
  ({ at, hold: sprint ? ['right', 'sprint'] : R, press: key ? [key] : [] })));
FARM_SCRIPTS.forEach(({ level, steps }) => {
  test('level ' + level + ' can be finished', () => {
    const r = STK.fixtures.playthrough(STK.levels[level - 1], STK.tuning, farmScript(steps), 120);
    assertTrue(r.finished, 'stopped at x=' + Math.round(r.x)); assertTrue(r.score > 0);
  });
  test('level ' + level + ' holding right alone does not finish', () => {
    const r = STK.fixtures.playthrough(STK.levels[level - 1], STK.tuning, [{ at: 0, hold: R }], 120);
    assertEqual(r.finished, false);
  });
});
test('levels 8 to 15 are farms with grass under every roof, and between them use every kind of piece', () => {
  const kinds = new Set();
  STK.levels.slice(7, 15).forEach(l => {
    assertEqual(l.scenery, 'farm');
    l.pieces.forEach(p => kinds.add(p.type));
    l.pieces.filter(p => p.type === 'platform').forEach(p => assertTrue(l.pieces.some(g =>
      g.type === 'grass' && g.x <= p.x + p.w / 2 && g.x + g.w >= p.x + p.w / 2 && g.y > p.y), l.name + ' roof at ' + p.x));
  });
  const farmKinds = STK.PIECE_KINDS.filter(k => k !== 'water');     // water belongs to the snow levels
  farmKinds.forEach(k => assertTrue(kinds.has(k), k));
  farmKinds.forEach(k => assertTrue(STK.levels[14].pieces.some(p => p.type === k), 'last level: ' + k));
});
test('the farm levels get longer as they go', () => {
  const ends = STK.levels.slice(7, 15).map(l => l.pieces.find(p => p.type === 'finish').x);
  for (let i = 1; i < ends.length; i++) assertTrue(ends[i] > ends[i - 1], 'level ' + (i + 8));
});
test('falling off a farm roof lands on the grass and restarts', () => {
  const run = STK.createRun(STK.levels[7], STK.tuning); let y = 0;
  for (let i = 0; i < 1200 && run.attempts === 1; i++) { y = run.world.player.y; STK.stepRun(run, STK.fixtures.hold('left')); }
  assertEqual(run.attempts, 2); assertTrue(y < 700, 'fell to ' + y);
});
test('the wide farm gaps need the sprint, and the fan gaps need the dive', () => {
  const steps = FARM_SCRIPTS[2].steps, level = STK.levels[9];
  const noSprint = farmScript(steps.map(([at, key]) => [at, key]));
  const noDive = farmScript(steps.map(([at, key, s], i) => [at, i === steps.length - 3 && key === 'space' ? null : key, s]));
  assertEqual(STK.fixtures.playthrough(level, STK.tuning, noSprint, 120).finished, false);
  assertEqual(STK.fixtures.playthrough(level, STK.tuning, noDive, 120).finished, false);
});
// The snow levels. Same kind of steps as the farm levels.
const SNOW_SCRIPTS = [
  { level: 16, steps: [[215, 'jump'], [1090, 'space'], [1250, 'jump'], [1815, 'jump'], [2735, 'jump'], [2965, 'jump'], [3195, 'jump'], [3425, 'jump'], [3980, null, 'sprint'], [4318, 'jump', 'sprint'], [4670, 'jump', 'sprint'], [4830, null], [5420, 'space'], [6512, 'shift'], [7720, 'space'], [8140, 'jump'], [9330, 'jump'], [9425, 'space']] },
  { level: 17, steps: [[215, 'jump'], [470, 'space'], [1350, 'space'], [1510, 'jump'], [2145, 'jump'], [2395, 'jump'], [3082, 'shift'], [4405, 'front'], [5335, 'jump'], [5620, 'space'], [6582, 'shift'], [7670, null, 'sprint'], [8008, 'jump', 'sprint'], [8295, null], [8880, 'jump'], [9110, 'jump'], [9340, 'jump'], [9555, 'space'], [10355, 'jump'], [10450, 'space']] },
  { level: 18, steps: [[270, 'space'], [1315, 'jump'], [3470, 'space'], [3890, 'jump'], [4940, 'space'], [5250, 'space'], [5872, 'shift'], [7045, 'jump'], [7275, 'jump'], [7505, 'jump'], [7720, 'space'], [8452, 'shift'], [9540, null, 'sprint'], [9878, 'jump', 'sprint'], [10230, 'jump', 'sprint'], [10390, null], [10886, 'jump'], [11166, 'jump'], [11840, 'jump'], [11935, 'space']] },
  { level: 19, steps: [[270, 'space'], [1276, 'jump'], [1556, 'jump'], [2115, 'jump'], [2370, 'space'], [3275, 'jump'], [3560, 'space'], [4410, null, 'sprint'], [4748, 'jump', 'sprint'], [5100, 'jump', 'sprint'], [5260, null], [5865, 'jump'], [6565, 'space'], [6725, 'jump'], [7290, 'jump'], [7545, 'space'], [8425, 'space'], [8735, 'space'], [9330, 'jump'], [9560, 'jump'], [9790, 'jump'], [10005, 'space'], [10745, 'space'], [11165, 'jump'], [12355, 'jump'], [12450, 'space']] },
  { level: 20, steps: [[270, 'space'], [2685, 'front'], [3670, 'space'], [4090, 'jump'], [5335, 'front'], [6335, 'jump'], [6585, 'jump'], [7200, 'space'], [7360, 'jump'], [7995, 'jump'], [8740, 'jump'], [8970, 'jump'], [9200, 'jump'], [9415, 'space'], [10100, 'jump'], [10385, 'space'], [11355, 'space'], [12335, null, 'sprint'], [12673, 'jump', 'sprint'], [13025, 'jump', 'sprint'], [13185, null], [13835, 'jump'], [13930, 'space']] }
];
SNOW_SCRIPTS.forEach(({ level, steps }) => {
  test('level ' + level + ' can be finished', () => {
    const r = STK.fixtures.playthrough(STK.levels[level - 1], STK.tuning, farmScript(steps), 120);
    assertTrue(r.finished, 'stopped at x=' + Math.round(r.x)); assertTrue(r.score > 0);
  });
  test('level ' + level + ' holding right alone does not finish', () => {
    const r = STK.fixtures.playthrough(STK.levels[level - 1], STK.tuning, [{ at: 0, hold: R }], 120);
    assertEqual(r.finished, false);
  });
});
test('levels 16 to 20 are snow levels with icy water under every ledge', () => {
  assertEqual(STK.levels.length, 20);
  STK.levels.slice(15).forEach(l => {
    assertEqual(l.scenery, 'snow');
    l.pieces.filter(p => p.type === 'platform').forEach(p => assertTrue(l.pieces.some(g =>
      g.type === 'water' && g.x <= p.x + p.w / 2 && g.x + g.w >= p.x + p.w / 2 && g.y > p.y), l.name + ' ledge at ' + p.x));
  });
});
test('falling off a snow ledge lands in the water and restarts', () => {
  const run = STK.createRun(STK.levels[15], STK.tuning); let y = 0;
  for (let i = 0; i < 1200 && run.attempts === 1; i++) { y = run.world.player.y; STK.stepRun(run, STK.fixtures.hold('left')); }
  assertEqual(run.attempts, 2); assertTrue(y < 700, 'fell to ' + y);
});
test('a combo needs both of its moves', () => {
  // Level 16: without each jump in turn, or each slide in turn, the robot never finishes.
  const steps = SNOW_SCRIPTS[0].steps, level = STK.levels[15];
  steps.forEach((s, i) => { if (!s[1]) return;
    const cut = farmScript(steps.map((t, j) => j === i ? [t[0], null, t[2]] : t));
    assertEqual(STK.fixtures.playthrough(level, STK.tuning, cut, 120).finished, false, 'without step ' + i);
  });
});
}
