// One go at a level: the world, the score, restarting and finishing.
(function () {
  var MAX_FRAME = 0.1;   // a frame never counts for more than this, however long the browser stalled

  STK.createRun = function (level, tuning) {
    return {
      level: level, tuning: tuning,
      world: STK.createWorld(level, tuning), score: STK.createScore(),
      status: 'playing', finalScore: null, attempts: 1, leftover: 0,
      lastEvents: []
    };
  };

  STK.restartRun = function (run) {
    run.world = STK.createWorld(run.level, run.tuning);
    run.score = STK.createScore();
    run.status = 'playing'; run.finalScore = null; run.attempts += 1; run.lastEvents = [];
  };

  function has(events, type) { return events.some(function (e) { return e.type === type; }); }

  // One rules step.
  STK.stepRun = function (run, input) {
    if (run.status !== 'playing') return;
    if (input.pressed && input.pressed.restart) { STK.restartRun(run); return; }
    var events = STK.stepWorld(run.world, input, STK.STEP);
    run.lastEvents = events;
    STK.applyEvents(run.score, events, run.tuning);
    if (has(events, 'finish')) {
      run.score.banked += STK.chainValue(run.score.chain, run.tuning);   // a trick in the air still counts
      run.score.chain = [];
      run.finalScore = run.score.banked;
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

  STK.runDisplayScore = function (run) {
    return run.score.banked + STK.chainValue(run.score.chain, run.tuning);
  };
})();
