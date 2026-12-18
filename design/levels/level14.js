// =====================================================================
//  LEVEL 14 - HARVEST NIGHT
//  Everything at its hardest.
//
//  x is how far along the level a piece starts. y is how far DOWN it is
//  (bigger y = lower). w is how wide, h is how tall.
//  This is a FARM level: roofs are barns and cottages, trampolines are cows,
//  and the GRASS sends you back to the start.
// =====================================================================
STK.addLevel({
  name: 'Harvest Night',
  background: '#0a1830',
  platformColor: '#8a5a2a',
  scenery: 'farm',
  start: { x: 80, y: 500 },
  fallY: 1470,

  pieces: [
    // A COW. Land on her back and she bounces you. Flip up to the higher roof.
    { type: 'platform', x: 0, y: 500, w: 300, h: 40 },
    { type: 'platform', x: 300, y: 570, w: 150, h: 40 },
    { type: 'trampoline', x: 310, y: 530, w: 130 },
    { type: 'platform', x: 530, y: 410, w: 820, h: 40 },
    { type: 'grass', x: -600, y: 710, w: 1700, h: 600 },

    // A RAMP. Slide down it and keep sliding under the beam.
    { type: 'ramp', x: 1350, y: 410, w: 300, h: 150 },
    { type: 'platform', x: 1650, y: 560, w: 950, h: 40 },
    { type: 'hangingWall', x: 1800, y: 130, w: 60, h: 390 },
    { type: 'grass', x: 1100, y: 700, w: 1100, h: 600 },

    // A FAN, then a BIG GAP. Ride the wind up, then DIVE across.
    { type: 'fan', x: 2450, y: 260, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 2910, y: 500, w: 1550, h: 40 },
    { type: 'grass', x: 2200, y: 700, w: 1160, h: 600 },

    // TWO lots of SPIKES. Land between them and jump again.
    { type: 'spikes', x: 3610, y: 480, w: 60, h: 20 },
    { type: 'spikes', x: 3890, y: 480, w: 60, h: 20 },
    { type: 'grass', x: 3360, y: 640, w: 800, h: 600 },

    // A WIDE GAP. Jump from the very edge.
    { type: 'platform', x: 4655, y: 500, w: 600, h: 40 },
    { type: 'grass', x: 4160, y: 640, w: 795, h: 600 },

    // A COW. Land on her back and she bounces you. Flip up to the higher roof.
    { type: 'platform', x: 5255, y: 570, w: 150, h: 40 },
    { type: 'trampoline', x: 5265, y: 530, w: 130 },
    { type: 'platform', x: 5485, y: 410, w: 970, h: 40 },
    { type: 'grass', x: 4955, y: 710, w: 1100, h: 600 },

    // A FAN. Jump into the wind and it lifts you to the higher roof.
    { type: 'fan', x: 6305, y: 110, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 6535, y: 240, w: 920, h: 40 },
    { type: 'grass', x: 6055, y: 550, w: 900, h: 600 },

    // A GAP too wide for a normal jump. Hold SHIFT to SPRINT, then jump.
    { type: 'platform', x: 7730, y: 240, w: 600, h: 40 },
    { type: 'grass', x: 6955, y: 380, w: 1125, h: 600 },

    // A RAMP. Slide down it and keep sliding under the beam.
    { type: 'ramp', x: 8330, y: 240, w: 300, h: 150 },
    { type: 'platform', x: 8630, y: 390, w: 850, h: 40 },
    { type: 'hangingWall', x: 8780, y: -40, w: 60, h: 390 },
    { type: 'grass', x: 8080, y: 530, w: 1100, h: 600 },

    // A WIDE GAP. Jump from the very edge.
    { type: 'platform', x: 9675, y: 390, w: 550, h: 40 },
    { type: 'grass', x: 9180, y: 530, w: 795, h: 600 },

    // HAY BALES that crumble just after you land. Keep jumping!
    { type: 'crumblePlatform', x: 10335, y: 390, w: 120, h: 20, seconds: 0.3 },
    { type: 'crumblePlatform', x: 10565, y: 390, w: 120, h: 20, seconds: 0.3 },
    { type: 'crumblePlatform', x: 10795, y: 390, w: 120, h: 20, seconds: 0.3 },
    { type: 'crumblePlatform', x: 11025, y: 390, w: 120, h: 20, seconds: 0.3 },
    { type: 'platform', x: 11255, y: 390, w: 580, h: 40 },
    { type: 'grass', x: 9975, y: 530, w: 1560, h: 600 },

    // A MOVING PLANK over the gap.
    { type: 'movingPlatform', x: 11965, y: 340, w: 120, h: 20, moveY: 60, seconds: 2 },
    { type: 'platform', x: 12195, y: 390, w: 800, h: 40 },
    { type: 'grass', x: 11535, y: 530, w: 960, h: 600 },

    // The last wall. Jump, then dive through the hole into the FINISH.
    { type: 'gapWall', x: 12975, y: -310, w: 20, h: 700, gapY: 240, gapH: 58 },
    { type: 'finish', x: 13035, y: 180, w: 40, h: 200 },
    { type: 'grass', x: 12495, y: 530, w: 700, h: 600 }
  ],

  prompts: []
});
