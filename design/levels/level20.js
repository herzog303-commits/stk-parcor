// =====================================================================
//  LEVEL 20 - THE FROZEN SUMMIT
//  The last level. All six combos.
//
//  x is how far along the level a piece starts. y is how far DOWN it is
//  (bigger y = lower). w is how wide, h is how tall.
//  This is a SNOW level: ledges are cabins and icy cliffs,
//  and the icy WATER sends you back to the start.
// =====================================================================
STK.addLevel({
  name: 'The Frozen Summit',
  background: '#060e22',
  platformColor: '#a8cfee',
  scenery: 'snow',
  start: { x: 80, y: 500 },
  fallY: 1620,

  pieces: [
    // A RAMP. Slide down it and keep sliding under the beam.
    { type: 'platform', x: 0, y: 500, w: 250, h: 40 },
    { type: 'ramp', x: 250, y: 500, w: 300, h: 150 },
    { type: 'platform', x: 550, y: 650, w: 850, h: 40 },
    { type: 'hangingWall', x: 700, y: 220, w: 60, h: 390 },
    { type: 'water', x: -600, y: 790, w: 1700, h: 600 },

    // COMBO: a HOT TUB (a trampoline) throws you into a FAN. Hold right and ride it up to the high ledge.
    { type: 'platform', x: 1400, y: 720, w: 150, h: 40 },
    { type: 'trampoline', x: 1410, y: 680, w: 130 },
    { type: 'fan', x: 1620, y: 170, w: 100, h: 440, power: 700 },
    { type: 'platform', x: 1800, y: 250, w: 800, h: 40 },
    { type: 'water', x: 1100, y: 860, w: 1200, h: 600 },

    // A HOT TUB on a step. It is a trampoline. Flip up to the higher roof.
    { type: 'platform', x: 2600, y: 320, w: 150, h: 40 },
    { type: 'trampoline', x: 2610, y: 280, w: 130 },
    { type: 'platform', x: 2830, y: 160, w: 820, h: 40 },
    { type: 'water', x: 2300, y: 460, w: 1100, h: 600 },

    // COMBO: a RAMP into a HUGE GAP. Slide down for speed and jump out of the slide near the edge.
    { type: 'ramp', x: 3650, y: 160, w: 300, h: 150 },
    { type: 'platform', x: 3950, y: 310, w: 200, h: 40 },
    { type: 'platform', x: 4530, y: 310, w: 720, h: 40 },
    { type: 'water', x: 3400, y: 450, w: 1550, h: 600 },

    // A HOT TUB on a step. It is a trampoline. Flip up to the higher roof.
    { type: 'platform', x: 5250, y: 380, w: 150, h: 40 },
    { type: 'trampoline', x: 5260, y: 340, w: 130 },
    { type: 'platform', x: 5480, y: 220, w: 870, h: 40 },
    { type: 'water', x: 4950, y: 520, w: 1100, h: 600 },

    // A MOVING PLANK over the gap.
    { type: 'movingPlatform', x: 6480, y: 170, w: 120, h: 20, moveY: 60, seconds: 2 },
    { type: 'platform', x: 6710, y: 220, w: 1300, h: 40 },
    { type: 'water', x: 6050, y: 360, w: 960, h: 600 },

    // COMBO: a BEAM with SPIKES right behind it. Slide under, then jump straight out of the slide.
    { type: 'hangingWall', x: 7260, y: -210, w: 60, h: 390 },
    { type: 'spikes', x: 7430, y: 200, w: 40, h: 20 },
    { type: 'water', x: 7010, y: 360, w: 700, h: 600 },

    // A WIDE GAP. Jump from the very edge.
    { type: 'platform', x: 8205, y: 220, w: 550, h: 40 },
    { type: 'water', x: 7710, y: 360, w: 795, h: 600 },

    // COMBO: CRUMBLING ICE, then a BEAM as soon as you land. Jump, jump, jump, slide.
    { type: 'crumblePlatform', x: 8865, y: 220, w: 120, h: 20, seconds: 0.4 },
    { type: 'crumblePlatform', x: 9095, y: 220, w: 120, h: 20, seconds: 0.4 },
    { type: 'platform', x: 9325, y: 220, w: 960, h: 40 },
    { type: 'hangingWall', x: 9495, y: -210, w: 60, h: 390 },
    { type: 'water', x: 8505, y: 360, w: 1380, h: 600 },

    // COMBO: a FAN that drops you on SPIKES. Dive at the top to fly over them.
    { type: 'fan', x: 10135, y: -80, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 10365, y: 50, w: 970, h: 40 },
    { type: 'spikes', x: 10445, y: 30, w: 80, h: 20 },
    { type: 'water', x: 9885, y: 360, w: 1200, h: 600 },

    // A RAMP. Slide down it and keep sliding under the beam.
    { type: 'ramp', x: 11335, y: 50, w: 300, h: 150 },
    { type: 'platform', x: 11635, y: 200, w: 1050, h: 40 },
    { type: 'hangingWall', x: 11785, y: -230, w: 60, h: 390 },
    { type: 'water', x: 11085, y: 340, w: 1100, h: 600 },

    // COMBO: a SPRINT GAP with SPIKES where you land. Sprint, jump, and jump again at once.
    { type: 'platform', x: 12945, y: 200, w: 1060, h: 40 },
    { type: 'spikes', x: 13115, y: 180, w: 40, h: 20 },
    { type: 'water', x: 12185, y: 340, w: 1320, h: 600 },

    // The last wall. Jump, then dive through the hole into the FINISH.
    { type: 'gapWall', x: 13985, y: -500, w: 20, h: 700, gapY: 50, gapH: 58 },
    { type: 'finish', x: 14045, y: -10, w: 40, h: 200 },
    { type: 'water', x: 13505, y: 340, w: 700, h: 600 }
  ],

  prompts: []
});
