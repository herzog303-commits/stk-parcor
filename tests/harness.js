// Tiny test runner. Works under jsc (sh tests/run.sh) and in tests.html.
var TESTS = { passed: 0, failed: 0, lines: [] };
function testLog(line) {
  TESTS.lines.push(line);
  if (typeof print === 'function' && typeof document === 'undefined') print(line);
}
function test(name, fn) {
  try { fn(); TESTS.passed++; }
  catch (e) { TESTS.failed++; testLog('FAIL: ' + name + '\n      ' + (e && e.message ? e.message : e)); }
}
function assertEqual(actual, expected, msg) {
  var a = JSON.stringify(actual), b = JSON.stringify(expected);
  if (a !== b) throw new Error((msg ? msg + ': ' : '') + 'expected ' + b + ' but got ' + a);
}
function assertNear(actual, expected, tolerance, msg) {
  if (typeof actual !== 'number' || !(Math.abs(actual - expected) <= tolerance))
    throw new Error((msg ? msg + ': ' : '') + 'expected about ' + expected + ' (within ' + tolerance + ') but got ' + actual);
}
function assertTrue(value, msg) {
  if (!value) throw new Error(msg ? 'not true: ' + msg : 'expected true but got ' + value);
}
