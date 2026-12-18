// =====================================================================
//  LEVEL 5 - WIND TUNNEL
//  Fans, billboards and a trampoline.
//
//  x is how far along the level a piece starts. y is how far DOWN it is
//  (bigger y = lower). w is how wide, h is how tall.
// =====================================================================
STK.addLevel({
  name: 'Wind Tunnel',
  background: '#1a0d1f',
  platformColor: '#8a5a86',
  scenery: 'rooftops',
  start: { x: 80, y: 500 },
  fallY: 1200,

  pieces: [
    // SPIKES on the roof. Jump over them!
    { type: 'platform', x: 0, y: 500, w: 800, h: 40 },
    { type: 'spikes', x: 250, y: 480, w: 40, h: 20 },

    // A BILLBOARD to wall ride across the gap.
    { type: 'blueWall', x: 750, y: 330, w: 700, h: 160, look: 'billboard' },
    { type: 'platform', x: 1400, y: 500, w: 700, h: 40 },

    // A FAN. Jump into the wind and it lifts you to the higher roof.
    { type: 'fan', x: 1950, y: 200, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 2180, y: 330, w: 720, h: 40 },

    // A TRAMPOLINE on a step. Flip off it up to the higher roof.
    { type: 'platform', x: 2900, y: 370, w: 150, h: 40 },
    { type: 'trampoline', x: 2910, y: 360, w: 130 },
    { type: 'platform', x: 3130, y: 240, w: 1470, h: 40 },

    // A HANGING WALL. Slide under it.
    { type: 'hangingWall', x: 3950, y: -190, w: 60, h: 390 },

    // A FAN. Jump into the wind and it lifts you to the higher roof.
    { type: 'fan', x: 4450, y: -60, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 4680, y: 70, w: 1220, h: 40 },

    // A HANGING WALL. Slide under it.
    { type: 'hangingWall', x: 5350, y: -360, w: 60, h: 390 },

    // A GAP down to a lower roof. Take a run up.
    { type: 'platform', x: 6070, y: 110, w: 800, h: 40 },

    // The last wall. Jump, then dive through the hole into the FINISH.
    { type: 'gapWall', x: 6850, y: -590, w: 20, h: 700, gapY: -40, gapH: 58 },
    { type: 'finish', x: 6910, y: -100, w: 40, h: 200 }
  ],

  prompts: []
});
