// Turns keyboard keys into game actions. Uses the physical key, so Shift+A is still A.
// The game keys come from the "keys" list in design/tuning.js. The menu keys never change.
(function () {
  // What the designer calls each action, and what the rules call it.
  var ACTIONS = { left: 'left', right: 'right', jump: 'jump', slide: 'space', wallRide: 'shift',
    frontFlip: 'front', backFlip: 'back', sprint: 'sprint', restart: 'restart' };

  STK.DEFAULT_KEYS = {
    left: ['A'], right: ['D'], jump: ['W'], slide: ['Space'], wallRide: ['I'],
    frontFlip: ['Right Arrow'], backFlip: ['Left Arrow'], sprint: ['Shift'], restart: ['R']
  };
  STK.KEY_ACTIONS = Object.keys(ACTIONS);

  // Always the same, so a changed game key can never lock you out of the menu.
  var FIXED = {
    Enter: ['enter'], Escape: ['escape'], Backquote: ['debug'],
    KeyW: ['up'], ArrowUp: ['up'], KeyS: ['down'], ArrowDown: ['down'],
    KeyA: ['menuLeft'], ArrowLeft: ['menuLeft'], KeyD: ['menuRight'], ArrowRight: ['menuRight']
  };

  var NAMED = {
    'space': ['Space'], 'shift': ['ShiftLeft', 'ShiftRight'], 'enter': ['Enter'],
    'up arrow': ['ArrowUp'], 'down arrow': ['ArrowDown'], 'left arrow': ['ArrowLeft'], 'right arrow': ['ArrowRight'],
    ',': ['Comma'], '.': ['Period'], '/': ['Slash'], ';': ['Semicolon']
  };

  // 'J' -> ['KeyJ'], 'Right Arrow' -> ['ArrowRight']. A name the game does not know gives null.
  STK.keyCodes = function (name) {
    if (typeof name !== 'string') return null;
    var n = name.trim().toLowerCase().replace(/\s+/g, ' ');
    if (NAMED.hasOwnProperty(n)) return NAMED[n].slice();
    if (/^[a-z]$/.test(n)) return ['Key' + n.toUpperCase()];
    if (/^[0-9]$/.test(n)) return ['Digit' + n];
    return null;
  };

  // Every physical key and the list of things it does.
  STK.buildKeyMap = function (keys) {
    keys = keys || STK.DEFAULT_KEYS;
    var map = {};
    Object.keys(FIXED).forEach(function (code) { map[code] = FIXED[code].slice(); });
    STK.KEY_ACTIONS.forEach(function (name) {
      var list = Array.isArray(keys[name]) ? keys[name] : STK.DEFAULT_KEYS[name];
      list.forEach(function (keyName) {
        (STK.keyCodes(keyName) || []).forEach(function (code) {
          if (!map[code]) map[code] = [];
          if (map[code].indexOf(ACTIONS[name]) < 0) map[code].push(ACTIONS[name]);
        });
      });
    });
    return map;
  };

  STK.createKeys = function (keys) {
    var map = STK.buildKeyMap(keys), downCodes = {}, pressed = {};
    return {
      // Returns true when the key is one of ours, so the page can stop it scrolling.
      // A key pressed together with Cmd, Ctrl or Alt belongs to the browser (Cmd+R is refresh), not the game.
      down: function (code, withModifier) {
        var actions = map.hasOwnProperty(code) ? map[code] : null;
        if (!actions || withModifier) return false;
        if (!downCodes[code]) {                    // key repeat is ignored
          downCodes[code] = true;
          actions.forEach(function (action) { pressed[action] = true; });
        }
        return true;
      },
      up: function (code) { delete downCodes[code]; },
      blur: function () { downCodes = {}; pressed = {}; },
      // The keys as they are now. "pressed" is true only once per key press.
      frame: function () {
        var input = STK.noInput();
        Object.keys(downCodes).forEach(function (code) { map[code].forEach(function (action) { input.held[action] = true; }); });
        Object.keys(pressed).forEach(function (action) { input.pressed[action] = true; });
        pressed = {};
        return input;
      }
    };
  };
})();
