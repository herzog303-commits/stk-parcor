// One go at a level: the world, the score, restarting and finishing.
(function () {
  var MAX_FRAME = 0.1;   // a frame never counts for more than this, however long the browser stalled

  STK.createRun = function (level, tuning) {
    return {
      level: level, tuning: tuning,
      world: STK.createWorld(level, tuning), score: STK.createScore(),
      status: 'playing', finalScore: null, attempts: 1, leftover: 0,
      time: 0, finalTime: null,            // seconds since this go started
      lastEvents: []
    };
  };

  STK.restartRun = function (run) {
    run.world = STK.createWorld(run.level, run.tuning);
    run.score = STK.createScore();
    run.status = 'playing'; run.finalScore = null; run.attempts += 1; run.lastEvents = [];
    run.time = 0; run.finalTime = null;
  };

  function has(events, type) { return events.some(function (e) { return e.type === type; }); }

  // One rules step.
  STK.stepRun = function (run, input) {
    if (run.status !== 'playing') return;
    if (input.pressed && input.pressed.restart) { STK.restartRun(run); return; }
    var events = STK.stepWorld(run.world, input, STK.STEP);
    run.time += STK.STEP;
    run.lastEvents = events;
    STK.applyEvents(run.score, events, run.tuning);
    if (has(events, 'finish')) {
      run.score.banked += STK.chainValue(run.score.chain, run.tuning);   // a trick in the air still counts
      run.score.chain = [];
      run.finalScore = run.score.banked;
      run.finalTime = run.time;
      run.status = 'finished';
    } else if (has(events, 'fell')) STK.restartRun(run);
  };

  // Called once per screen frame with how long the frame took.
  STK.advance = function (run, keys, frameSeconds) {
    run.leftover += Math.min(Math.max(frameSeconds, 0) || 0, MAX_FRAME);
    while (run.leftover >= STK.STEP - 1e-9) {
      run.leftover -= STK.STEP;
      STK.stepRun(run, keys.frame());
    }
    if (run.leftover < 0) run.leftover = 0;
  };

  // 83.5 seconds is written 1:23.50
  STK.formatTime = function (seconds) {
    var hundredths = Math.floor(seconds * 100 + 1e-6);
    var m = Math.floor(hundredths / 6000), s = Math.floor(hundredths / 100) % 60, h = hundredths % 100;
    return m + ':' + (s < 10 ? '0' : '') + s + '.' + (h < 10 ? '0' : '') + h;
  };

  STK.runDisplayScore = function (run) {
    return run.score.banked + STK.chainValue(run.score.chain, run.tuning);
  };
})();
