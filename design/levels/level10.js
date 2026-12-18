// =====================================================================
//  LEVEL 10 - WINDMILL WAY
//  New: a FAN that throws you into a DIVE over a big gap.
//
//  x is how far along the level a piece starts. y is how far DOWN it is
//  (bigger y = lower). w is how wide, h is how tall.
//  This is a FARM level: roofs are barns and cottages, trampolines are cows,
//  and the GRASS sends you back to the start.
// =====================================================================
STK.addLevel({
  name: 'Windmill Way',
  background: '#102a2a',
  platformColor: '#6f6a4a',
  scenery: 'farm',
  start: { x: 80, y: 500 },
  fallY: 1400,

  pieces: [
    // A MOVING PLANK over the gap.
    { type: 'platform', x: 0, y: 500, w: 300, h: 40 },
    { type: 'movingPlatform', x: 430, y: 450, w: 120, h: 20, moveY: 60, seconds: 3 },
    { type: 'platform', x: 660, y: 500, w: 700, h: 40 },
    { type: 'grass', x: -600, y: 640, w: 1560, h: 600 },

    // A FAN. Jump into the wind and it lifts you to the higher roof.
    { type: 'fan', x: 1210, y: 200, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 1440, y: 330, w: 1230, h: 40 },
    { type: 'grass', x: 960, y: 640, w: 900, h: 600 },

    // A THICK BEAM. Slide under it.
    { type: 'hangingWall', x: 2110, y: -100, w: 120, h: 390 },
    { type: 'grass', x: 1860, y: 470, w: 560, h: 600 },

    // A RAMP. Slide down it and keep sliding under the beam.
    { type: 'ramp', x: 2670, y: 330, w: 300, h: 150 },
    { type: 'platform', x: 2970, y: 480, w: 850, h: 40 },
    { type: 'hangingWall', x: 3120, y: 50, w: 60, h: 390 },
    { type: 'grass', x: 2420, y: 620, w: 1100, h: 600 },

    // A BARN SIGN to wall ride across the gap.
    { type: 'blueWall', x: 3770, y: 310, w: 700, h: 160, look: 'billboard' },
    { type: 'platform', x: 4420, y: 480, w: 800, h: 40 },
    { type: 'grass', x: 3520, y: 620, w: 1200, h: 600 },

    // A GAP too wide for a normal jump. Hold SHIFT to SPRINT, then jump.
    { type: 'platform', x: 5470, y: 480, w: 600, h: 40 },
    { type: 'grass', x: 4720, y: 620, w: 1100, h: 600 },

    // HAY BALES that crumble just after you land. Keep jumping!
    { type: 'crumblePlatform', x: 6180, y: 480, w: 120, h: 20, seconds: 0.5 },
    { type: 'crumblePlatform', x: 6410, y: 480, w: 120, h: 20, seconds: 0.5 },
    { type: 'platform', x: 6640, y: 480, w: 680, h: 40 },
    { type: 'grass', x: 5820, y: 620, w: 1100, h: 600 },

    // A FAN, then a BIG GAP. Ride the wind up, then DIVE across.
    { type: 'fan', x: 7170, y: 180, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 7590, y: 420, w: 950, h: 40 },
    { type: 'grass', x: 6920, y: 620, w: 1120, h: 600 },

    // The last wall. Jump, then dive through the hole into the FINISH.
    { type: 'gapWall', x: 8520, y: -280, w: 20, h: 700, gapY: 270, gapH: 58 },
    { type: 'finish', x: 8580, y: 210, w: 40, h: 200 },
    { type: 'grass', x: 8040, y: 560, w: 700, h: 600 }
  ],

  // Words painted in the level.
  prompts: [
    { x: 7090, y: 330, text: 'Jump into the fan,\nthen S to dive across' }
  ]
});
