{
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
    ['Level 1 "Test", piece 3: "trampolin" is not a kind of piece. Kinds: platform, ramp, trampoline, hangingWall, blueWall, movingPlatform, gapWall, finish, spikes, crumblePlatform, fan, grass, water']);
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
test('a level file that did not load is named', () =>
  assertEqual(STK.missingFiles(['file:///g/design/levels/level1.js', 'file:///g/design/levels/level2.js'], ['file:///g/design/levels/level1.js']),
    ['design/levels/level2.js did not load. Look for a typo such as a missing comma or bracket.']));
test('all level files loaded means nothing is missing', () =>
  assertEqual(STK.missingFiles(['file:///g/design/levels/level1.js'], ['file:///g/design/levels/level1.js']), []));
test('keys: a made-up key name, a missing action and one key doing two things are all reported', () => {
  const t = STK.fixtures.tuning();
  t.keys = Object.assign({}, STK.DEFAULT_KEYS, { jump: ['Banana'] });
  assertEqual(STK.validate(t, [STK.fixtures.flat()]).length, 1); assertTrue(STK.validate(t, [STK.fixtures.flat()])[0].includes('"Banana"'));
  t.keys = Object.assign({}, STK.DEFAULT_KEYS); delete t.keys.slide;
  assertTrue(STK.validate(t, [STK.fixtures.flat()])[0].includes('keys.slide'));
  t.keys = Object.assign({}, STK.DEFAULT_KEYS, { jump: ['W'], slide: ['w'] });
  assertTrue(STK.validate(t, [STK.fixtures.flat()])[0].includes('both'));
  t.keys = Object.assign({}, STK.DEFAULT_KEYS); assertEqual(STK.validate(t, [STK.fixtures.flat()]), []);
});
test('the real design file lists its keys', () => assertEqual(Object.keys(STK.tuning.keys).sort(), Object.keys(STK.DEFAULT_KEYS).sort()));
}
