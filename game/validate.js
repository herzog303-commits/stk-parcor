// Checks the designer's files and returns a list of plain-word problems.
// An empty list means everything is fine.
(function () {
  var NUMBERS = ['runSpeed', 'jumpHeight', 'gravity', 'coyoteTime', 'jumpBuffer', 'slideSeconds', 'slideSpeed',
    'rampSlideBoost', 'diveSpeed', 'diveDrop', 'wallRideSpeed', 'flipSeconds', 'crashSeconds',
    'trampolinePower', 'trampolineAngle', 'sprintSpeed', 'sprintSeconds', 'sprintCooldown', 'bodyWidth', 'standHeight', 'lowHeight'];
  var POINTS = ['frontFlip', 'backFlip', 'wallRide', 'dive', 'slideUnder'];
  var SLOTS = ['head', 'body', 'legs'];
  var PIECES = {
    platform: ['x', 'y', 'w', 'h'],
    ramp: ['x', 'y', 'w', 'h'],
    trampoline: ['x', 'y', 'w'],
    hangingWall: ['x', 'y', 'w', 'h'],
    blueWall: ['x', 'y', 'w', 'h'],
    movingPlatform: ['x', 'y', 'w', 'h', 'moveY', 'seconds'],
    gapWall: ['x', 'y', 'w', 'h', 'gapY', 'gapH'],
    finish: ['x', 'y', 'w', 'h'],
    spikes: ['x', 'y', 'w', 'h'],
    crumblePlatform: ['x', 'y', 'w', 'h', 'seconds'],
    fan: ['x', 'y', 'w', 'h', 'power'],
    grass: ['x', 'y', 'w', 'h'],
    water: ['x', 'y', 'w', 'h']
  };
  STK.PIECE_KINDS = Object.keys(PIECES);

  function isNumber(v) { return typeof v === 'number' && isFinite(v); }
  function show(v) { return v === undefined || v === null ? 'missing' : JSON.stringify(v); }

  function checkTuning(t, out) {
    var file = 'design/tuning.js: ';
    NUMBERS.forEach(function (name) {
      if (!isNumber(t[name]) || t[name] <= 0)
        out.push(file + name + ' must be a number bigger than 0 (it is ' + show(t[name]) + ')');
    });
    if (t.keys !== undefined) {
      var used = {};
      (STK.KEY_ACTIONS || []).forEach(function (name) {
        var list = t.keys ? t.keys[name] : null;
        if (!Array.isArray(list) || !list.length) {
          out.push(file + 'keys.' + name + " must be a list with at least one key, like ['W'] (it is " + show(list) + ')');
          return;
        }
        list.forEach(function (keyName) {
          var codes = STK.keyCodes(keyName);
          if (!codes) {
            out.push(file + 'keys.' + name + ' has ' + show(keyName) +
              ', which is not a key the game knows. Use a letter, a number, Space, Shift, Enter, Up Arrow, Down Arrow, Left Arrow or Right Arrow');
            return;
          }
          codes.forEach(function (code) {
            if (used[code] && used[code] !== name)
              out.push(file + show(keyName) + ' is used for both keys.' + used[code] + ' and keys.' + name + '. One key can only do one thing');
            used[code] = name;
          });
        });
      });
    }
    var points = t.points || {};
    POINTS.forEach(function (name) {
      if (!isNumber(points[name]) || points[name] < 0)
        out.push(file + 'points.' + name + ' must be a number, 0 or bigger (it is ' + show(points[name]) + ')');
    });
    if (!isNumber(t.chainCap) || t.chainCap < 1)
      out.push(file + 'chainCap must be a number, 1 or bigger (it is ' + show(t.chainCap) + ')');
    var clothes = t.clothes || {};
    SLOTS.forEach(function (slot) {
      var list = clothes[slot];
      if (!Array.isArray(list) || list.length === 0) {
        out.push(file + 'clothes.' + slot + ' must be a list with at least one item');
        return;
      }
      list.forEach(function (item, i) {
        var where = file + slot + ' item ' + (i + 1);
        if (!item || typeof item !== 'object') { out.push(where + ' must look like { name, score, shape, color }'); return; }
        if (typeof item.name !== 'string' || !item.name) out.push(where + ': name must be some words in quotes (it is ' + show(item.name) + ')');
        if (!isNumber(item.score) || item.score < 0) out.push(where + ': score must be a number, 0 or bigger (it is ' + show(item.score) + ')');
        if (typeof item.shape !== 'string') out.push(where + ': shape must be a word in quotes (it is ' + show(item.shape) + ')');
        if (typeof item.color !== 'string') out.push(where + ': color must be a colour in quotes (it is ' + show(item.color) + ')');
      });
      if (list[0] && isNumber(list[0].score) && list[0].score !== 0)
        out.push(file + 'the first ' + slot + ' item must have score 0 so there is always something to wear');
    });
  }

  function checkLevel(level, index, out) {
    var who = 'Level ' + (index + 1) + (level && typeof level.name === 'string' ? ' "' + level.name + '"' : '');
    if (!level || typeof level !== 'object') { out.push(who + ' is not a level'); return; }
    if (typeof level.name !== 'string' || !level.name) out.push(who + ': name must be some words in quotes');
    if (!level.start || !isNumber(level.start.x) || !isNumber(level.start.y))
      out.push(who + ': start must look like { x: 100, y: 400 }');
    if (!isNumber(level.fallY)) out.push(who + ': fallY must be a number (it is ' + show(level.fallY) + ')');
    if (!Array.isArray(level.pieces)) { out.push(who + ': pieces must be a list'); return; }
    level.pieces.forEach(function (piece, i) {
      var where = who + ', piece ' + (i + 1);
      if (!piece || typeof piece !== 'object') { out.push(where + ' is not a piece'); return; }
      var fields = PIECES[piece.type];
      if (!fields) {
        out.push(where + ': ' + show(piece.type) + ' is not a kind of piece. Kinds: ' + STK.PIECE_KINDS.join(', '));
        return;
      }
      fields.forEach(function (f) {
        if (!isNumber(piece[f])) out.push(where + ' (' + piece.type + '): ' + f + ' must be a number (it is ' + show(piece[f]) + ')');
        else if ((f === 'w' || f === 'h' || f === 'seconds' || f === 'gapH' || f === 'power') && piece[f] <= 0)
          out.push(where + ' (' + piece.type + '): ' + f + ' must be bigger than 0 (it is ' + show(piece[f]) + ')');
      });
    });
    if (!level.pieces.some(function (p) { return p && p.type === 'finish'; })) out.push(who + ' has no finish piece');
    if (level.prompts !== undefined && !Array.isArray(level.prompts)) out.push(who + ': prompts must be a list');
    (Array.isArray(level.prompts) ? level.prompts : []).forEach(function (p, i) {
      if (!p || !isNumber(p.x) || typeof p.text !== 'string')
        out.push(who + ', prompt ' + (i + 1) + ' must look like { x: 100, text: "words" }');
    });
  }

  // Compares the level files the page asked for with the ones that really loaded.
  STK.missingFiles = function (expectedSrcs, loadedSrcs) {
    function shortName(src) { return String(src).split('/').slice(-3).join('/'); }
    var loaded = loadedSrcs.map(shortName);
    return expectedSrcs.map(shortName).filter(function (name) { return loaded.indexOf(name) < 0; })
      .map(function (name) { return name + ' did not load. Look for a typo such as a missing comma or bracket.'; });
  };

  STK.validate = function (tuning, levels) {
    var out = [];
    if (!tuning || typeof tuning !== 'object')
      out.push('design/tuning.js did not load. Look for a typo such as a missing comma or bracket.');
    else checkTuning(tuning, out);
    if (!Array.isArray(levels) || levels.length === 0)
      out.push('No levels loaded. Check the files in design/levels for a typo.');
    else levels.forEach(function (level, i) { checkLevel(level, i, out); });
    return out;
  };
})();
