// Starts the game, runs the frame loop and switches between menu, play and results.
(function () {
  STK.start = function () {
    var canvas = document.getElementById('game'), ctx = canvas.getContext('2d');

    // Stop with a clear message if a design file has a problem.
    var broke = typeof STK_LOAD_ERRORS !== 'undefined' ? STK_LOAD_ERRORS : [];
    var problems = broke.filter(function (line) { return line; });
    var wanted = [].map.call(document.querySelectorAll('script[src*="design/levels/"]'), function (s) { return s.src; });
    problems = problems.concat(STK.missingFiles(wanted, STK.loadedLevelFiles));
    problems = problems.concat(STK.validate(STK.tuning, STK.levels).filter(function (line) {
      return !(problems.length && line.indexOf('No levels loaded') === 0);
    }));
    if (broke.length && !problems.length) problems.push('One of the game files has a typo.');
    if (problems.length) {
      if (broke.length) problems.push('', 'To see the exact line: in the browser menu choose View > Developer > JavaScript Console.');
      stkShowErrors(problems); return;
    }

    var storage = null;
    try { storage = window.localStorage; } catch (e) { storage = null; }
    var tuning = STK.tuning, levels = STK.levels;
    var save = STK.loadSave(storage, tuning, levels.length);
    var keys = STK.createKeys(tuning.keys);

    var screen = 'menu', menu = null, run = null, levelIndex = 0, result = null, debug = false;
    var last = null, clock = 0;

    function showMenu() {
      if (!STK.createMenu) { play(0); return; }      // no menu yet: go straight to level 1
      menu = STK.createMenu(save, tuning, levels, levelIndex);
      screen = 'menu';
    }
    function play(index) {
      levelIndex = index;
      run = STK.createRun(levels[index], tuning);
      screen = 'play';
    }
    function finish() {
      var wasOpen = STK.isLevelOpen(save, levelIndex + 1);
      var banked = STK.bankRun(save, levelIndex, run.finalScore, tuning, run.finalTime);
      STK.storeSave(storage, save);
      result = {
        levelName: levels[levelIndex].name, score: run.finalScore, best: save.best[levelIndex],
        newBest: banked.newBest, unlocked: banked.unlocked,
        time: run.finalTime, bestTime: save.times[levelIndex], newBestTime: banked.newBestTime,
        nextOpen: levelIndex + 1 < levels.length && !wasOpen,
        nextNumber: levelIndex + 2
      };
      screen = 'results';
    }

    window.addEventListener('keydown', function (e) {
      if (keys.down(e.code, e.metaKey || e.ctrlKey || e.altKey)) e.preventDefault();
    });
    window.addEventListener('keyup', function (e) { keys.up(e.code); });
    window.addEventListener('blur', function () { keys.blur(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) keys.blur(); });
    canvas.addEventListener('click', function (e) {
      if (screen !== 'menu' || !menu || !STK.clickMenu) return;
      var box = canvas.getBoundingClientRect();
      var action = STK.clickMenu(menu, (e.clientX - box.left) * STK.VIEW_W / box.width, (e.clientY - box.top) * STK.VIEW_H / box.height);
      if (menu.changed) { STK.storeSave(storage, save); menu.changed = false; }
      if (action && typeof action.play === 'number') play(action.play);
    });

    function frame(now) {
      var seconds = last === null ? 0 : (now - last) / 1000;
      last = now; clock += Math.min(seconds, 0.1);

      if (screen === 'play') {
        // Peek at the menu keys without stealing presses from the game.
        var wrapped = { frame: function () {
          var input = keys.frame();
          if (input.pressed.debug) debug = !debug;
          if (input.pressed.escape) screen = 'leaving';
          return input;
        } };
        var before = run.leftover;
        STK.advance(run, wrapped, seconds);
        if (before === run.leftover && seconds > 0) wrapped.frame();   // no step this frame: still read the keys
        if (screen === 'leaving') showMenu();
        else if (run.status === 'finished') finish();
        if (screen === 'play') STK.drawRun(ctx, run, save, tuning, debug, levelIndex);
      } else if (screen === 'menu') {
        var action = STK.updateMenu(menu, keys.frame());
        if (menu.changed) { STK.storeSave(storage, save); menu.changed = false; }
        if (action && typeof action.play === 'number') play(action.play);
        else STK.drawMenu(ctx, menu, clock);
      } else if (screen === 'results') {
        var input = keys.frame();
        if (input.pressed.restart) play(levelIndex);
        else if (input.pressed.enter) showMenu();
        else if (STK.drawResults) STK.drawResults(ctx, result);
        else {
          ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, STK.VIEW_W, STK.VIEW_H);
          ctx.fillStyle = '#fff'; ctx.font = '28px ' + STK.FONT; ctx.textAlign = 'center';
          ctx.fillText('Score ' + result.score + '   Best ' + result.best, STK.VIEW_W / 2, 250);
          ctx.fillText('Enter to continue', STK.VIEW_W / 2, 300);
        }
      }
      requestAnimationFrame(frame);
    }

    showMenu();
    requestAnimationFrame(frame);
  };

  STK.start();
})();
