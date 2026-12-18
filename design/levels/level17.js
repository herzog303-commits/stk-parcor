// =====================================================================
//  LEVEL 17 - ICICLE RIDGE
//  Three combos, and everything else at its hardest.
//
//  x is how far along the level a piece starts. y is how far DOWN it is
//  (bigger y = lower). w is how wide, h is how tall.
//  This is a SNOW level: ledges are cabins and icy cliffs,
//  and the icy WATER sends you back to the start.
// =====================================================================
STK.addLevel({
  name: 'Icicle Ridge',
  background: '#101a3a',
  platformColor: '#9ab0e0',
  scenery: 'snow',
  start: { x: 80, y: 500 },
  fallY: 1410,

  pieces: [
    // A FAN, then a BIG GAP. Ride the wind up, then DIVE across.
    { type: 'platform', x: 0, y: 500, w: 400, h: 40 },
    { type: 'fan', x: 250, y: 200, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 710, y: 440, w: 1450, h: 40 },
    { type: 'water', x: -600, y: 640, w: 1760, h: 600 },

    // COMBO: a BEAM with SPIKES right behind it. Slide under, then jump straight out of the slide.
    { type: 'hangingWall', x: 1410, y: 10, w: 60, h: 390 },
    { type: 'spikes', x: 1580, y: 420, w: 40, h: 20 },
    { type: 'water', x: 1160, y: 580, w: 700, h: 600 },

    // A MOVING PLANK over the gap.
    { type: 'movingPlatform', x: 2290, y: 390, w: 120, h: 20, moveY: 60, seconds: 2 },
    { type: 'platform', x: 2520, y: 440, w: 600, h: 40 },
    { type: 'water', x: 1860, y: 580, w: 960, h: 600 },

    // A GLOWING SIGN to wall ride across the gap.
    { type: 'blueWall', x: 3070, y: 270, w: 700, h: 160, look: 'billboard' },
    { type: 'platform', x: 3720, y: 440, w: 600, h: 40 },
    { type: 'water', x: 2820, y: 580, w: 1200, h: 600 },

    // A HOT TUB on a step. It is a trampoline. Flip up to the higher roof.
    { type: 'platform', x: 4320, y: 510, w: 150, h: 40 },
    { type: 'trampoline', x: 4330, y: 470, w: 130 },
    { type: 'platform', x: 4550, y: 350, w: 970, h: 40 },
    { type: 'water', x: 4020, y: 650, w: 1100, h: 600 },

    // COMBO: a FAN that drops you on SPIKES. Dive at the top to fly over them.
    { type: 'fan', x: 5370, y: 50, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 5600, y: 180, w: 1020, h: 40 },
    { type: 'spikes', x: 5680, y: 160, w: 80, h: 20 },
    { type: 'water', x: 5120, y: 490, w: 1200, h: 600 },

    // A GLOWING SIGN to wall ride across the gap.
    { type: 'blueWall', x: 6570, y: 10, w: 700, h: 160, look: 'billboard' },
    { type: 'platform', x: 7220, y: 180, w: 800, h: 40 },
    { type: 'water', x: 6320, y: 320, w: 1200, h: 600 },

    // A GAP too wide for a normal jump. Hold SHIFT to SPRINT, then jump.
    { type: 'platform', x: 8295, y: 180, w: 600, h: 40 },
    { type: 'water', x: 7520, y: 320, w: 1125, h: 600 },

    // COMBO: CRUMBLING ICE, then a BEAM as soon as you land. Jump, jump, jump, slide.
    { type: 'crumblePlatform', x: 9005, y: 180, w: 120, h: 20, seconds: 0.4 },
    { type: 'crumblePlatform', x: 9235, y: 180, w: 120, h: 20, seconds: 0.4 },
    { type: 'platform', x: 9465, y: 180, w: 1060, h: 40 },
    { type: 'hangingWall', x: 9635, y: -250, w: 60, h: 390 },
    { type: 'water', x: 8645, y: 320, w: 1380, h: 600 },

    // The last wall. Jump, then dive through the hole into the FINISH.
    { type: 'gapWall', x: 10505, y: -520, w: 20, h: 700, gapY: 30, gapH: 58 },
    { type: 'finish', x: 10565, y: -30, w: 40, h: 200 },
    { type: 'water', x: 10025, y: 320, w: 700, h: 600 }
  ],

  prompts: []
});
