// =====================================================================
//  LEVEL 9 - BARN DASH
//  New: gaps you have to SPRINT (hold Shift) to clear.
//
//  x is how far along the level a piece starts. y is how far DOWN it is
//  (bigger y = lower). w is how wide, h is how tall.
//  This is a FARM level: roofs are barns and cottages, trampolines are cows,
//  and the GRASS sends you back to the start.
// =====================================================================
STK.addLevel({
  name: 'Barn Dash',
  background: '#1a2440',
  platformColor: '#8a4a3a',
  scenery: 'farm',
  start: { x: 80, y: 500 },
  fallY: 1550,

  pieces: [
    // A GAP down to a lower roof.
    { type: 'platform', x: 0, y: 500, w: 300, h: 40 },
    { type: 'platform', x: 470, y: 540, w: 800, h: 40 },
    { type: 'grass', x: -600, y: 680, w: 1370, h: 600 },

    // A GAP too wide for a normal jump. Hold SHIFT to SPRINT, then jump.
    { type: 'platform', x: 1520, y: 540, w: 600, h: 40 },
    { type: 'grass', x: 770, y: 680, w: 1100, h: 600 },

    // HAY BALES that crumble just after you land. Keep jumping!
    { type: 'crumblePlatform', x: 2230, y: 540, w: 120, h: 20, seconds: 0.5 },
    { type: 'crumblePlatform', x: 2460, y: 540, w: 120, h: 20, seconds: 0.5 },
    { type: 'platform', x: 2690, y: 540, w: 580, h: 40 },
    { type: 'grass', x: 1870, y: 680, w: 1100, h: 600 },

    // A GAP down to a lower roof.
    { type: 'platform', x: 3440, y: 580, w: 600, h: 40 },
    { type: 'grass', x: 2970, y: 720, w: 770, h: 600 },

    // A COW. Land on her back and she bounces you. Flip up to the higher roof.
    { type: 'platform', x: 4040, y: 650, w: 150, h: 40 },
    { type: 'trampoline', x: 4050, y: 610, w: 130 },
    { type: 'platform', x: 4270, y: 490, w: 870, h: 40 },
    { type: 'grass', x: 3740, y: 790, w: 1100, h: 600 },

    // A BARN SIGN to wall ride across the gap.
    { type: 'blueWall', x: 5090, y: 320, w: 700, h: 160, look: 'billboard' },
    { type: 'platform', x: 5740, y: 490, w: 1360, h: 40 },
    { type: 'grass', x: 4840, y: 630, w: 1200, h: 600 },

    // A HANGING BEAM. Slide under it.
    { type: 'hangingWall', x: 6290, y: 60, w: 60, h: 390 },
    { type: 'grass', x: 6040, y: 630, w: 560, h: 600 },

    // The last wall. Jump, then dive through the hole into the FINISH.
    { type: 'gapWall', x: 7080, y: -210, w: 20, h: 700, gapY: 340, gapH: 58 },
    { type: 'finish', x: 7140, y: 280, w: 40, h: 200 },
    { type: 'grass', x: 6600, y: 630, w: 700, h: 600 }
  ],

  // Words painted in the level.
  prompts: [
    { x: 1100, y: 410, text: 'Hold SHIFT to sprint,\nthen jump the wide gap' }
  ]
});
