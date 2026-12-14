{
const T = STK.fixtures.tuning();
const trick = (t) => ({type:'trick', trick:t});
test('one trick is worth its points', () => assertEqual(STK.chainValue(['frontFlip'], T), 100));
test('chain multiplies by its length', () => assertEqual(STK.chainValue(['frontFlip','dive','wallRide'], T), (100+40+50)*3));
test('multiplier stops at the cap', () => assertEqual(STK.chainValue(Array(7).fill('dive'), T), 40*7*5));
test('grounded banks the chain', () => {
  const s = STK.createScore(); STK.applyEvents(s, [trick('dive'), trick('slideUnder'), {type:'grounded'}], T);
  assertEqual(s.banked, 140); assertEqual(s.chain, []);
});
test('crash loses only the chain in progress', () => {
  const s = STK.createScore();
  STK.applyEvents(s, [trick('dive'), {type:'grounded'}, trick('frontFlip'), {type:'crash'}, {type:'grounded'}], T);
  assertEqual(s.banked, 40);
});
}
