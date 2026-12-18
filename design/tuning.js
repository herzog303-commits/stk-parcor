// =====================================================================
//  STK PARCOR - THE DESIGNER'S FILE
//  Change a number, save this file, then refresh the game to feel it.
//  Sizes are in pixels. Speeds are pixels per second. Times are seconds.
// =====================================================================
STK.tuning = {

  // ---------- RUNNING AND JUMPING ----------
  runSpeed: 300,        // How fast A and D move you. Bigger = faster.
  jumpHeight: 120,      // How high W jumps. Bigger = higher.
  gravity: 2000,        // How hard you get pulled down. Bigger = heavier, smaller = floaty.
  coyoteTime: 0.1,      // After running off an edge, how long W still works. Bigger = more forgiving.
  jumpBuffer: 0.1,      // Press W this long before landing and you still jump. Bigger = more forgiving.

  // ---------- SPRINTING ----------
  sprintSpeed: 450,     // How fast you run while holding Shift. Bigger = faster (and longer jumps).
  sprintSeconds: 4,     // How long a full sprint bar lasts. Bigger = more sprinting.
  sprintCooldown: 8,    // How long an empty bar takes to fill up again. Bigger = longer wait.
                        // Right now 1 second of sprinting costs 2 seconds of waiting (8 divided by 4).

  // ---------- SLIDING ----------
  slideSeconds: 0.5,    // How long a slide lasts on flat ground. Bigger = longer slide.
  slideSpeed: 420,      // How fast a slide goes. Bigger = faster.
  rampSlideBoost: 600,  // How much speed you gain each second sliding down a ramp. Bigger = wilder ramps.

  // ---------- DIVING ----------
  diveSpeed: 520,       // How fast a dive shoots you forwards. Bigger = longer dives.
  diveDrop: 100,        // How fast a dive starts going down. Bigger = steeper dive.

  // ---------- WALL RIDING ----------
  wallRideSpeed: 400,   // How fast you run across a blue wall. Bigger = faster.

  // ---------- FLIPS ----------
  flipSeconds: 0.72,    // How long one flip takes. Smaller = faster spins, easier to land.
                        // Right now a flip takes a bit longer than a normal jump lasts, so you need
                        // extra air (a trampoline, a drop, a ramp) to land one.
  crashSeconds: 0.6,    // How long you are stuck after landing in the middle of a flip. Bigger = harsher.

  // ---------- TRAMPOLINES ----------
  trampolinePower: 1100, // How hard a trampoline throws you. Bigger = further.
  trampolineAngle: 25,  // How far forwards it throws. 0 = straight up, 90 = flat along the ground.

  // ---------- THE STICK FIGURE'S SIZE ----------
  bodyWidth: 24,        // How wide the figure is.
  standHeight: 60,      // How tall the figure is standing up.
  lowHeight: 24,        // How tall the figure is when sliding or diving. Smaller = fits through smaller gaps.

  // ---------- KEYS ----------
  // Which key does what while playing. Each action can have more than one key: jump: ['W', 'Up Arrow']
  // Keys you can use: any letter, any number, 'Space', 'Shift', 'Enter',
  //                   'Up Arrow', 'Down Arrow', 'Left Arrow', 'Right Arrow'
  // One key can only do one thing. The menu keys (W A S D, arrows, Enter) and Esc never change.
  // If you change a key, change the hint words in design/levels/level1.js too.
  keys: {
    left:      ['A'],
    right:     ['D'],
    jump:      ['W', 'Space'],
    slide:     ['S'],            // slide on the ground, dive in the air
    wallRide:  ['I'],
    frontFlip: ['L'],
    backFlip:  ['J'],
    sprint:    ['Shift'],        // hold it while running
    restart:   ['R']
  },

  // ---------- POINTS ----------
  points: {
    frontFlip: 100,     // Points for one front flip.
    backFlip: 100,      // Points for one back flip.
    wallRide: 50,       // Points for a wall ride.
    dive: 40,           // Points for a dive.
    slideUnder: 30      // Points for sliding under a wall.
  },
  chainCap: 5,          // The biggest combo multiplier. A 3 trick combo is x3, up to this number.

  // ---------- CLOTHES ----------
  // name:  what the menu calls it.
  // score: the total points needed to unlock it. The first one in each list must be 0.
  // shape: how it is drawn.
  //        Head: none, cap, beanie, headband, helmet, party, tophat, halo, crown, furhat.
  //        Body: none, tee, stripes, jersey, vest, hoodie, jacket, cape, fuzzyjacket.
  //        Legs: none, shorts, pants, trackpants, boots, plaid.
  //        You can use a shape as many times as you like with different names and colours.
  // color: any colour name or code, like 'red' or '#e33'.
  clothes: {
    head: [
      { name: 'No hat',     score: 0,    shape: 'none',   color: '#fff' },
      { name: 'Red cap',    score: 300,  shape: 'cap',    color: '#e33' },
      { name: 'Ninja headband', score: 600,  shape: 'headband', color: '#e33' },
      { name: 'Blue beanie',    score: 900,  shape: 'beanie',   color: '#39f' },
      { name: 'Party hat',      score: 1300, shape: 'party',    color: '#f6c' },
      { name: 'Racing helmet',  score: 1700, shape: 'helmet',   color: '#f80' },
      { name: 'Top hat',        score: 2100, shape: 'tophat',   color: '#777' },
      { name: 'Gold crown',     score: 2500, shape: 'crown',    color: '#fc3' },
      { name: 'Halo',           score: 4000, shape: 'halo',     color: '#ff6' },
      { name: 'Fur hat',        score: 1500, shape: 'furhat',   color: '#8a5a3a', trim: '#f3ead8' }   // trim: the fluffy band
    ],
    body: [
      { name: 'No shirt',     score: 0,    shape: 'none',    color: '#fff' },
      { name: 'Green tee',    score: 200,  shape: 'tee',     color: '#3c6' },
      { name: 'Team jersey',   score: 450,  shape: 'jersey',  color: '#36c' },
      { name: 'Stripy shirt',  score: 700,  shape: 'stripes', color: '#e33' },
      { name: 'Orange vest',   score: 1000, shape: 'vest',    color: '#f80' },
      { name: 'Black jacket',  score: 1400, shape: 'jacket',  color: '#666' },
      { name: 'Purple hoodie', score: 1800, shape: 'hoodie',  color: '#93f' },
      { name: 'Red cape',      score: 3000, shape: 'cape',    color: '#e33', shirt: '#fc3' },  // shirt: the colour of the tee under the cape
      { name: 'Fuzzy jacket',  score: 1600, shape: 'fuzzyjacket', color: '#c9a06a', trim: '#f3ead8' }   // trim: the fluffy collar and cuffs
    ],
    legs: [
      { name: 'No pants',     score: 0,    shape: 'none',   color: '#fff' },
      { name: 'Blue shorts',  score: 400,  shape: 'shorts', color: '#36c' },
      { name: 'Red shorts',   score: 800,  shape: 'shorts', color: '#e33' },
      { name: 'Black pants',  score: 1200, shape: 'pants',  color: '#555' },
      { name: 'Track pants',  score: 1600, shape: 'trackpants', color: '#3c6' },
      { name: 'Gold boots',   score: 2200, shape: 'boots',  color: '#fc3' },
      { name: 'Fuzzy plaid pants', score: 1500, shape: 'plaid', color: '#c33', stripe: '#222', stripe2: '#fd5' }   // stripe, stripe2: the plaid lines
    ]
  }
};
