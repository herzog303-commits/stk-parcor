(function () {
  var total = TESTS.passed + TESTS.failed;
  testLog(TESTS.failed ? 'FAILED: ' + TESTS.failed + ' of ' + total : 'ALL PASSED (' + total + ' tests)');
  if (typeof document !== 'undefined') {
    var pre = document.getElementById('out');
    pre.textContent = TESTS.lines.join('\n');
    pre.style.color = TESTS.failed ? '#f66' : '#6f6';
  } else if (TESTS.failed && typeof quit === 'function') quit(1);
})();
