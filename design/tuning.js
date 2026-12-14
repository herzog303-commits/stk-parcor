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
  flipSeconds: 0.4,     // How long one flip takes. Smaller = faster spins, easier to land.
  crashSeconds: 0.6,    // How long you are stuck after landing in the middle of a flip. Bigger = harsher.

  // ---------- TRAMPOLINES ----------
  trampolinePower: 900, // How hard a trampoline throws you. Bigger = further.
  trampolineAngle: 25,  // How far forwards it throws. 0 = straight up, 90 = flat along the ground.

  // ---------- THE STICK FIGURE'S SIZE ----------
  bodyWidth: 24,        // How wide the figure is.
  standHeight: 60,      // How tall the figure is standing up.
  lowHeight: 24,        // How tall the figure is when sliding or diving. Smaller = fits through smaller gaps.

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
  // shape: how it is drawn. Head: none, cap, beanie, crown. Body: none, tee, stripes, hoodie.
  //        Legs: none, shorts, pants.
  // color: any colour name or code, like 'red' or '#e33'.
  clothes: {
    head: [
      { name: 'No hat',     score: 0,    shape: 'none',   color: '#fff' },
      { name: 'Red cap',    score: 300,  shape: 'cap',    color: '#e33' },
      { name: 'Blue beanie', score: 900, shape: 'beanie', color: '#39f' },
      { name: 'Gold crown', score: 2500, shape: 'crown',  color: '#fc3' }
    ],
    body: [
      { name: 'No shirt',     score: 0,    shape: 'none',    color: '#fff' },
      { name: 'Green tee',    score: 200,  shape: 'tee',     color: '#3c6' },
      { name: 'Stripy shirt', score: 700,  shape: 'stripes', color: '#e33' },
      { name: 'Purple hoodie', score: 1800, shape: 'hoodie', color: '#93f' }
    ],
    legs: [
      { name: 'No pants',     score: 0,    shape: 'none',   color: '#fff' },
      { name: 'Blue shorts',  score: 400,  shape: 'shorts', color: '#36c' },
      { name: 'Black pants',  score: 1200, shape: 'pants',  color: '#555' }
    ]
  }
};
