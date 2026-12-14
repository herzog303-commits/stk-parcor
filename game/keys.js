// Turns keyboard keys into game actions. Uses the physical key, so Shift+A is still A.
(function () {
  var CODES = {
    KeyA: 'left', KeyD: 'right', KeyW: 'jump', Space: 'space',
    ShiftLeft: 'shift', ShiftRight: 'shift',
    ArrowRight: 'front', ArrowLeft: 'back', KeyR: 'restart',
    Enter: 'enter', KeyS: 'down', Escape: 'escape', Backquote: 'debug'
  };

  STK.actionForCode = function (code) { return CODES.hasOwnProperty(code) ? CODES[code] : null; };

  STK.createKeys = function () {
    var downCodes = {}, pressed = {};
    return {
      // Returns true when the key is one of ours, so the page can stop it scrolling.
      // A key pressed together with Cmd, Ctrl or Alt belongs to the browser (Cmd+R is refresh), not the game.
      down: function (code, withModifier) {
        var action = STK.actionForCode(code);
        if (!action || withModifier) return false;
        if (!downCodes[code]) { downCodes[code] = true; pressed[action] = true; }   // key repeat is ignored
        return true;
      },
      up: function (code) { delete downCodes[code]; },
      blur: function () { downCodes = {}; pressed = {}; },
      // The keys as they are now. "pressed" is true only once per key press.
      frame: function () {
        var input = STK.noInput();
        Object.keys(downCodes).forEach(function (code) { input.held[CODES[code]] = true; });
        Object.keys(pressed).forEach(function (action) { input.pressed[action] = true; });
        pressed = {};
        return input;
      }
    };
  };
})();
