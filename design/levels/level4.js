// =====================================================================
//  LEVEL 4 - CRUMBLE STREET
//  New: CRUMBLING slabs that fall after you land on them.
//
//  x is how far along the level a piece starts. y is how far DOWN it is
//  (bigger y = lower). w is how wide, h is how tall.
// =====================================================================
STK.addLevel({
  name: 'Crumble Street',
  background: '#081a24',
  platformColor: '#4f7f8f',
  scenery: 'rooftops',
  start: { x: 80, y: 500 },
  fallY: 1240,

  pieces: [
    // A GAP down to a lower roof. Take a run up.
    { type: 'platform', x: 0, y: 500, w: 300, h: 40 },
    { type: 'platform', x: 470, y: 540, w: 550, h: 40 },

    // CRUMBLING slabs. They fall just after you land. Keep jumping!
    { type: 'crumblePlatform', x: 1130, y: 540, w: 120, h: 20, seconds: 0.5 },
    { type: 'crumblePlatform', x: 1360, y: 540, w: 120, h: 20, seconds: 0.5 },
    { type: 'platform', x: 1590, y: 540, w: 580, h: 40 },

    // A BILLBOARD to wall ride across the gap.
    { type: 'blueWall', x: 2120, y: 370, w: 700, h: 160, look: 'billboard' },
    { type: 'platform', x: 2770, y: 540, w: 700, h: 40 },

    // A FAN. Jump into the wind and it lifts you to the higher roof.
    { type: 'fan', x: 3320, y: 240, w: 100, h: 300, power: 700 },
    { type: 'platform', x: 3550, y: 370, w: 720, h: 40 },

    // A BILLBOARD to wall ride across the gap.
    { type: 'blueWall', x: 4220, y: 200, w: 700, h: 160, look: 'billboard' },
    { type: 'platform', x: 4870, y: 370, w: 600, h: 40 },

    // A GAP down to a lower roof. Take a run up.
    { type: 'platform', x: 5640, y: 410, w: 1300, h: 40 },

    // SPIKES on the roof. Jump over them!
    { type: 'spikes', x: 6190, y: 390, w: 40, h: 20 },

    // The last wall. Jump, then dive through the hole into the FINISH.
    { type: 'gapWall', x: 6920, y: -290, w: 20, h: 700, gapY: 260, gapH: 58 },
    { type: 'finish', x: 6980, y: 200, w: 40, h: 200 }
  ],

  prompts: []
});
