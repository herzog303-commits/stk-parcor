{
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
}
