// The stick figure: how it moves, and what it tells the rest of the game (events).
(function () {
  var MAX_MOVE = 8;        // no single move is longer than this, so nothing is skipped through
  var STEP_UP = 12;        // a lip this small is walked up, not bumped into
  var MAX_SPEED = 6000;    // safety cap so silly numbers cannot freeze the game

  STK.createPlayer = function (level, tuning) {
    return {
      x: level.start.x, y: level.start.y, vx: 0, vy: 0, facing: 1,
      state: 'ground', rotation: 0,
      groundId: null,      // the piece being stood on
      coyote: 0,           // time left in which a jump still works after leaving an edge
      buffer: 0,           // time left in which an early jump press still counts
      carry: 0,            // extra speed carried into the air from a slide, a ride or a trampoline
      slideTime: 0,        // time left in the current slide
      slidUnder: {},       // hanging walls already scored in this slide
      dived: false,        // one dive per time in the air
      rideId: null,        // the blue wall being ridden
      ridden: {},          // blue walls already ridden since last touching the ground
      flipDir: 0,          // 1 front flip, -1 back flip, 0 not flipping
      flipTime: 0,         // how long the current flip has been going
      flipQueued: 0,       // a flip pressed during a flip, waiting its turn
      crashTime: 0,        // time left lying on the ground after a crash
      trampolineId: null,  // the trampoline that threw the figure, while still in the air from it
      sprint: tuning ? tuning.sprintSeconds : 0,   // seconds of sprint left in the bar
      sprinting: false,    // running at sprint speed right now
      sprintSpent: false   // the bar ran out; let go of the sprint key before it fills again
    };
  };

  function isLow(p) { return p.state === 'slide' || p.state === 'dive'; }
  function onGround(p) { return p.state === 'ground' || p.state === 'slide' || p.state === 'crash'; }

  function rectFor(world, p, low) {
    var t = world.tuning, h = low ? t.lowHeight : t.standHeight;
    return { x: p.x - t.bodyWidth / 2, y: p.y - h, w: t.bodyWidth, h: h };
  }
  STK.playerRect = function (world) { return rectFor(world, world.player, isLow(world.player)); };

  function hitSolid(world, rect) {
    var solids = STK.solidRects(world);
    for (var i = 0; i < solids.length; i++) if (STK.rectsOverlap(rect, solids[i])) return solids[i];
    return null;
  }

  // Sideways move. Walls stop it; a small lip is stepped up.
  function moveX(world, p, dx) {
    if (!dx) return;
    p.x += dx;
    var solid = hitSolid(world, STK.playerRect(world));
    if (!solid) return;
    if (onGround(p) && solid.y < p.y && solid.y >= p.y - STEP_UP) {
      var oldY = p.y; p.y = solid.y;
      if (!hitSolid(world, STK.playerRect(world))) { p.groundId = solid.id; return; }
      p.y = oldY;
    }
    var half = world.tuning.bodyWidth / 2;
    p.x = dx > 0 ? solid.x - half : solid.x + solid.w + half;
    p.hitWall = true;
  }

  // Up or down move in the air. Returns what was landed on, or null.
  function moveY(world, p, dy) {
    var prevY = p.y, rect, solids, i, s;
    p.y += dy;
    rect = STK.playerRect(world);
    solids = STK.solidRects(world);
    if (dy < 0) {
      for (i = 0; i < solids.length; i++) {
        s = solids[i];
        if (STK.rectsOverlap(rect, s)) { p.y = s.y + s.h + rect.h; p.vy = 0; rect = STK.playerRect(world); }
      }
      return null;
    }
    var landing = null;
    function offer(y, id, kind) { if (!landing || y < landing.y) landing = { y: y, id: id, kind: kind }; }
    for (i = 0; i < solids.length; i++) {
      s = solids[i];
      // A platform that just moved up is compared from where its top was before it moved.
      var rose = Math.max(0, -(world.pieces[s.id].moved || 0));
      if (STK.rectsOverlap(rect, s) && prevY <= s.y + rose + 0.01) offer(s.y, s.id, world.pieces[s.id].type);
    }
    world.pieces.forEach(function (piece) {
      if (piece.type === 'ramp' && p.x >= piece.x && p.x <= piece.x + piece.w) {
        var ry = STK.rampYAt(piece, p.x);
        if (prevY <= ry + 1 && p.y >= ry) offer(ry, piece.id, 'ramp');
      }
    });
    world.pieces.forEach(function (piece) {
      if (piece.type === 'trampoline' && !piece.fallen && rect.x < piece.x + piece.w && rect.x + rect.w > piece.x &&
          prevY <= piece.y + 0.01 && p.y >= piece.y) offer(piece.y, piece.id, 'trampoline');
    });
    if (landing) p.y = landing.y;
    return landing;
  }

  // While on the ground: find what is underfoot and stay on it, or report that the ground is gone.
  function stick(world, p, reach) {
    var rect = STK.playerRect(world), best = null;
    function offer(y, id, kind) { if (!best || y < best.y) best = { y: y, id: id, kind: kind }; }
    STK.solidRects(world).forEach(function (s) {
      if (rect.x < s.x + s.w && rect.x + rect.w > s.x && s.y >= p.y - 0.5 && s.y <= p.y + reach)
        offer(s.y, s.id, world.pieces[s.id].type);
    });
    world.pieces.forEach(function (piece) {
      if (piece.type === 'ramp' && p.x >= piece.x && p.x <= piece.x + piece.w) {
        var ry = STK.rampYAt(piece, p.x);
        if (ry >= p.y - reach && ry <= p.y + reach) offer(ry, piece.id, 'ramp');
      }
    });
    if (best) { p.y = best.y; p.groundId = best.id; }
    return best;
  }

  function roomToStand(world, p) { return !hitSolid(world, rectFor(world, p, false)); }

  function jump(world, p) {
    var t = world.tuning;
    p.vy = -Math.sqrt(2 * t.gravity * t.jumpHeight);
    p.carry = p.state === 'ground' && !p.sprinting ? 0 : Math.abs(p.vx);   // a sprint, a slide or a ride keeps its speed
    p.state = 'air'; p.groundId = null; p.coyote = 0; p.buffer = 0;
  }

  function startSlide(world, p, speed) {
    var t = world.tuning;
    p.state = 'slide'; p.slideTime = t.slideSeconds; p.slidUnder = {};
    p.vx = p.facing * Math.max(t.slideSpeed, speed || 0);
  }

  function stopFlip(p) { p.flipDir = 0; p.flipTime = 0; p.flipQueued = 0; p.rotation = 0; }

  function startFlip(world, p, dir) {
    p.flipDir = dir; p.flipTime = 0; p.rotation = 0;
    if (p.trampolineId !== null) {           // flipping off a trampoline knocks it down
      var tramp = world.pieces[p.trampolineId];
      if (!tramp.fallen) { tramp.fallen = true; tramp.fallenAt = world.time; }
    }
  }

  function flipStep(world, p, input, dt, events) {
    var pressed = input.pressed.front ? 1 : input.pressed.back ? -1 : 0;
    if (pressed) { if (p.flipDir) p.flipQueued = pressed; else startFlip(world, p, pressed); }
    if (!p.flipDir) return;
    p.flipTime += dt;
    if (p.flipTime >= world.tuning.flipSeconds - 1e-9) {
      events.push({ type: 'trick', trick: p.flipDir > 0 ? 'frontFlip' : 'backFlip' });
      var next = p.flipQueued;
      stopFlip(p);
      if (next) startFlip(world, p, next);
    } else p.rotation = p.flipDir * 2 * Math.PI * p.flipTime / world.tuning.flipSeconds;
  }

  function bounce(world, p, landing, events) {
    var t = world.tuning, angle = t.trampolineAngle * Math.PI / 180;
    if (p.flipDir) events.push({ type: 'crash' });
    stopFlip(p);
    p.state = 'air'; p.facing = 1; p.groundId = null; p.coyote = 0;
    p.vx = t.trampolinePower * Math.sin(angle); p.vy = -t.trampolinePower * Math.cos(angle);
    p.carry = Math.abs(p.vx); p.dived = false; p.ridden = {}; p.trampolineId = landing.id;
    world.pieces[landing.id].bouncedAt = world.time;
  }

  function startRide(world, p, wall, events) {
    stopFlip(p);
    p.state = 'wallRide'; p.rideId = wall.id; p.ridden[wall.id] = true; p.groundId = null;
    p.vy = 0; p.vx = p.facing * world.tuning.wallRideSpeed; p.dived = false; p.coyote = 0;
    events.push({ type: 'trick', trick: 'wallRide' });
  }

  function tryRide(world, p, input, events) {
    if (!input.pressed.shift || p.flipDir) return false;
    var rect = STK.playerRect(world);
    for (var i = 0; i < world.pieces.length; i++) {
      var piece = world.pieces[i];
      if (piece.type === 'blueWall' && !p.ridden[piece.id] && STK.rectsOverlap(rect, piece)) {
        startRide(world, p, piece, events); return true;
      }
    }
    return false;
  }

  function endRide(p) { p.carry = Math.abs(p.vx); p.state = 'air'; p.rideId = null; p.vy = 0; }

  function land(world, p, landing, events) {
    if (landing.kind === 'trampoline') { bounce(world, p, landing, events); return; }
    p.vy = 0; p.groundId = landing.id; p.dived = false; p.carry = 0; p.ridden = {}; p.trampolineId = null;
    if (p.flipDir) {                         // landed in the middle of a flip
      stopFlip(p);
      p.state = 'crash'; p.crashTime = world.tuning.crashSeconds; p.vx = 0;
      events.push({ type: 'crash' });
    } else if (p.state === 'dive') {
      if (p.vx) p.facing = p.vx > 0 ? 1 : -1;
      startSlide(world, p, Math.abs(p.vx));
    } else p.state = 'ground';
  }

  function leaveGround(world, p) {
    p.carry = p.state === 'slide' || p.sprinting ? Math.abs(p.vx) : 0;
    p.state = 'air'; p.groundId = null; p.vy = 0; p.coyote = world.tuning.coyoteTime;
  }

  function heldDirection(input) { return (input.held.right ? 1 : 0) - (input.held.left ? 1 : 0); }

  function steer(world, p, input) {
    var dir = heldDirection(input);
    p.vx = dir * (p.sprinting ? world.tuning.sprintSpeed : world.tuning.runSpeed);
    if (dir) p.facing = dir;
  }

  // In the air you steer as on the ground, but speed carried from a slide, ride or trampoline is kept
  // until you steer against it.
  function steerInAir(world, p, input) {
    var dir = heldDirection(input), going = p.vx > 0 ? 1 : p.vx < 0 ? -1 : 0;
    if (dir && going && dir !== going) p.carry = 0;
    if (dir) { p.vx = dir * Math.max(world.tuning.runSpeed, p.carry); p.facing = dir; }
    else p.vx = going * p.carry;
  }

  // Sprinting empties the bar; not sprinting fills it, more slowly. An emptied bar waits for the key to be let go.
  function sprintStep(p, input, t, dt) {
    if (!input.held.sprint) p.sprintSpent = false;
    p.sprinting = !!input.held.sprint && p.state === 'ground' && heldDirection(input) !== 0 && p.sprint > 0 && !p.sprintSpent;
    if (p.sprinting) {
      p.sprint = Math.max(0, p.sprint - dt);
      if (p.sprint === 0) p.sprintSpent = true;
    } else if (!p.sprintSpent) p.sprint = Math.min(t.sprintSeconds, p.sprint + dt * t.sprintSeconds / t.sprintCooldown);
  }

  function slideStep(world, p, dt, events) {
    var t = world.tuning, ground = p.groundId !== null ? world.pieces[p.groundId] : null;
    var speed = Math.abs(p.vx);
    if (ground && ground.type === 'ramp' && ground.h !== 0) {
      p.facing = ground.h > 0 ? 1 : -1;                       // always downhill
      speed = Math.max(speed, t.slideSpeed) + t.rampSlideBoost * dt;
    } else {
      speed = Math.max(speed, t.slideSpeed);
      p.slideTime -= dt;
    }
    p.vx = p.facing * speed;
    if (p.buffer > 0 && roomToStand(world, p)) { jump(world, p); return; }
    if (p.slideTime <= 0 && roomToStand(world, p)) { p.state = 'ground'; p.vx = 0; }
  }

  function scoreSlideUnder(world, p, events) {
    var rect = STK.playerRect(world);
    world.pieces.forEach(function (piece) {
      if (piece.type !== 'hangingWall' || p.slidUnder[piece.id]) return;
      if (rect.x < piece.x + piece.w && rect.x + rect.w > piece.x && piece.y + piece.h <= rect.y + 0.01) {
        p.slidUnder[piece.id] = true;
        events.push({ type: 'trick', trick: 'slideUnder' });
      }
    });
  }

  STK.stepWorld = function (world, input, dt) {
    var events = [], p = world.player, t = world.tuning;
    STK.movePieces(world, dt);

    // Ride a moving platform.
    if (onGround(p) && p.groundId !== null && world.pieces[p.groundId].type === 'movingPlatform')
      p.y = world.pieces[p.groundId].y + world.pieces[p.groundId].offsetY;

    // Standing on a crumbling platform starts its countdown.
    if (onGround(p) && p.groundId !== null && world.pieces[p.groundId].type === 'crumblePlatform' &&
        world.pieces[p.groundId].steppedAt === null) world.pieces[p.groundId].steppedAt = world.time;

    if (input.pressed.jump) p.buffer = t.jumpBuffer;
    else p.buffer = Math.max(0, p.buffer - dt);

    sprintStep(p, input, t, dt);

    // Decide what the figure is trying to do.
    if (p.state === 'ground') {
      steer(world, p, input);
      if (p.buffer > 0) jump(world, p);
      else if (tryRide(world, p, input, events)) { /* riding now */ }
      else if (input.pressed.space) startSlide(world, p, 0);
    } else if (p.state === 'crash') {
      p.vx = 0; p.crashTime -= dt;
      if (p.crashTime <= 0) p.state = 'ground';
    } else if (p.state === 'wallRide') {
      if (p.buffer > 0) { p.rideId = null; jump(world, p); }
    } else if (p.state === 'slide') {
      slideStep(world, p, dt, events);
    } else if (p.state === 'air') {
      steerInAir(world, p, input);
      if (p.buffer > 0 && p.coyote > 0) jump(world, p);
      else if (tryRide(world, p, input, events)) { /* riding now */ }
      else if (input.pressed.space && !p.dived && !p.flipDir) {
        p.state = 'dive'; p.dived = true; p.coyote = 0;
        p.vx = p.facing * t.diveSpeed; p.vy = t.diveDrop;
        events.push({ type: 'trick', trick: 'dive' });
      }
      p.coyote = Math.max(0, p.coyote - dt);
      if (p.state === 'air') flipStep(world, p, input, dt, events);
    }

    // Work out the move for this step, then take it in small pieces.
    var dx = p.vx * dt, dy = 0;
    if (p.state === 'air' || p.state === 'dive') {
      // A fan blows a figure in the air upwards, up to the fan's power.
      var fan = STK.overlapping(world, STK.playerRect(world), 'fan');
      if (fan && p.vy > -fan.power) p.vy = Math.max(-fan.power, p.vy - 3 * t.gravity * dt);
      dy = p.vy * dt + 0.5 * t.gravity * dt * dt;
      p.vy = Math.min(MAX_SPEED, p.vy + t.gravity * dt);
    }
    var cap = MAX_SPEED * dt;
    dx = Math.max(-cap, Math.min(cap, dx)); dy = Math.max(-cap, Math.min(cap, dy));
    var parts = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / MAX_MOVE));
    for (var i = 0; i < parts; i++) {
      p.hitWall = false;
      moveX(world, p, dx / parts);
      if (p.hitWall && p.state === 'dive') { p.vx = 0; dx = 0; }
      if (p.state === 'air' || p.state === 'dive') {
        var landing = moveY(world, p, dy / parts);
        if (landing) land(world, p, landing, events);
      } else if (p.state === 'wallRide') {
        if (p.hitWall || !STK.rectsOverlap(STK.playerRect(world), world.pieces[p.rideId])) endRide(p);
      } else if (onGround(p)) {
        if (!stick(world, p, 4 + Math.abs(dx / parts) * 2)) leaveGround(world, p);
      }
      if (p.state === 'slide') scoreSlideUnder(world, p, events);
    }

    if (p.state === 'ground') { events.push({ type: 'grounded' }); p.ridden = {}; }
    else if (p.state === 'slide') p.ridden = {};
    if (STK.overlapping(world, STK.playerRect(world), 'finish')) events.push({ type: 'finish' });
    if (p.y > world.level.fallY || STK.overlapping(world, STK.playerRect(world), 'spikes') ||
        STK.overlapping(world, STK.playerRect(world), 'grass') || STK.overlapping(world, STK.playerRect(world), 'water')) events.push({ type: 'fell' });
    return events;
  };
})();
