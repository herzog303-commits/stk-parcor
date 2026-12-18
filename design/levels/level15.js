// =====================================================================
//  LEVEL 15 - THE BIG FARM RUN
//  The longest, hardest level. Every obstacle in the game is in here.
//
//  x is how far along the level a piece starts. y is how far DOWN it is
//  (bigger y = lower). w is how wide, h is how tall.
//  This is a FARM level: roofs are barns and cottages, trampolines are cows,
//  and the GRASS sends you back to the start.
// =====================================================================
STK.addLevel({
  name: 'The Big Farm Run',
  background: '#1e0e22',
  platformColor: '#9a4a3a',
  scenery: 'farm',
  start: { x: 80, y: 500 },
  fallY: 1560,

  pieces: [
    // A BARN SIGN to wall ride across the gap.
    { type: 'platform', x: 0, y: 500, w: 300, h: 40 },
    { type: 'blueWall', x: 250, y: 330, w: 700, h: 160, look: 'billboard' },
    { type: 'platform', x: 900, y: 500, w: 1410, h: 40 },
    { type: 'grass', x: -600, y: 640, w: 1800, h: 600 },

    // TWO BEAMS. Slide, stand up, slide again.
    { type: 'hangingWall', x: 1450, y: 70, w: 60, h: 390 },
    { type: 'hangingWall', x: 1760, y: 70, w: 60, h: 390 },
    { type: 'grass', x: 1200, y: 640, w: 860, h: 600 },

    // A RAMP. Slide down it and keep sliding under the beam.
    { type: 'ramp', x: 2310, y: 500, w: 300, h: 150 },
    { type: 'platform', x: 2610, y: 650, w: 1810, h: 40 },
    { type: 'hangingWall', x: 2760, y: 220, w: 60, h: 390 },
    { type: 'grass', x: 2060, y: 790, w: 1100, h: 600 },

    // TWO BEAMS. Slide, stand up, slide again.
    { type: 'hangingWall', x: 3410, y: 220, w: 60, h: 390 },
    { type: 'hangingWall', x: 3720, y: 220, w: 60, h: 390 },
    { type: 'grass', x: 3160, y: 790, w: 860, h: 600 },

    // A FAN, then a BIG GAP. Ride the wind up, then DIVE across.
    { type: 'fan', x: 4270, y: 350, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 4730, y: 590, w: 750, h: 40 },
    { type: 'grass', x: 4020, y: 790, w: 1160, h: 600 },

    // A WIDE GAP. Jump from the very edge.
    { type: 'platform', x: 5675, y: 590, w: 600, h: 40 },
    { type: 'grass', x: 5180, y: 730, w: 795, h: 600 },

    // A MOVING PLANK over the gap.
    { type: 'movingPlatform', x: 6405, y: 540, w: 120, h: 20, moveY: 60, seconds: 2 },
    { type: 'platform', x: 6635, y: 590, w: 600, h: 40 },
    { type: 'grass', x: 5975, y: 730, w: 960, h: 600 },

    // A COW. Land on her back and she bounces you. Flip up to the higher roof.
    { type: 'platform', x: 7235, y: 660, w: 150, h: 40 },
    { type: 'trampoline', x: 7245, y: 620, w: 130 },
    { type: 'platform', x: 7465, y: 500, w: 1070, h: 40 },
    { type: 'grass', x: 6935, y: 800, w: 1100, h: 600 },

    // A GAP too wide for a normal jump. Hold SHIFT to SPRINT, then jump.
    { type: 'platform', x: 8810, y: 500, w: 600, h: 40 },
    { type: 'grass', x: 8035, y: 640, w: 1125, h: 600 },

    // HAY BALES that crumble just after you land. Keep jumping!
    { type: 'crumblePlatform', x: 9520, y: 500, w: 120, h: 20, seconds: 0.3 },
    { type: 'crumblePlatform', x: 9750, y: 500, w: 120, h: 20, seconds: 0.3 },
    { type: 'crumblePlatform', x: 9980, y: 500, w: 120, h: 20, seconds: 0.3 },
    { type: 'crumblePlatform', x: 10210, y: 500, w: 120, h: 20, seconds: 0.3 },
    { type: 'platform', x: 10440, y: 500, w: 1380, h: 40 },
    { type: 'grass', x: 9160, y: 640, w: 1560, h: 600 },

    // TWO lots of SPIKES. Land between them and jump again.
    { type: 'spikes', x: 10970, y: 480, w: 60, h: 20 },
    { type: 'spikes', x: 11250, y: 480, w: 60, h: 20 },
    { type: 'grass', x: 10720, y: 640, w: 800, h: 600 },

    // A BARN SIGN to wall ride across the gap.
    { type: 'blueWall', x: 11770, y: 330, w: 700, h: 160, look: 'billboard' },
    { type: 'platform', x: 12420, y: 500, w: 700, h: 40 },
    { type: 'grass', x: 11520, y: 640, w: 1200, h: 600 },

    // A FAN. Jump into the wind and it lifts you to the higher roof.
    { type: 'fan', x: 12970, y: 200, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 13200, y: 330, w: 920, h: 40 },
    { type: 'grass', x: 12720, y: 640, w: 900, h: 600 },

    // The last wall. Jump, then dive through the hole into the FINISH.
    { type: 'gapWall', x: 14100, y: -370, w: 20, h: 700, gapY: 180, gapH: 58 },
    { type: 'finish', x: 14160, y: 120, w: 40, h: 200 },
    { type: 'grass', x: 13620, y: 470, w: 700, h: 600 }
  ],

  prompts: []
});
