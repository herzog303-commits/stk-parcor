{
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
}
