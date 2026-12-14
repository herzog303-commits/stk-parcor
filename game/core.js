// The one global everything hangs off.
var STK = {
  STEP: 1 / 120,      // seconds per rules step
  levels: [],
  tuning: null,
  ACTIONS: ['left', 'right', 'jump', 'space', 'shift', 'front', 'back', 'restart', 'enter', 'down', 'escape', 'debug']
};

STK.addLevel = function (level) { STK.levels.push(level); };

STK.noInput = function () {
  var input = { held: {}, pressed: {} };
  STK.ACTIONS.forEach(function (a) { input.held[a] = false; input.pressed[a] = false; });
  return input;
};
