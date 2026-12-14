{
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
}
