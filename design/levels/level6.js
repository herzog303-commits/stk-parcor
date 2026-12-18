// =====================================================================
//  LEVEL 6 - NEON HEIGHTS
//  A long run with a bit of everything.
//
//  x is how far along the level a piece starts. y is how far DOWN it is
//  (bigger y = lower). w is how wide, h is how tall.
// =====================================================================
STK.addLevel({
  name: 'Neon Heights',
  background: '#0a1a12',
  platformColor: '#4f8f6a',
  scenery: 'rooftops',
  start: { x: 80, y: 500 },
  fallY: 1240,

  pieces: [
    // A TRAMPOLINE on a step. Flip off it up to the higher roof.
    { type: 'platform', x: 0, y: 500, w: 300, h: 40 },
    { type: 'platform', x: 300, y: 540, w: 150, h: 40 },
    { type: 'trampoline', x: 310, y: 530, w: 130 },
    { type: 'platform', x: 530, y: 410, w: 870, h: 40 },

    // A MOVING PLATFORM over the gap.
    { type: 'movingPlatform', x: 1530, y: 360, w: 120, h: 20, moveY: 60, seconds: 3 },
    { type: 'platform', x: 1760, y: 410, w: 700, h: 40 },

    // A FAN. Jump into the wind and it lifts you to the higher roof.
    { type: 'fan', x: 2310, y: 110, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 2540, y: 240, w: 670, h: 40 },

    // CRUMBLING slabs. They fall just after you land. Keep jumping!
    { type: 'crumblePlatform', x: 3320, y: 240, w: 120, h: 20, seconds: 0.5 },
    { type: 'crumblePlatform', x: 3550, y: 240, w: 120, h: 20, seconds: 0.5 },
    { type: 'platform', x: 3780, y: 240, w: 1080, h: 40 },

    // A HANGING WALL. Slide under it.
    { type: 'hangingWall', x: 4310, y: -190, w: 60, h: 390 },

    // A TRAMPOLINE on a step. Flip off it up to the higher roof.
    { type: 'platform', x: 4860, y: 280, w: 150, h: 40 },
    { type: 'trampoline', x: 4870, y: 270, w: 130 },
    { type: 'platform', x: 5090, y: 150, w: 820, h: 40 },

    // A RAMP. Slide down it and keep sliding under the wall.
    { type: 'ramp', x: 5910, y: 150, w: 300, h: 150 },
    { type: 'platform', x: 6210, y: 300, w: 1300, h: 40 },
    { type: 'hangingWall', x: 6360, y: -130, w: 60, h: 390 },

    // SPIKES on the roof. Jump over them!
    { type: 'spikes', x: 7010, y: 280, w: 40, h: 20 },

    // CRUMBLING slabs. They fall just after you land. Keep jumping!
    { type: 'crumblePlatform', x: 7620, y: 300, w: 120, h: 20, seconds: 0.5 },
    { type: 'crumblePlatform', x: 7850, y: 300, w: 120, h: 20, seconds: 0.5 },
    { type: 'platform', x: 8080, y: 300, w: 780, h: 40 },

    // The last wall. Jump, then dive through the hole into the FINISH.
    { type: 'gapWall', x: 8840, y: -400, w: 20, h: 700, gapY: 150, gapH: 58 },
    { type: 'finish', x: 8900, y: 90, w: 40, h: 200 }
  ],

  prompts: []
});
