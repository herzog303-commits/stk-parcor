{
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
test('the clock counts play time and stops at the finish', () => {
  const l = F.flat(); l.start = {x:2700, y:400}; const run = STK.createRun(l, T());
  assertEqual(run.time, 0); steps(run, 60, STK.noInput()); assertNear(run.time, 0.5, 0.001);
  steps(run, 600, F.hold('right')); assertEqual(run.status, 'finished');
  assertNear(run.finalTime, run.time, 1e-9); assertTrue(run.finalTime > 0.9 && run.finalTime < 1.4, String(run.finalTime));
  const t = run.time; steps(run, 60, STK.noInput()); assertEqual(run.time, t);
});
test('falling or pressing R puts the clock back to zero', () => {
  const run = STK.createRun(F.flat(), T()); steps(run, 120, STK.noInput()); steps(run, 1, F.press('restart'));
  assertEqual(run.time, 0); steps(run, 12, STK.noInput()); assertNear(run.time, 0.1, 0.001);
});
test('times are written as minutes, seconds and hundredths', () => {
  assertEqual(STK.formatTime(0), '0:00.00'); assertEqual(STK.formatTime(7.256), '0:07.25');
  assertEqual(STK.formatTime(83.5), '1:23.50'); assertEqual(STK.formatTime(59.999), '0:59.99');
});
}
