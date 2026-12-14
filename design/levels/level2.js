// =====================================================================
//  LEVEL 2 - CITY ROOFTOPS
//  Night time, on top of the buildings.
//
//  x is how far along the level a piece starts. y is how far DOWN it is
//  (bigger y = lower). w is how wide, h is how tall.
//  On this level every platform is drawn as the top of a building.
// =====================================================================
STK.addLevel({
  name: 'City Rooftops',
  background: '#0b1026',     // the night sky
  platformColor: '#56618f',  // the buildings
  scenery: 'rooftops',
  start: { x: 80, y: 500 },
  fallY: 1250,

  pieces: [
    // ROOF 1 - the start. Then a big gap: take a run up!
    { type: 'platform', x: 0, y: 500, w: 500, h: 40 },

    // ROOF 2 - a bit lower
    { type: 'platform', x: 700, y: 560, w: 450, h: 40 },

    // The billboard you wall ride to get to roof 3
    { type: 'blueWall', x: 1100, y: 390, w: 700, h: 160, look: 'billboard' },

    // ROOF 3 - with a step down at the end where the trampoline sits
    { type: 'platform', x: 1750, y: 560, w: 400, h: 40 },
    { type: 'platform', x: 2150, y: 600, w: 150, h: 40 },
    { type: 'trampoline', x: 2160, y: 590, w: 130 },

    // ROOF 4 - higher up. The trampoline gets you there.
    // (If the trampoline has fallen, a slide then a jump off roof 3 can just make it. Or press R.)
    { type: 'platform', x: 2380, y: 470, w: 620, h: 40 },

    // The last wall, right on the edge. Slide, jump, then dive through the hole...
    { type: 'gapWall', x: 2980, y: -200, w: 20, h: 670, gapY: 320, gapH: 58 },

    // ...into the FINISH line hanging in the air
    { type: 'finish', x: 3040, y: 260, w: 40, h: 200 }
  ],

  prompts: []
});
