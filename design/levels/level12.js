// =====================================================================
//  LEVEL 12 - TRACTOR TRAIL
//  A long one. Save your sprint for the wide gaps.
//
//  x is how far along the level a piece starts. y is how far DOWN it is
//  (bigger y = lower). w is how wide, h is how tall.
//  This is a FARM level: roofs are barns and cottages, trampolines are cows,
//  and the GRASS sends you back to the start.
// =====================================================================
STK.addLevel({
  name: 'Tractor Trail',
  background: '#0c2238',
  platformColor: '#7a4a4a',
  scenery: 'farm',
  start: { x: 80, y: 500 },
  fallY: 1410,

  pieces: [
    // A GAP too wide for a normal jump. Hold SHIFT to SPRINT, then jump.
    { type: 'platform', x: 0, y: 500, w: 500, h: 40 },
    { type: 'platform', x: 765, y: 500, w: 650, h: 40 },
    { type: 'grass', x: -600, y: 640, w: 1715, h: 600 },

    // A BARN SIGN to wall ride across the gap.
    { type: 'blueWall', x: 1365, y: 330, w: 700, h: 160, look: 'billboard' },
    { type: 'platform', x: 2015, y: 500, w: 700, h: 40 },
    { type: 'grass', x: 1115, y: 640, w: 1200, h: 600 },

    // A FAN, then a BIG GAP. Ride the wind up, then DIVE across.
    { type: 'fan', x: 2565, y: 200, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 3005, y: 440, w: 1260, h: 40 },
    { type: 'grass', x: 2315, y: 640, w: 1140, h: 600 },

    // WIDER SPIKES. Jump late.
    { type: 'spikes', x: 3705, y: 420, w: 80, h: 20 },
    { type: 'grass', x: 3455, y: 580, w: 560, h: 600 },

    // HAY BALES that crumble just after you land. Keep jumping!
    { type: 'crumblePlatform', x: 4375, y: 440, w: 120, h: 20, seconds: 0.4 },
    { type: 'crumblePlatform', x: 4605, y: 440, w: 120, h: 20, seconds: 0.4 },
    { type: 'crumblePlatform', x: 4835, y: 440, w: 120, h: 20, seconds: 0.4 },
    { type: 'platform', x: 5065, y: 440, w: 580, h: 40 },
    { type: 'grass', x: 4015, y: 580, w: 1330, h: 600 },

    // A GAP. Jump from the very edge.
    { type: 'platform', x: 5830, y: 440, w: 600, h: 40 },
    { type: 'grass', x: 5345, y: 580, w: 785, h: 600 },

    // A COW. Land on her back and she bounces you. Flip up to the higher roof.
    { type: 'platform', x: 6430, y: 510, w: 150, h: 40 },
    { type: 'trampoline', x: 6440, y: 470, w: 130 },
    { type: 'platform', x: 6660, y: 350, w: 820, h: 40 },
    { type: 'grass', x: 6130, y: 650, w: 1100, h: 600 },

    // A RAMP. Slide down it and keep sliding under the beam.
    { type: 'ramp', x: 7480, y: 350, w: 300, h: 150 },
    { type: 'platform', x: 7780, y: 500, w: 950, h: 40 },
    { type: 'hangingWall', x: 7930, y: 70, w: 60, h: 390 },
    { type: 'grass', x: 7230, y: 640, w: 1100, h: 600 },

    // A FAN. Jump into the wind and it lifts you to the higher roof.
    { type: 'fan', x: 8580, y: 200, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 8810, y: 330, w: 820, h: 40 },
    { type: 'grass', x: 8330, y: 640, w: 900, h: 600 },

    // A FAN, then a BIG GAP. Ride the wind up, then DIVE across.
    { type: 'fan', x: 9480, y: 30, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 9920, y: 270, w: 950, h: 40 },
    { type: 'grass', x: 9230, y: 470, w: 1140, h: 600 },

    // The last wall. Jump, then dive through the hole into the FINISH.
    { type: 'gapWall', x: 10850, y: -430, w: 20, h: 700, gapY: 120, gapH: 58 },
    { type: 'finish', x: 10910, y: 60, w: 40, h: 200 },
    { type: 'grass', x: 10370, y: 410, w: 700, h: 600 }
  ],

  prompts: []
});
