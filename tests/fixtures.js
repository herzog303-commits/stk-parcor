// Fixed numbers and small levels for the rules tests.
// These never read design/tuning.js, so changing the real game cannot break them.
STK.fixtures = {
  tuning: function () {
    return {
      runSpeed: 300, jumpHeight: 120, gravity: 2000, coyoteTime: 0.1, jumpBuffer: 0.1,
      slideSeconds: 0.5, slideSpeed: 420, rampSlideBoost: 600,
      diveSpeed: 520, diveDrop: 100, wallRideSpeed: 400,
      flipSeconds: 0.4, crashSeconds: 0.6, trampolinePower: 900, trampolineAngle: 25,
      sprintSpeed: 450, sprintSeconds: 4, sprintCooldown: 8,
      bodyWidth: 24, standHeight: 60, lowHeight: 24,
      points: { frontFlip: 100, backFlip: 100, wallRide: 50, dive: 40, slideUnder: 30 }, chainCap: 5,
      clothes: {
        head: [{ name: 'None', score: 0, shape: 'none', color: '#fff' }, { name: 'Cap', score: 500, shape: 'cap', color: '#e33' }],
        body: [{ name: 'None', score: 0, shape: 'none', color: '#fff' }],
        legs: [{ name: 'None', score: 0, shape: 'none', color: '#fff' }]
      }
    };
  },
  flat: function (extraPieces) {
    return {
      name: 'Test', background: '#000', platformColor: '#fff', scenery: 'none',
      start: { x: 100, y: 400 }, fallY: 800,
      pieces: [
        { type: 'platform', x: 0, y: 400, w: 3000, h: 40 },
        { type: 'finish', x: 2900, y: 300, w: 40, h: 100 }
      ].concat(extraPieces || []),
      prompts: []
    };
  },
  hold: function () {
    var input = STK.noInput();
    for (var i = 0; i < arguments.length; i++) input.held[arguments[i]] = true;
    return input;
  },
  press: function () {
    var input = STK.noInput();
    for (var i = 0; i < arguments.length; i++) { input.held[arguments[i]] = true; input.pressed[arguments[i]] = true; }
    return input;
  },
  sim: function (world, seconds, input) {
    var events = [], steps = Math.round(seconds / STK.STEP);
    var later = { held: input.held || {}, pressed: {} };
    var first = { held: input.held || {}, pressed: input.pressed || {} };
    for (var i = 0; i < steps; i++) events = events.concat(STK.stepWorld(world, i === 0 ? first : later, STK.STEP));
    return events;
  }
};
