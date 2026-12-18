{
const F = STK.fixtures, T = F.tuning;
const W = (pieces, start) => { const l = F.flat(pieces); if (start) l.start = start; return STK.createWorld(l, T()); };

// ---- sprinting
test('holding sprint makes you run faster', () => {
  const w = W(); F.sim(w, 1, F.hold('right', 'sprint'));
  assertNear(w.player.vx, 450, 0.01); assertEqual(w.player.sprinting, true);
});
test('without sprint you run at the normal speed and the bar stays full', () => {
  const w = W(); F.sim(w, 1, F.hold('right')); assertNear(w.player.vx, 300, 0.01); assertNear(w.player.sprint, 4, 0.001);
});
test('one second of sprinting uses one second of the bar', () => {
  const w = W(); F.sim(w, 1, F.hold('right', 'sprint')); assertNear(w.player.sprint, 3, 0.02);
});
test('the bar runs out after 4 seconds and then you run at the normal speed', () => {
  const w = W(); F.sim(w, 4.5, F.hold('right', 'sprint'));
  assertNear(w.player.sprint, 0, 0.001); assertNear(w.player.vx, 300, 0.01); assertEqual(w.player.sprinting, false);
});
test('an empty bar does not refill while sprint is still held', () => {
  const w = W(); F.sim(w, 6, F.hold('right', 'sprint')); assertNear(w.player.sprint, 0, 0.001);
});
test('one second of sprinting takes two seconds to get back', () => {
  const w = W(); F.sim(w, 1, F.hold('right', 'sprint')); F.sim(w, 1, F.hold('right'));
  assertNear(w.player.sprint, 3.5, 0.02);
  F.sim(w, 1, F.hold('right')); assertNear(w.player.sprint, 4, 0.02);
});
test('an empty bar takes 8 seconds to fill and never goes over full', () => {
  const w = W(); F.sim(w, 4.5, F.hold('right', 'sprint')); F.sim(w, 4, STK.noInput()); assertNear(w.player.sprint, 2, 0.02);
  F.sim(w, 6, STK.noInput()); assertNear(w.player.sprint, 4, 0.001);
});
test('holding sprint while standing still uses nothing', () => {
  const w = W(); F.sim(w, 1, F.hold('sprint')); assertNear(w.player.sprint, 4, 0.001); assertEqual(w.player.vx, 0);
});
test('a sprinting jump goes further than a normal jump', () => {
  const dist = (keys) => { const w = W(); F.sim(w, 0.2, F.hold.apply(F, keys)); const x0 = w.player.x;
    F.sim(w, STK.STEP, F.press.apply(F, ['jump'].concat(keys))); F.sim(w, 0.5, F.hold('right'));
    while (w.player.state === 'air') STK.stepWorld(w, F.hold('right'), STK.STEP); return w.player.x - x0; };
  assertNear(dist(['right']), 208, 6); assertNear(dist(['right', 'sprint']), 312, 8);
});
test('the bar does not drain in the air', () => {
  const w = W(); F.sim(w, 0.2, F.hold('right', 'sprint')); F.sim(w, STK.STEP, F.press('jump', 'right', 'sprint'));
  const before = w.player.sprint; F.sim(w, 0.4, F.hold('right', 'sprint'));
  assertEqual(w.player.state, 'air'); assertTrue(w.player.sprint >= before);
});
test('the bar is full again after a restart', () => {
  const run = STK.createRun(F.flat(), T());
  for (let i = 0; i < 240; i++) STK.stepRun(run, F.hold('right', 'sprint'));
  STK.restartRun(run); assertNear(run.world.player.sprint, 4, 0.001);
});
test('Shift is the sprint key in the real game, and sprint numbers are checked', () => {
  assertTrue(STK.buildKeyMap(STK.tuning.keys).ShiftLeft.includes('sprint'));
  assertEqual([STK.tuning.sprintSeconds, STK.tuning.sprintCooldown], [4, 8]);
  const t = T(); t.sprintSeconds = 0; assertTrue(STK.validate(t, [F.flat()]).some(m => m.includes('sprintSeconds')));
});

// ---- grass
test('touching grass sends you back to the start', () => {
  const l = F.flat([{type:'grass', x:0, y:500, w:3600, h:400}]); l.pieces[0].w = 300; l.fallY = 2000;
  const run = STK.createRun(l, T());
  let y = 0;
  for (let i = 0; i < 600 && run.attempts === 1; i++) { y = run.world.player.y; STK.stepRun(run, F.hold('right')); }
  assertEqual(run.attempts, 2); assertEqual(run.world.player.x, 100); assertTrue(y < 600, 'fell to ' + y);
});
test('grass is a piece the checker knows', () => {
  assertEqual(STK.validate(T(), [F.flat([{type:'grass', x:1, y:500, w:10, h:10}])]), []);
});

// ---- icy water
test('touching icy water sends you back to the start', () => {
  const l = F.flat([{type:'water', x:0, y:500, w:3600, h:400}]); l.pieces[0].w = 300; l.fallY = 2000;
  const run = STK.createRun(l, T()); let y = 0;
  for (let i = 0; i < 600 && run.attempts === 1; i++) { y = run.world.player.y; STK.stepRun(run, F.hold('right')); }
  assertEqual(run.attempts, 2); assertEqual(run.world.player.x, 100); assertTrue(y < 600, 'fell to ' + y);
});
test('water is a piece the checker knows', () => {
  assertEqual(STK.validate(T(), [F.flat([{type:'water', x:1, y:500, w:10, h:10}])]), []);
});
}
