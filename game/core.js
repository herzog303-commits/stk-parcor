// The one global everything hangs off.
var STK = {
  STEP: 1 / 120,      // seconds per rules step
  levels: [],
  tuning: null,
  ACTIONS: ['left', 'right', 'jump', 'space', 'shift', 'front', 'back', 'sprint', 'restart', 'enter', 'down', 'escape', 'debug']
};

STK.loadedLevelFiles = [];   // which level files really loaded, so a broken one can be named
STK.addLevel = function (level) {
  STK.levels.push(level);
  if (typeof document !== 'undefined' && document.currentScript) STK.loadedLevelFiles.push(document.currentScript.src);
};

STK.noInput = function () {
  var input = { held: {}, pressed: {} };
  STK.ACTIONS.forEach(function (a) { input.held[a] = false; input.pressed[a] = false; });
  return input;
};
