// =====================================================================
//  LEVEL 19 - AVALANCHE ALLEY
//  Five combos.
//
//  x is how far along the level a piece starts. y is how far DOWN it is
//  (bigger y = lower). w is how wide, h is how tall.
//  This is a SNOW level: ledges are cabins and icy cliffs,
//  and the icy WATER sends you back to the start.
// =====================================================================
STK.addLevel({
  name: 'Avalanche Alley',
  background: '#1a1236',
  platformColor: '#b0a0e0',
  scenery: 'snow',
  start: { x: 80, y: 500 },
  fallY: 1550,

  pieces: [
    // A RAMP. Slide down it and keep sliding under the beam.
    { type: 'platform', x: 0, y: 500, w: 250, h: 40 },
    { type: 'ramp', x: 250, y: 500, w: 300, h: 150 },
    { type: 'platform', x: 550, y: 650, w: 1750, h: 40 },
    { type: 'hangingWall', x: 700, y: 220, w: 60, h: 390 },
    { type: 'water', x: -600, y: 790, w: 1700, h: 600 },

    // TWO lots of ICICLE SPIKES. Land between them and jump again.
    { type: 'spikes', x: 1350, y: 630, w: 60, h: 20 },
    { type: 'spikes', x: 1630, y: 630, w: 60, h: 20 },
    { type: 'water', x: 1100, y: 790, w: 800, h: 600 },

    // A FAN, then a BIG GAP. Ride the wind up, then DIVE across.
    { type: 'fan', x: 2150, y: 350, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 2610, y: 590, w: 850, h: 40 },
    { type: 'water', x: 1900, y: 790, w: 1160, h: 600 },

    // COMBO: a FAN that drops you on SPIKES. Dive at the top to fly over them.
    { type: 'fan', x: 3310, y: 290, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 3540, y: 420, w: 1220, h: 40 },
    { type: 'spikes', x: 3620, y: 400, w: 80, h: 20 },
    { type: 'water', x: 3060, y: 730, w: 1200, h: 600 },

    // COMBO: a SPRINT GAP with SPIKES where you land. Sprint, jump, and jump again at once.
    { type: 'platform', x: 5020, y: 420, w: 860, h: 40 },
    { type: 'spikes', x: 5190, y: 400, w: 40, h: 20 },
    { type: 'water', x: 4260, y: 560, w: 1320, h: 600 },

    // A WIDE GAP. Jump from the very edge.
    { type: 'platform', x: 6075, y: 420, w: 1400, h: 40 },
    { type: 'water', x: 5580, y: 560, w: 795, h: 600 },

    // COMBO: a BEAM with SPIKES right behind it. Slide under, then jump straight out of the slide.
    { type: 'hangingWall', x: 6625, y: -10, w: 60, h: 390 },
    { type: 'spikes', x: 6795, y: 400, w: 40, h: 20 },
    { type: 'water', x: 6375, y: 560, w: 700, h: 600 },

    // A FAN, then a BIG GAP. Ride the wind up, then DIVE across.
    { type: 'fan', x: 7325, y: 120, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 7785, y: 360, w: 1560, h: 40 },
    { type: 'water', x: 7075, y: 560, w: 1160, h: 600 },

    // TWO BEAMS. Slide, stand up, slide again.
    { type: 'hangingWall', x: 8485, y: -70, w: 60, h: 390 },
    { type: 'hangingWall', x: 8795, y: -70, w: 60, h: 390 },
    { type: 'water', x: 8235, y: 500, w: 860, h: 600 },

    // COMBO: CRUMBLING ICE, then a BEAM as soon as you land. Jump, jump, jump, slide.
    { type: 'crumblePlatform', x: 9455, y: 360, w: 120, h: 20, seconds: 0.4 },
    { type: 'crumblePlatform', x: 9685, y: 360, w: 120, h: 20, seconds: 0.4 },
    { type: 'platform', x: 9915, y: 360, w: 810, h: 40 },
    { type: 'hangingWall', x: 10085, y: -70, w: 60, h: 390 },
    { type: 'water', x: 9095, y: 500, w: 1380, h: 600 },

    // COMBO: a RAMP into a HUGE GAP. Slide down for speed and jump out of the slide near the edge.
    { type: 'ramp', x: 10725, y: 360, w: 300, h: 150 },
    { type: 'platform', x: 11025, y: 510, w: 200, h: 40 },
    { type: 'platform', x: 11605, y: 510, w: 920, h: 40 },
    { type: 'water', x: 10475, y: 650, w: 1550, h: 600 },

    // The last wall. Jump, then dive through the hole into the FINISH.
    { type: 'gapWall', x: 12505, y: -190, w: 20, h: 700, gapY: 360, gapH: 58 },
    { type: 'finish', x: 12565, y: 300, w: 40, h: 200 },
    { type: 'water', x: 12025, y: 650, w: 700, h: 600 }
  ],

  prompts: []
});
