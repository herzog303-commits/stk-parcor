{
test('keys map by physical key', () => {
  assertEqual(['KeyA','KeyD','KeyW','Space','ShiftLeft','ShiftRight','ArrowRight','ArrowLeft','KeyR','KeyQ'].map(STK.actionForCode),
    ['left','right','jump','space','shift','shift','front','back','restart',null]);
});
test('down reports whether the key is ours', () => { const k = STK.createKeys();
  assertEqual(k.down('Space'), true); assertEqual(k.down('ArrowLeft'), true); assertEqual(k.down('KeyQ'), false); });
test('pressed is true for one frame only', () => { const k = STK.createKeys(); k.down('KeyW');
  const a = k.frame(), b = k.frame(); assertEqual([a.held.jump, a.pressed.jump, b.held.jump, b.pressed.jump], [true, true, true, false]); });
test('key repeat is not a new press', () => { const k = STK.createKeys(); k.down('KeyW'); k.frame(); k.down('KeyW');
  assertEqual(k.frame().pressed.jump, false); });
test('a quick tap between frames still counts', () => { const k = STK.createKeys(); k.down('KeyW'); k.up('KeyW');
  const a = k.frame(); assertEqual([a.pressed.jump, a.held.jump], [true, false]); });
test('either shift holds shift', () => { const k = STK.createKeys(); k.down('ShiftLeft'); k.down('ShiftRight'); k.up('ShiftLeft');
  assertEqual(k.frame().held.shift, true); });
test('losing focus releases everything', () => { const k = STK.createKeys(); k.down('KeyD'); k.frame(); k.blur();
  assertEqual(k.frame().held.right, false); });
test('a key pressed with Cmd, Ctrl or Alt is left to the browser', () => { const k = STK.createKeys();
  assertEqual(k.down('KeyR', true), false); const a = k.frame();
  assertEqual([a.held.restart, a.pressed.restart], [false, false]);
  assertEqual(k.down('KeyR'), true); assertEqual(k.frame().pressed.restart, true); });
}
