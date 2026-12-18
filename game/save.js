// What the browser remembers: best scores, finished levels and the outfit.
(function () {
  var KEY = 'stk-parcor-save-v1';
  var SLOTS = ['head', 'body', 'legs'];

  function isNumber(v) { return typeof v === 'number' && isFinite(v); }

  STK.totalScore = function (save) {
    return save.best.reduce(function (sum, n) { return sum + n; }, 0);
  };
  STK.isUnlocked = function (item, save) { return STK.totalScore(save) >= item.score; };
  STK.isLevelOpen = function (save, i) { return i === 0 || !!save.finished[i - 1]; };

  // Anything missing, broken or out of date is replaced with a safe starting value.
  STK.loadSave = function (storage, tuning, levelCount) {
    var raw = null, i;
    try { raw = storage ? JSON.parse(storage.getItem(KEY)) : null; } catch (e) { raw = null; }
    if (!raw || typeof raw !== 'object') raw = {};
    var save = { best: [], finished: [], times: [], outfit: {} };
    var best = Array.isArray(raw.best) ? raw.best : [], finished = Array.isArray(raw.finished) ? raw.finished : [];
    var times = Array.isArray(raw.times) ? raw.times : [];
    for (i = 0; i < levelCount; i++) {
      save.best.push(isNumber(best[i]) && best[i] > 0 ? best[i] : 0);
      save.finished.push(finished[i] === true);
      save.times.push(isNumber(times[i]) && times[i] > 0 ? times[i] : null);   // null = no time yet
    }
    var outfit = raw.outfit && typeof raw.outfit === 'object' ? raw.outfit : {};
    SLOTS.forEach(function (slot) {
      var index = outfit[slot], item = tuning.clothes[slot][index];
      save.outfit[slot] = (Number.isInteger(index) && item && STK.isUnlocked(item, save)) ? index : 0;
    });
    return save;
  };

  STK.storeSave = function (storage, save) {
    try { if (storage) storage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* play on without saving */ }
  };

  function unlockedNames(save, tuning) {
    var names = [];
    SLOTS.forEach(function (slot) {
      tuning.clothes[slot].forEach(function (item) { if (STK.isUnlocked(item, save)) names.push(slot + ':' + item.name); });
    });
    return names;
  }

  // Records a finished run. Best score and best time are kept apart: they can come from different runs.
  STK.bankRun = function (save, levelIndex, score, tuning, time) {
    var before = unlockedNames(save, tuning);
    save.finished[levelIndex] = true;
    var newBest = score > (save.best[levelIndex] || 0);
    if (newBest) save.best[levelIndex] = score;
    var old = save.times[levelIndex];
    var newBestTime = isNumber(time) && time > 0 && (!isNumber(old) || time < old);
    if (newBestTime) save.times[levelIndex] = time;
    var unlocked = [];
    unlockedNames(save, tuning).forEach(function (name) {
      if (before.indexOf(name) < 0) unlocked.push(name.split(':').slice(1).join(':'));
    });
    return { newBest: newBest, newBestTime: newBestTime, unlocked: unlocked };
  };

  // Moves to the next unlocked item in a slot, going round at the ends.
  STK.cycleOutfit = function (save, tuning, slot, direction) {
    var list = tuning.clothes[slot], n = list.length, i = save.outfit[slot];
    for (var tries = 0; tries < n; tries++) {
      i = (i + direction + n) % n;
      if (STK.isUnlocked(list[i], save)) { save.outfit[slot] = i; return; }
    }
  };
})();
