{
const F = STK.fixtures, T = F.tuning;
const W = (pieces, start) => { const l = F.flat(pieces); if (start) l.start = start; return STK.createWorld(l, T()); };
const has = (ev, type) => ev.some(e => e.type === type);

// ---- spikes
test('touching spikes sends you back to the start', () => {
  const l = F.flat([{type:'spikes', x:300, y:380, w:40, h:20}]); const run = STK.createRun(l, T());
  run.score.banked = 70;
  for (let i = 0; i < 240 && run.attempts === 1; i++) STK.stepRun(run, F.hold('right'));
  assertEqual(run.attempts, 2); assertEqual(run.world.player.x, 100); assertEqual(run.score.banked, 0);
});
test('jumping over spikes is safe', () => {
  const w = W([{type:'spikes', x:300, y:380, w:40, h:20}], {x:250, y:400});
  const ev = F.sim(w, 1, F.press('jump', 'right')); assertEqual(has(ev, 'fell'), false); assertTrue(w.player.x > 360);
});

// ---- crumbling platforms
const CR = {type:'crumblePlatform', x:3100, y:400, w:200, h:20, seconds:0.5};
test('a crumbling platform holds you at first', () => {
  const w = W([CR], {x:3200, y:400}); F.sim(w, 0.4, STK.noInput());
  assertEqual(w.player.state, 'ground'); assertNear(w.player.y, 400, 0.01);
});
test('a crumbling platform falls a moment after you step on it', () => {
  const w = W([CR], {x:3200, y:400}); F.sim(w, 0.7, STK.noInput());
  assertEqual(w.pieces[2].fallen, true); assertEqual(w.player.state, 'air'); assertTrue(w.player.y > 400);
});
test('a crumbling platform nobody touched stays', () => {
  const w = W([CR]); F.sim(w, 3, STK.noInput()); assertEqual(w.pieces[2].fallen, false);
  assertTrue(STK.solidRects(w).some(r => r.id === 2));
});
test('a fallen crumbling platform is back after a restart', () => {
  const l = F.flat([CR]); l.start = {x:3200, y:400}; const run = STK.createRun(l, T());
  for (let i = 0; i < 600 && run.attempts === 1; i++) STK.stepRun(run, STK.noInput());
  assertEqual(run.attempts, 2); assertEqual(run.world.pieces[2].fallen, false);
});

// ---- fans
const FAN = {type:'fan', x:300, y:100, w:100, h:300, power:700};
const peak = (w, seconds, input) => { let top = w.player.y; F.sim(w, 0.02, input);
  for (let i = 0; i < seconds * 120; i++) { STK.stepWorld(w, STK.noInput(), STK.STEP); top = Math.min(top, w.player.y); } return top; };
test('a fan lifts a jumping figure far higher than a jump', () => {
  const plain = peak(W([], {x:350, y:400}), 2, F.press('jump'));
  const lifted = peak(W([FAN], {x:350, y:400}), 2, F.press('jump'));
  assertNear(plain, 280, 2); assertTrue(lifted < 100, 'peak ' + lifted);
});
test('a fan does nothing to a figure standing on the ground', () => {
  const w = W([FAN], {x:350, y:400}); F.sim(w, 1, STK.noInput()); assertEqual(w.player.state, 'ground'); assertNear(w.player.y, 400, 0.01);
});
test('a fan gives enough air to land a flip', () => {
  const t = STK.tuning, l = F.flat([FAN]); l.start = {x:350, y:400}; const w = STK.createWorld(l, t);
  F.sim(w, STK.STEP, F.press('jump')); F.sim(w, 0.3, STK.noInput());
  const ev = F.sim(w, 4, F.press('front'));
  assertEqual(ev.filter(e => e.type === 'trick').map(e => e.trick), ['frontFlip']); assertEqual(has(ev, 'crash'), false);
});

// ---- the checker knows them
test('new pieces are checked like the others', () => {
  const l = F.flat([{type:'spikes', x:1, y:1, w:10, h:10}, {type:'crumblePlatform', x:1, y:1, w:10, h:10, seconds:1}, {type:'fan', x:1, y:1, w:10, h:10, power:500}]);
  assertEqual(STK.validate(T(), [l]), []);
  const bad = F.flat([{type:'fan', x:1, y:1, w:10, h:10}]);
  assertTrue(STK.validate(T(), [bad])[0].includes('power'));
});
}
