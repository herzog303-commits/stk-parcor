// The level as it is right now: its pieces, what is solid, and where the ground is.
(function () {
  STK.createWorld = function (level, tuning) {
    var world = { level: level, tuning: tuning, time: 0, pieces: [], player: null };
    level.pieces.forEach(function (piece, i) {
      var state = Object.assign({}, piece, { id: i });
      if (piece.type === 'trampoline') { state.fallen = false; state.fallenAt = null; }
      if (piece.type === 'movingPlatform') { state.offsetY = 0; state.moved = 0; }
      if (piece.type === 'crumblePlatform') { state.steppedAt = null; state.fallen = false; state.fallenAt = null; }
      world.pieces.push(state);
    });
    if (STK.createPlayer) world.player = STK.createPlayer(level, tuning);
    return world;
  };

  // Moving platforms travel down by moveY and back, once every `seconds`.
  STK.movePieces = function (world, dt) {
    world.time += dt;
    world.pieces.forEach(function (p) {
      // A crumbling platform drops a moment after it is first stood on.
      if (p.type === 'crumblePlatform' && !p.fallen && p.steppedAt !== null && world.time - p.steppedAt >= p.seconds) {
        p.fallen = true; p.fallenAt = world.time;
      }
      if (p.type !== 'movingPlatform') return;
      var phase = (world.time % p.seconds) / p.seconds;
      var offset = p.moveY * (phase < 0.5 ? phase * 2 : 2 - phase * 2);
      p.moved = offset - p.offsetY;   // how far it moved this step, so a rider can be carried
      p.offsetY = offset;
    });
  };

  STK.solidRects = function (world) {
    var out = [];
    world.pieces.forEach(function (p) {
      if (p.type === 'platform' || p.type === 'hangingWall' || (p.type === 'crumblePlatform' && !p.fallen)) out.push({ x: p.x, y: p.y, w: p.w, h: p.h, id: p.id });
      else if (p.type === 'movingPlatform') out.push({ x: p.x, y: p.y + p.offsetY, w: p.w, h: p.h, id: p.id });
      else if (p.type === 'gapWall') {
        if (p.gapY > p.y) out.push({ x: p.x, y: p.y, w: p.w, h: p.gapY - p.y, id: p.id });
        var below = p.gapY + p.gapH;
        if (below < p.y + p.h) out.push({ x: p.x, y: below, w: p.w, h: p.y + p.h - below, id: p.id });
      }
    });
    return out;
  };

  // The height of a ramp's surface under x.
  STK.rampYAt = function (ramp, x) { return ramp.y + ((x - ramp.x) / ramp.w) * ramp.h; };

  // The highest surface at or below fromY under the point x, or null over a hole.
  STK.groundYAt = function (world, x, fromY) {
    var best = null;
    function offer(y, id, kind) {
      if (y >= fromY && (best === null || y < best.y)) best = { y: y, id: id, kind: kind };
    }
    STK.solidRects(world).forEach(function (r) {
      if (x >= r.x && x <= r.x + r.w) offer(r.y, r.id, world.pieces[r.id].type);
    });
    world.pieces.forEach(function (p) {
      if (x < p.x || x > p.x + p.w) return;
      if (p.type === 'ramp') offer(STK.rampYAt(p, x), p.id, 'ramp');
      else if (p.type === 'trampoline' && !p.fallen) offer(p.y, p.id, 'trampoline');
    });
    return best;
  };

  STK.rectsOverlap = function (a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  };

  // The first piece of that kind whose rectangle overlaps rect, or null.
  STK.overlapping = function (world, rect, type) {
    for (var i = 0; i < world.pieces.length; i++) {
      var p = world.pieces[i];
      if (p.type === type && STK.rectsOverlap(rect, { x: p.x, y: p.y, w: p.w, h: p.h })) return p;
    }
    return null;
  };
})();
