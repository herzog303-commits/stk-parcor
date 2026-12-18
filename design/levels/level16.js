// =====================================================================
//  LEVEL 16 - FROST VILLAGE
//  A new place: the snowy mountains. New: COMBOS, two obstacles with no rest between them.
//
//  x is how far along the level a piece starts. y is how far DOWN it is
//  (bigger y = lower). w is how wide, h is how tall.
//  This is a SNOW level: ledges are cabins and icy cliffs,
//  and the icy WATER sends you back to the start.
// =====================================================================
STK.addLevel({
  name: 'Frost Village',
  background: '#0b1830',
  platformColor: '#8fb6d9',
  scenery: 'snow',
  start: { x: 80, y: 500 },
  fallY: 1400,

  pieces: [
    // A FAN. Jump into the wind and it lifts you to the higher roof.
    { type: 'platform', x: 0, y: 500, w: 400, h: 40 },
    { type: 'fan', x: 250, y: 200, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 480, y: 330, w: 1520, h: 40 },
    { type: 'water', x: -600, y: 640, w: 1500, h: 600 },

    // COMBO: a BEAM with SPIKES right behind it. Slide under, then jump straight out of the slide.
    { type: 'hangingWall', x: 1150, y: -100, w: 60, h: 390 },
    { type: 'spikes', x: 1320, y: 310, w: 40, h: 20 },
    { type: 'water', x: 900, y: 470, w: 700, h: 600 },

    // A FAN. Jump into the wind and it lifts you to the higher roof.
    { type: 'fan', x: 1850, y: 30, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 2080, y: 160, w: 670, h: 40 },
    { type: 'water', x: 1600, y: 470, w: 900, h: 600 },

    // ICE SLABS that crumble just after you land. Keep jumping!
    { type: 'crumblePlatform', x: 2860, y: 160, w: 120, h: 20, seconds: 0.4 },
    { type: 'crumblePlatform', x: 3090, y: 160, w: 120, h: 20, seconds: 0.4 },
    { type: 'crumblePlatform', x: 3320, y: 160, w: 120, h: 20, seconds: 0.4 },
    { type: 'platform', x: 3550, y: 160, w: 780, h: 40 },
    { type: 'water', x: 2500, y: 300, w: 1330, h: 600 },

    // COMBO: a SPRINT GAP with SPIKES where you land. Sprint, jump, and jump again at once.
    { type: 'platform', x: 4590, y: 160, w: 810, h: 40 },
    { type: 'spikes', x: 4760, y: 140, w: 40, h: 20 },
    { type: 'water', x: 3830, y: 300, w: 1320, h: 600 },

    // A RAMP. Slide down it and keep sliding under the beam.
    { type: 'ramp', x: 5400, y: 160, w: 300, h: 150 },
    { type: 'platform', x: 5700, y: 310, w: 850, h: 40 },
    { type: 'hangingWall', x: 5850, y: -120, w: 60, h: 390 },
    { type: 'water', x: 5150, y: 450, w: 1100, h: 600 },

    // A GLOWING SIGN to wall ride across the gap.
    { type: 'blueWall', x: 6500, y: 140, w: 700, h: 160, look: 'billboard' },
    { type: 'platform', x: 7150, y: 310, w: 550, h: 40 },
    { type: 'water', x: 6250, y: 450, w: 1200, h: 600 },

    // COMBO: a RAMP into a HUGE GAP. Slide down for speed and jump out of the slide near the edge.
    { type: 'ramp', x: 7700, y: 310, w: 300, h: 150 },
    { type: 'platform', x: 8000, y: 460, w: 200, h: 40 },
    { type: 'platform', x: 8580, y: 460, w: 920, h: 40 },
    { type: 'water', x: 7450, y: 600, w: 1550, h: 600 },

    // The last wall. Jump, then dive through the hole into the FINISH.
    { type: 'gapWall', x: 9480, y: -240, w: 20, h: 700, gapY: 310, gapH: 58 },
    { type: 'finish', x: 9540, y: 250, w: 40, h: 200 },
    { type: 'water', x: 9000, y: 600, w: 700, h: 600 }
  ],

  // Words painted in the level.
  prompts: [
    { x: 230, y: 300, text: 'Do not touch the icy WATER!\nWatch for COMBOS: two things at once.' }
  ]
});
