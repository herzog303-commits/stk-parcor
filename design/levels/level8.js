// =====================================================================
//  LEVEL 8 - COW PASTURE
//  The first farm. Do not touch the GRASS. The cows are trampolines.
//
//  x is how far along the level a piece starts. y is how far DOWN it is
//  (bigger y = lower). w is how wide, h is how tall.
//  This is a FARM level: roofs are barns and cottages, trampolines are cows,
//  and the GRASS sends you back to the start.
// =====================================================================
STK.addLevel({
  name: 'Cow Pasture',
  background: '#0f2a3a',
  platformColor: '#7a5a3c',
  scenery: 'farm',
  start: { x: 80, y: 500 },
  fallY: 1470,

  pieces: [
    // A HANGING BEAM. Slide under it.
    { type: 'platform', x: 0, y: 500, w: 1420, h: 40 },
    { type: 'hangingWall', x: 250, y: 70, w: 60, h: 390 },
    { type: 'grass', x: -600, y: 640, w: 1160, h: 600 },

    // PITCHFORK SPIKES. Jump over them!
    { type: 'spikes', x: 810, y: 480, w: 40, h: 20 },
    { type: 'grass', x: 560, y: 640, w: 560, h: 600 },

    // A BARN SIGN to wall ride across the gap.
    { type: 'blueWall', x: 1370, y: 330, w: 700, h: 160, look: 'billboard' },
    { type: 'platform', x: 2020, y: 500, w: 600, h: 40 },
    { type: 'grass', x: 1120, y: 640, w: 1200, h: 600 },

    // A COW. Land on her back and she bounces you. Flip up to the higher roof.
    { type: 'platform', x: 2620, y: 570, w: 150, h: 40 },
    { type: 'trampoline', x: 2630, y: 530, w: 130 },
    { type: 'platform', x: 2850, y: 410, w: 1430, h: 40 },
    { type: 'grass', x: 2320, y: 710, w: 1100, h: 600 },

    // A HANGING BEAM. Slide under it.
    { type: 'hangingWall', x: 3670, y: -20, w: 60, h: 390 },
    { type: 'grass', x: 3420, y: 550, w: 560, h: 600 },

    // A BARN SIGN to wall ride across the gap.
    { type: 'blueWall', x: 4230, y: 240, w: 700, h: 160, look: 'billboard' },
    { type: 'platform', x: 4880, y: 410, w: 800, h: 40 },
    { type: 'grass', x: 3980, y: 550, w: 1200, h: 600 },

    // The last wall. Jump, then dive through the hole into the FINISH.
    { type: 'gapWall', x: 5660, y: -290, w: 20, h: 700, gapY: 260, gapH: 58 },
    { type: 'finish', x: 5720, y: 200, w: 40, h: 200 },
    { type: 'grass', x: 5180, y: 550, w: 700, h: 600 }
  ],

  // Words painted in the level.
  prompts: [
    { x: 560, y: 370, text: 'Do not touch the GRASS!\nThe cows are trampolines.' }
  ]
});
