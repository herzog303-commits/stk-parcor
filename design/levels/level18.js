// =====================================================================
//  LEVEL 18 - NORTHERN LIGHTS
//  Four combos, and a long climb up a fan.
//
//  x is how far along the level a piece starts. y is how far DOWN it is
//  (bigger y = lower). w is how wide, h is how tall.
//  This is a SNOW level: ledges are cabins and icy cliffs,
//  and the icy WATER sends you back to the start.
// =====================================================================
STK.addLevel({
  name: 'Northern Lights',
  background: '#07202a',
  platformColor: '#86c5c0',
  scenery: 'snow',
  start: { x: 80, y: 500 },
  fallY: 1550,

  pieces: [
    // A RAMP. Slide down it and keep sliding under the beam.
    { type: 'platform', x: 0, y: 500, w: 250, h: 40 },
    { type: 'ramp', x: 250, y: 500, w: 300, h: 150 },
    { type: 'platform', x: 550, y: 650, w: 950, h: 40 },
    { type: 'hangingWall', x: 700, y: 220, w: 60, h: 390 },
    { type: 'water', x: -600, y: 790, w: 1700, h: 600 },

    // A FAN. Jump into the wind and it lifts you to the higher roof.
    { type: 'fan', x: 1350, y: 350, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 1580, y: 480, w: 720, h: 40 },
    { type: 'water', x: 1100, y: 790, w: 900, h: 600 },

    // COMBO: a HOT TUB (a trampoline) throws you into a FAN. Hold right and ride it up to the high ledge.
    { type: 'platform', x: 2300, y: 550, w: 150, h: 40 },
    { type: 'trampoline', x: 2310, y: 510, w: 130 },
    { type: 'fan', x: 2520, y: 0, w: 100, h: 440, power: 700 },
    { type: 'platform', x: 2700, y: 80, w: 750, h: 40 },
    { type: 'water', x: 2000, y: 690, w: 1200, h: 600 },

    // COMBO: a RAMP into a HUGE GAP. Slide down for speed and jump out of the slide near the edge.
    { type: 'ramp', x: 3450, y: 80, w: 300, h: 150 },
    { type: 'platform', x: 3750, y: 230, w: 200, h: 40 },
    { type: 'platform', x: 4330, y: 230, w: 1580, h: 40 },
    { type: 'water', x: 3200, y: 370, w: 1550, h: 600 },

    // TWO BEAMS. Slide, stand up, slide again.
    { type: 'hangingWall', x: 5000, y: -200, w: 60, h: 390 },
    { type: 'hangingWall', x: 5310, y: -200, w: 60, h: 390 },
    { type: 'water', x: 4750, y: 370, w: 860, h: 600 },

    // A GLOWING SIGN to wall ride across the gap.
    { type: 'blueWall', x: 5860, y: 60, w: 700, h: 160, look: 'billboard' },
    { type: 'platform', x: 6510, y: 230, w: 550, h: 40 },
    { type: 'water', x: 5610, y: 370, w: 1200, h: 600 },

    // COMBO: CRUMBLING ICE, then a BEAM as soon as you land. Jump, jump, jump, slide.
    { type: 'crumblePlatform', x: 7170, y: 230, w: 120, h: 20, seconds: 0.4 },
    { type: 'crumblePlatform', x: 7400, y: 230, w: 120, h: 20, seconds: 0.4 },
    { type: 'platform', x: 7630, y: 230, w: 860, h: 40 },
    { type: 'hangingWall', x: 7800, y: -200, w: 60, h: 390 },
    { type: 'water', x: 6810, y: 370, w: 1380, h: 600 },

    // A GLOWING SIGN to wall ride across the gap.
    { type: 'blueWall', x: 8440, y: 60, w: 700, h: 160, look: 'billboard' },
    { type: 'platform', x: 9090, y: 230, w: 800, h: 40 },
    { type: 'water', x: 8190, y: 370, w: 1200, h: 600 },

    // COMBO: a SPRINT GAP with SPIKES where you land. Sprint, jump, and jump again at once.
    { type: 'platform', x: 10150, y: 230, w: 1860, h: 40 },
    { type: 'spikes', x: 10320, y: 210, w: 40, h: 20 },
    { type: 'water', x: 9390, y: 370, w: 1320, h: 600 },

    // TWO lots of ICICLE SPIKES. Land between them and jump again.
    { type: 'spikes', x: 10960, y: 210, w: 60, h: 20 },
    { type: 'spikes', x: 11240, y: 210, w: 60, h: 20 },
    { type: 'water', x: 10710, y: 370, w: 800, h: 600 },

    // The last wall. Jump, then dive through the hole into the FINISH.
    { type: 'gapWall', x: 11990, y: -470, w: 20, h: 700, gapY: 80, gapH: 58 },
    { type: 'finish', x: 12050, y: 20, w: 40, h: 200 },
    { type: 'water', x: 11510, y: 370, w: 700, h: 600 }
  ],

  prompts: []
});
