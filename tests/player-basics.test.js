{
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
test('landing on a moving platform while it is rising never falls through', () => {
  let missed = 0;
  for (let d = 1; d < 80; d += 0.37) {
    const l = F.flat([{type:'movingPlatform', x:400, y:150, w:200, h:20, moveY:120, seconds:4}]);
    const w = STK.createWorld(l, T());
    w.time = 2.2; STK.movePieces(w, 0);                 // the second half of its trip: on the way back up
    const mp = w.pieces[2];
    w.player.x = 500; w.player.y = mp.y + mp.offsetY - d; w.player.state = 'air';
    F.sim(w, 0.5, STK.noInput());
    if (w.player.groundId !== 2) missed++;
  }
  assertEqual(missed, 0);
});
}
