// =====================================================================
//  LEVEL 1 - TUTORIAL
//  A black void with white platforms. Each part teaches one move.
//
//  x is how far along the level a piece starts. y is how far DOWN it is
//  (bigger y = lower). w is how wide, h is how tall.
// =====================================================================
STK.addLevel({
  name: 'Tutorial',
  background: '#000',        // the colour of the void
  platformColor: '#fff',     // the colour of everything you stand on
  scenery: 'none',
  start: { x: 80, y: 400 },  // where the stick figure begins
  fallY: 1100,               // fall below this and you go back to the start

  pieces: [
    // 1. START - learn to move
    { type: 'platform', x: 0, y: 400, w: 500, h: 30 },

    // 2. A gap to jump, then the ramp you slide down
    { type: 'platform', x: 620, y: 400, w: 160, h: 30 },
    { type: 'ramp', x: 780, y: 400, w: 300, h: 150 },

    // 3. The trampoline at the bottom of the ramp. Flip off it!
    { type: 'trampoline', x: 1085, y: 560, w: 130 },

    // 4. A long platform with a wall hanging down. Slide under it.
    { type: 'platform', x: 1330, y: 480, w: 770, h: 30 },
    { type: 'hangingWall', x: 1700, y: 60, w: 60, h: 390 },

    // 5. A gap too big to jump. Wall ride the blue glow to get across.
    { type: 'blueWall', x: 2060, y: 330, w: 680, h: 150, look: 'glow' },

    // 6. A platform, a moving platform, and another platform
    { type: 'platform', x: 2700, y: 480, w: 250, h: 30 },
    { type: 'movingPlatform', x: 3080, y: 440, w: 120, h: 20, moveY: 120, seconds: 4 },
    { type: 'platform', x: 3310, y: 480, w: 800, h: 30 },

    // 7. A wall with a hole in it. Jump, then dive through.
    { type: 'gapWall', x: 3700, y: 0, w: 20, h: 480, gapY: 330, gapH: 58 },

    // 8. FINISH
    { type: 'finish', x: 4000, y: 380, w: 40, h: 100 }
  ],

  // Words that float in the level. x is where, y is how far down, text is what it says.
  prompts: [
    { x: 200,  y: 270, text: 'A and D to move' },
    { x: 410,  y: 270, text: 'W to jump' },
    { x: 760,  y: 270, text: 'Space to slide down' },
    { x: 1150, y: 380, text: 'Right Arrow or Left Arrow\nto flip' },
    { x: 1580, y: 340, text: 'Space to slide under' },
    { x: 1960, y: 280, text: 'Shift to wall ride\nthe blue glow' },
    { x: 3540, y: 300, text: 'W then Space\nto dive through' }
  ]
});
