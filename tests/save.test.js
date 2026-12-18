{
const T = STK.fixtures.tuning();
const mem = (v) => ({v, getItem() { return this.v; }, setItem(k, x) { this.v = x; }});
const fresh = {best:[0,0], finished:[false,false], times:[null,null], outfit:{head:0, body:0, legs:0}};
test('no saved data gives a fresh save', () => assertEqual(STK.loadSave(mem(null), T, 2), fresh));
test('no storage at all gives a fresh save', () => assertEqual(STK.loadSave(null, T, 2), fresh));
test('garbage gives a fresh save', () => assertEqual(STK.loadSave(mem('{oops'), T, 2), fresh));
test('wrong shapes give a fresh save', () => assertEqual(STK.loadSave(mem('{"best":"lots","outfit":7}'), T, 2), fresh));
test('storage that throws gives a fresh save and storing does not throw', () => {
  const bad = {getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); }};
  assertEqual(STK.loadSave(bad, T, 2), fresh); STK.storeSave(bad, fresh);
});
test('round trip', () => { const m = mem(null); const s = STK.loadSave(m, T, 2); STK.bankRun(s, 0, 700, T); s.outfit.head = 1;
  STK.storeSave(m, s); assertEqual(STK.loadSave(m, T, 2), {best:[700,0], finished:[true,false], times:[null,null], outfit:{head:1, body:0, legs:0}}); });
test('a level was added since saving', () =>
  assertEqual(STK.loadSave(mem('{"best":[50],"finished":[true],"outfit":{"head":0,"body":0,"legs":0}}'), T, 3).best, [50,0,0]));
test('saved clothes that no longer exist or are locked reset to the first', () => {
  assertEqual(STK.loadSave(mem('{"best":[900],"finished":[true],"outfit":{"head":9,"body":0,"legs":0}}'), T, 1).outfit.head, 0);
  assertEqual(STK.loadSave(mem('{"best":[10],"finished":[true],"outfit":{"head":1,"body":0,"legs":0}}'), T, 1).outfit.head, 0);
});
test('best only goes up; a worse run still counts as finished', () => {
  const s = STK.loadSave(null, T, 2);
  assertEqual(STK.bankRun(s, 0, 300, T), {newBest:true, newBestTime:false, unlocked:[]});
  assertEqual(STK.bankRun(s, 0, 100, T), {newBest:false, newBestTime:false, unlocked:[]}); assertEqual(s.best[0], 300);
});
test('unlocks use best scores added together', () => {
  const s = STK.loadSave(null, T, 2); STK.bankRun(s, 0, 300, T);
  assertEqual(STK.bankRun(s, 1, 250, T), {newBest:true, newBestTime:false, unlocked:['Cap']}); assertEqual(STK.totalScore(s), 550);
});
test('levels open in order', () => {
  const s = STK.loadSave(null, T, 3); assertEqual([0,1,2].map(i => STK.isLevelOpen(s, i)), [true,false,false]);
  STK.bankRun(s, 0, 0, T); assertEqual([0,1,2].map(i => STK.isLevelOpen(s, i)), [true,true,false]);
});
test('cycling skips locked clothes', () => {
  const s = STK.loadSave(null, T, 1); STK.cycleOutfit(s, T, 'head', 1); assertEqual(s.outfit.head, 0);
  STK.bankRun(s, 0, 500, T); STK.cycleOutfit(s, T, 'head', 1); assertEqual(s.outfit.head, 1);
  STK.cycleOutfit(s, T, 'head', 1); assertEqual(s.outfit.head, 0);
});
test('best time only goes down, and is kept apart from best score', () => {
  const s = STK.loadSave(null, T, 2);
  assertEqual(STK.bankRun(s, 0, 300, T, 20.5).newBestTime, true); assertEqual(s.times, [20.5, null]);
  const slow = STK.bankRun(s, 0, 900, T, 31); assertEqual(slow.newBestTime, false); assertEqual(slow.newBest, true);
  assertEqual(s.times[0], 20.5); assertEqual(s.best[0], 900);
  const fast = STK.bankRun(s, 0, 0, T, 12.25); assertEqual(fast.newBestTime, true); assertEqual(fast.newBest, false);
  assertEqual(s.times[0], 12.25); assertEqual(s.best[0], 900);
});
test('best times are saved and broken ones are dropped', () => {
  const m = mem(null); const s = STK.loadSave(m, T, 2); STK.bankRun(s, 0, 10, T, 14.5); STK.storeSave(m, s);
  assertEqual(STK.loadSave(m, T, 2).times, [14.5, null]);
  assertEqual(STK.loadSave(mem('{"times":[-3,"fast",7]}'), T, 3).times, [null, null, 7]);
});
}
