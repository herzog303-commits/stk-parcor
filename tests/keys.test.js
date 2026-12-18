{
const acts = (code, keys) => STK.buildKeyMap(keys)[code] || [];
test('the starting keys', () => {
  [['KeyA','left'],['KeyD','right'],['KeyW','jump'],['ShiftLeft','sprint'],['ShiftRight','sprint'],['KeyI','shift'],['KeyR','restart']]
    .forEach(([code, action]) => assertTrue(acts(code).includes(action), code));
  assertEqual(acts('KeyQ'), []);
  assertTrue(acts('Space').includes('space')); assertTrue(acts('ArrowRight').includes('front')); assertTrue(acts('ArrowLeft').includes('back'));
});
test('the designer can change a key and give an action two keys', () => {
  const keys = Object.assign({}, STK.DEFAULT_KEYS, { jump: ['Space', 'Up Arrow'], slide: ['s'], frontFlip: ['L'] });
  assertTrue(acts('Space', keys).includes('jump')); assertTrue(acts('ArrowUp', keys).includes('jump'));
  assertEqual(acts('KeyW', keys).includes('jump'), false); assertTrue(acts('KeyS', keys).includes('space'));
  assertTrue(acts('KeyL', keys).includes('front')); assertEqual(acts('ArrowRight', keys).includes('front'), false);
  const k = STK.createKeys(keys); k.down('Space'); assertEqual(k.frame().pressed.jump, true);
});
test('key names are forgiving about capitals and spaces', () => {
  assertEqual(STK.keyCodes('right arrow'), ['ArrowRight']); assertEqual(STK.keyCodes(' SHIFT '), ['ShiftLeft', 'ShiftRight']);
  assertEqual(STK.keyCodes('j'), ['KeyJ']); assertEqual(STK.keyCodes('7'), ['Digit7']); assertEqual(STK.keyCodes(','), ['Comma']);
  assertEqual(STK.keyCodes('Banana'), null); assertEqual(STK.keyCodes(5), null);
});
test('menu keys always work, whatever the game keys are', () => {
  const keys = Object.assign({}, STK.DEFAULT_KEYS, { left: ['J'], right: ['L'], jump: ['I'], slide: ['K'] });
  const k = STK.createKeys(keys); ['KeyW','KeyS','KeyA','KeyD','Enter'].forEach(c => k.down(c)); const p = k.frame().pressed;
  assertEqual([p.up, p.down, p.menuLeft, p.menuRight, p.enter, !!p.jump, !!p.left], [true, true, true, true, true, false, false]);
  const k2 = STK.createKeys(keys); ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].forEach(c => k2.down(c)); const q = k2.frame().pressed;
  assertEqual([q.up, q.down, q.menuLeft, q.menuRight, q.enter], [true, true, true, true, true]);
});
test('one key can do a game action and a menu action at once', () => { const k = STK.createKeys(); k.down('KeyW');
  const a = k.frame(); assertEqual([a.pressed.jump, a.pressed.up, a.held.jump], [true, true, true]); });
test('down reports whether the key is ours', () => { const k = STK.createKeys();
  assertEqual(k.down('Space'), true); assertEqual(k.down('ArrowLeft'), true); assertEqual(k.down('KeyQ'), false); });
test('pressed is true for one frame only', () => { const k = STK.createKeys(); k.down('KeyW');
  const a = k.frame(), b = k.frame(); assertEqual([a.held.jump, a.pressed.jump, b.held.jump, b.pressed.jump], [true, true, true, false]); });
test('key repeat is not a new press', () => { const k = STK.createKeys(); k.down('KeyW'); k.frame(); k.down('KeyW');
  assertEqual(k.frame().pressed.jump, false); });
test('a quick tap between frames still counts', () => { const k = STK.createKeys(); k.down('KeyW'); k.up('KeyW');
  const a = k.frame(); assertEqual([a.pressed.jump, a.held.jump], [true, false]); });
test('either shift holds sprint', () => { const k = STK.createKeys(); k.down('ShiftLeft'); k.down('ShiftRight'); k.up('ShiftLeft');
  assertEqual(k.frame().held.sprint, true); });
test('losing focus releases everything', () => { const k = STK.createKeys(); k.down('KeyD'); k.frame(); k.blur();
  assertEqual(k.frame().held.right, false); });
test('a key pressed with Cmd, Ctrl or Alt is left to the browser', () => { const k = STK.createKeys();
  assertEqual(k.down('KeyR', true), false); const a = k.frame();
  assertEqual([a.held.restart, a.pressed.restart], [false, false]);
  assertEqual(k.down('KeyR'), true); assertEqual(k.frame().pressed.restart, true); });
}
