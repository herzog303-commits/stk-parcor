{
const F = STK.fixtures, T = F.tuning();
const levels = [F.flat(), F.flat(), F.flat()];
const fresh = () => STK.loadSave(null, T, 3);
test('menu starts on the level row with level 1 chosen', () => {
  const m = STK.createMenu(fresh(), T, levels, 0); assertEqual([m.row, m.level], [3, 0]);
});
test('W and S move between rows and stop at the ends', () => {
  const m = STK.createMenu(fresh(), T, levels, 0);
  STK.updateMenu(m, F.press('down')); assertEqual(m.row, 3);
  STK.updateMenu(m, F.press('up')); STK.updateMenu(m, F.press('up')); assertEqual(m.row, 1);
  STK.updateMenu(m, F.press('up')); STK.updateMenu(m, F.press('up')); assertEqual(m.row, 0);
});
test('D on a clothes row changes the outfit and marks it to be saved', () => {
  const s = fresh(); STK.bankRun(s, 0, 500, T); const m = STK.createMenu(s, T, levels, 0);
  m.row = 0; STK.updateMenu(m, F.press('menuRight')); assertEqual(s.outfit.head, 1); assertEqual(m.changed, true);
});
test('locked clothes cannot be chosen', () => {
  const s = fresh(); const m = STK.createMenu(s, T, levels, 0);
  m.row = 0; STK.updateMenu(m, F.press('menuRight')); assertEqual(s.outfit.head, 0);
});
test('the level row only moves between open levels', () => {
  const s = fresh(); STK.bankRun(s, 0, 10, T); const m = STK.createMenu(s, T, levels, 0);
  STK.updateMenu(m, F.press('menuRight')); assertEqual(m.level, 1);
  STK.updateMenu(m, F.press('menuRight')); assertEqual(m.level, 1);
  STK.updateMenu(m, F.press('menuLeft')); STK.updateMenu(m, F.press('menuLeft')); assertEqual(m.level, 0);
});
test('Enter plays the chosen level', () => {
  const s = fresh(); STK.bankRun(s, 0, 10, T); const m = STK.createMenu(s, T, levels, 1);
  assertEqual(STK.updateMenu(m, F.press('enter')), {play: 1});
  assertEqual(STK.updateMenu(m, STK.noInput()), null);
});
test('a remembered level that is locked falls back to the last open one', () => {
  const m = STK.createMenu(fresh(), T, levels, 2); assertEqual(m.level, 0);
});
}
