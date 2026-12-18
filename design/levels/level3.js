// =====================================================================
//  LEVEL 3 - BIG CITY
//  A bigger city. New: SPIKES and FANS.
//
//  x is how far along the level a piece starts. y is how far DOWN it is
//  (bigger y = lower). w is how wide, h is how tall.
// =====================================================================
STK.addLevel({
  name: 'Big City',
  background: '#10082a',
  platformColor: '#6a5aa0',
  scenery: 'rooftops',
  start: { x: 80, y: 500 },
  fallY: 1350,

  pieces: [
    // A BILLBOARD to wall ride across the gap.
    { type: 'platform', x: 0, y: 500, w: 300, h: 40 },
    { type: 'blueWall', x: 250, y: 330, w: 700, h: 160, look: 'billboard' },
    { type: 'platform', x: 900, y: 500, w: 1050, h: 40 },

    // A HANGING WALL. Slide under it.
    { type: 'hangingWall', x: 1450, y: 70, w: 60, h: 390 },

    // A RAMP. Slide down it and keep sliding under the wall.
    { type: 'ramp', x: 1950, y: 500, w: 300, h: 150 },
    { type: 'platform', x: 2250, y: 650, w: 950, h: 40 },
    { type: 'hangingWall', x: 2400, y: 220, w: 60, h: 390 },

    // A FAN. Jump into the wind and it lifts you to the higher roof.
    { type: 'fan', x: 3050, y: 350, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 3280, y: 480, w: 1220, h: 40 },

    // SPIKES on the roof. Jump over them!
    { type: 'spikes', x: 3950, y: 460, w: 40, h: 20 },

    // A GAP down to a lower roof. Take a run up.
    { type: 'platform', x: 4670, y: 520, w: 800, h: 40 },

    // The last wall. Jump, then dive through the hole into the FINISH.
    { type: 'gapWall', x: 5450, y: -180, w: 20, h: 700, gapY: 370, gapH: 58 },
    { type: 'finish', x: 5510, y: 310, w: 40, h: 200 }
  ],

  prompts: []
});
