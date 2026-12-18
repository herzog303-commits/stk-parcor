// =====================================================================
//  LEVEL 13 - COTTAGE LANE
//  Double spikes and double beams start showing up.
//
//  x is how far along the level a piece starts. y is how far DOWN it is
//  (bigger y = lower). w is how wide, h is how tall.
//  This is a FARM level: roofs are barns and cottages, trampolines are cows,
//  and the GRASS sends you back to the start.
// =====================================================================
STK.addLevel({
  name: 'Cottage Lane',
  background: '#241a30',
  platformColor: '#6a5a7a',
  scenery: 'farm',
  start: { x: 80, y: 500 },
  fallY: 1400,

  pieces: [
    // A WIDE GAP. Jump from the very edge.
    { type: 'platform', x: 0, y: 500, w: 300, h: 40 },
    { type: 'platform', x: 495, y: 500, w: 600, h: 40 },
    { type: 'grass', x: -600, y: 640, w: 1395, h: 600 },

    // A BARN SIGN to wall ride across the gap.
    { type: 'blueWall', x: 1045, y: 330, w: 700, h: 160, look: 'billboard' },
    { type: 'platform', x: 1695, y: 500, w: 700, h: 40 },
    { type: 'grass', x: 795, y: 640, w: 1200, h: 600 },

    // A FAN. Jump into the wind and it lifts you to the higher roof.
    { type: 'fan', x: 2245, y: 200, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 2475, y: 330, w: 1520, h: 40 },
    { type: 'grass', x: 1995, y: 640, w: 900, h: 600 },

    // TWO lots of SPIKES. Land between them and jump again.
    { type: 'spikes', x: 3145, y: 310, w: 60, h: 20 },
    { type: 'spikes', x: 3425, y: 310, w: 60, h: 20 },
    { type: 'grass', x: 2895, y: 470, w: 800, h: 600 },

    // A MOVING PLANK over the gap.
    { type: 'movingPlatform', x: 4125, y: 280, w: 120, h: 20, moveY: 60, seconds: 2.5 },
    { type: 'platform', x: 4355, y: 330, w: 800, h: 40 },
    { type: 'grass', x: 3695, y: 470, w: 960, h: 600 },

    // A GAP too wide for a normal jump. Hold SHIFT to SPRINT, then jump.
    { type: 'platform', x: 5430, y: 330, w: 1400, h: 40 },
    { type: 'grass', x: 4655, y: 470, w: 1125, h: 600 },

    // TWO lots of SPIKES. Land between them and jump again.
    { type: 'spikes', x: 6030, y: 310, w: 60, h: 20 },
    { type: 'spikes', x: 6310, y: 310, w: 60, h: 20 },
    { type: 'grass', x: 5780, y: 470, w: 800, h: 600 },

    // A RAMP. Slide down it and keep sliding under the beam.
    { type: 'ramp', x: 6830, y: 330, w: 300, h: 150 },
    { type: 'platform', x: 7130, y: 480, w: 950, h: 40 },
    { type: 'hangingWall', x: 7280, y: 50, w: 60, h: 390 },
    { type: 'grass', x: 6580, y: 620, w: 1100, h: 600 },

    // A FAN, then a BIG GAP. Ride the wind up, then DIVE across.
    { type: 'fan', x: 7930, y: 180, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 8390, y: 420, w: 950, h: 40 },
    { type: 'grass', x: 7680, y: 620, w: 1160, h: 600 },

    // A GAP too wide for a normal jump. Hold SHIFT to SPRINT, then jump.
    { type: 'platform', x: 9605, y: 420, w: 1410, h: 40 },
    { type: 'grass', x: 8840, y: 560, w: 1115, h: 600 },

    // A THICK BEAM. Slide under it.
    { type: 'hangingWall', x: 10205, y: -10, w: 120, h: 390 },
    { type: 'grass', x: 9955, y: 560, w: 560, h: 600 },

    // The last wall. Jump, then dive through the hole into the FINISH.
    { type: 'gapWall', x: 10995, y: -280, w: 20, h: 700, gapY: 270, gapH: 58 },
    { type: 'finish', x: 11055, y: 210, w: 40, h: 200 },
    { type: 'grass', x: 10515, y: 560, w: 700, h: 600 }
  ],

  prompts: []
});
