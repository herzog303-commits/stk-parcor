// =====================================================================
//  LEVEL 11 - HAY BALE HOP
//  Everything gets a bit harder: wider spikes, thicker beams, faster bales.
//
//  x is how far along the level a piece starts. y is how far DOWN it is
//  (bigger y = lower). w is how wide, h is how tall.
//  This is a FARM level: roofs are barns and cottages, trampolines are cows,
//  and the GRASS sends you back to the start.
// =====================================================================
STK.addLevel({
  name: 'Hay Bale Hop',
  background: '#2a1e36',
  platformColor: '#8a6a3a',
  scenery: 'farm',
  start: { x: 80, y: 500 },
  fallY: 1410,

  pieces: [
    // A FAN, then a BIG GAP. Ride the wind up, then DIVE across.
    { type: 'platform', x: 0, y: 500, w: 400, h: 40 },
    { type: 'fan', x: 250, y: 200, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 690, y: 440, w: 750, h: 40 },
    { type: 'grass', x: -600, y: 640, w: 1740, h: 600 },

    // A COW. Land on her back and she bounces you. Flip up to the higher roof.
    { type: 'platform', x: 1440, y: 510, w: 150, h: 40 },
    { type: 'trampoline', x: 1450, y: 470, w: 130 },
    { type: 'platform', x: 1670, y: 350, w: 870, h: 40 },
    { type: 'grass', x: 1140, y: 650, w: 1100, h: 600 },

    // A MOVING PLANK over the gap.
    { type: 'movingPlatform', x: 2670, y: 300, w: 120, h: 20, moveY: 60, seconds: 2.5 },
    { type: 'platform', x: 2900, y: 350, w: 1110, h: 40 },
    { type: 'grass', x: 2240, y: 490, w: 960, h: 600 },

    // A THICK BEAM. Slide under it.
    { type: 'hangingWall', x: 3450, y: -80, w: 120, h: 390 },
    { type: 'grass', x: 3200, y: 490, w: 560, h: 600 },

    // HAY BALES that crumble just after you land. Keep jumping!
    { type: 'crumblePlatform', x: 4120, y: 350, w: 120, h: 20, seconds: 0.4 },
    { type: 'crumblePlatform', x: 4350, y: 350, w: 120, h: 20, seconds: 0.4 },
    { type: 'crumblePlatform', x: 4580, y: 350, w: 120, h: 20, seconds: 0.4 },
    { type: 'platform', x: 4810, y: 350, w: 580, h: 40 },
    { type: 'grass', x: 3760, y: 490, w: 1330, h: 600 },

    // A COW. Land on her back and she bounces you. Flip up to the higher roof.
    { type: 'platform', x: 5390, y: 420, w: 150, h: 40 },
    { type: 'trampoline', x: 5400, y: 380, w: 130 },
    { type: 'platform', x: 5620, y: 260, w: 1380, h: 40 },
    { type: 'grass', x: 5090, y: 560, w: 1100, h: 600 },

    // WIDER SPIKES. Jump late.
    { type: 'spikes', x: 6440, y: 240, w: 80, h: 20 },
    { type: 'grass', x: 6190, y: 400, w: 560, h: 600 },

    // A RAMP. Slide down it and keep sliding under the beam.
    { type: 'ramp', x: 7000, y: 260, w: 300, h: 150 },
    { type: 'platform', x: 7300, y: 410, w: 1610, h: 40 },
    { type: 'hangingWall', x: 7450, y: -20, w: 60, h: 390 },
    { type: 'grass', x: 6750, y: 550, w: 1100, h: 600 },

    // WIDER SPIKES. Jump late.
    { type: 'spikes', x: 8100, y: 390, w: 80, h: 20 },
    { type: 'grass', x: 7850, y: 550, w: 560, h: 600 },

    // The last wall. Jump, then dive through the hole into the FINISH.
    { type: 'gapWall', x: 8890, y: -290, w: 20, h: 700, gapY: 260, gapH: 58 },
    { type: 'finish', x: 8950, y: 200, w: 40, h: 200 },
    { type: 'grass', x: 8410, y: 550, w: 700, h: 600 }
  ],

  prompts: []
});
