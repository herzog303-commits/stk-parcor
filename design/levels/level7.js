// =====================================================================
//  LEVEL 7 - SKYLINE SPRINT
//  The longest level so far. Everything you have learned.
//
//  x is how far along the level a piece starts. y is how far DOWN it is
//  (bigger y = lower). w is how wide, h is how tall.
// =====================================================================
STK.addLevel({
  name: 'Skyline Sprint',
  background: '#200a12',
  platformColor: '#9a5a5a',
  scenery: 'rooftops',
  start: { x: 80, y: 500 },
  fallY: 1260,

  pieces: [
    // A HANGING WALL. Slide under it.
    { type: 'platform', x: 0, y: 500, w: 1300, h: 40 },
    { type: 'hangingWall', x: 250, y: 70, w: 60, h: 390 },

    // SPIKES on the roof. Jump over them!
    { type: 'spikes', x: 750, y: 480, w: 40, h: 20 },

    // A GAP down to a lower roof. Take a run up.
    { type: 'platform', x: 1470, y: 540, w: 700, h: 40 },

    // A FAN. Jump into the wind and it lifts you to the higher roof.
    { type: 'fan', x: 2020, y: 240, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 2250, y: 370, w: 670, h: 40 },

    // A RAMP. Slide down it and keep sliding under the wall.
    { type: 'ramp', x: 2920, y: 370, w: 300, h: 150 },
    { type: 'platform', x: 3220, y: 520, w: 850, h: 40 },
    { type: 'hangingWall', x: 3370, y: 90, w: 60, h: 390 },

    // A TRAMPOLINE on a step. Flip off it up to the higher roof.
    { type: 'platform', x: 4070, y: 560, w: 150, h: 40 },
    { type: 'trampoline', x: 4080, y: 550, w: 130 },
    { type: 'platform', x: 4300, y: 430, w: 870, h: 40 },

    // A BILLBOARD to wall ride across the gap.
    { type: 'blueWall', x: 5120, y: 260, w: 700, h: 160, look: 'billboard' },
    { type: 'platform', x: 5770, y: 430, w: 600, h: 40 },

    // A TRAMPOLINE on a step. Flip off it up to the higher roof.
    { type: 'platform', x: 6370, y: 470, w: 150, h: 40 },
    { type: 'trampoline', x: 6380, y: 460, w: 130 },
    { type: 'platform', x: 6600, y: 340, w: 1320, h: 40 },

    // SPIKES on the roof. Jump over them!
    { type: 'spikes', x: 7420, y: 320, w: 40, h: 20 },

    // CRUMBLING slabs. They fall just after you land. Keep jumping!
    { type: 'crumblePlatform', x: 8030, y: 340, w: 120, h: 20, seconds: 0.5 },
    { type: 'crumblePlatform', x: 8260, y: 340, w: 120, h: 20, seconds: 0.5 },
    { type: 'platform', x: 8490, y: 340, w: 780, h: 40 },

    // The last wall. Jump, then dive through the hole into the FINISH.
    { type: 'gapWall', x: 9250, y: -360, w: 20, h: 700, gapY: 190, gapH: 58 },
    { type: 'finish', x: 9310, y: 130, w: 40, h: 200 }
  ],

  prompts: []
});
