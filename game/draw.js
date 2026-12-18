// Everything that gets drawn while playing: the level, the stick figure, its clothes and the score.
(function () {
  var VIEW_W = 960, VIEW_H = 540;
  var BLUE = '#39f';
  var FONT = 'Menlo, Consolas, monospace';

  STK.VIEW_W = VIEW_W; STK.VIEW_H = VIEW_H; STK.FONT = FONT;

  // ---------------------------------------------------------------- the stick figure

  // Limb angles are measured from "straight down"; positive swings forwards (the way the figure faces).
  function along(from, angle, length) {
    return { x: from.x + Math.sin(angle) * length, y: from.y + Math.cos(angle) * length };
  }

  // Works out where every joint is for a pose. Local space: feet at (0, 0), up is negative y, facing +x.
  function skeleton(pose, H) {
    var u = H / 60, t = pose.time || 0;
    var s = { hipH: 24 * u, lean: 0, legs: [[0.32, 0.22], [-0.32, -0.22]], arms: [[0.5, 0.3], [-0.5, -0.3]] };
    var state = pose.state, moving = Math.abs(pose.speed || 0) > 5;

    if (state === 'crash') {
      s.hipH = 4 * u; s.lean = 1.5; s.legs = [[-1.5, -1.45], [-1.35, -1.6]]; s.arms = [[1.9, 1.3], [1.2, 1.7]];
    } else if (state === 'slide') {
      s.hipH = 6 * u; s.lean = -1.05; s.legs = [[1.45, 1.5], [1.2, 0.6]]; s.arms = [[-0.4, -0.9], [0.9, 1.3]];
    } else if (state === 'dive') {
      s.hipH = 12 * u; s.lean = 1.42; s.legs = [[-1.5, -1.5], [-1.4, -1.45]]; s.arms = [[1.6, 1.6], [1.75, 1.7]];
    } else if (pose.rotation) {
      s.lean = 0.5; s.legs = [[1.7, 0.1], [1.5, -0.1]]; s.arms = [[1.1, 2.0], [0.9, 1.8]];
    } else if (state === 'air') {
      s.lean = 0.1; s.legs = [[0.7, -0.3], [-0.15, -0.9]]; s.arms = [[2.3, 2.7], [-2.0, -2.5]];
    } else if (state === 'wallRide' || moving) {
      var ph = t * (state === 'wallRide' ? 22 : 15), a = Math.sin(ph), b = Math.sin(ph + Math.PI);
      s.lean = state === 'wallRide' ? 0.4 : 0.18;
      s.legs = [[0.9 * a, 0.9 * a - 0.5 - 0.5 * Math.cos(ph)], [0.9 * b, 0.9 * b - 0.5 + 0.5 * Math.cos(ph)]];
      s.arms = [[-0.9 * a, -0.9 * a + 0.9], [-0.9 * b, -0.9 * b + 0.9]];
    }

    var hip = { x: 0, y: -s.hipH };
    var up = Math.PI - s.lean;                       // the direction the body points
    var neck = along(hip, up, 20 * u);
    var head = along(neck, up, 8 * u);
    var out = { u: u, time: t, hip: hip, neck: neck, head: head, headR: 8 * u, bodyAngle: s.lean, legs: [], arms: [] };
    s.legs.forEach(function (l) {
      var knee = along(hip, l[0], 12 * u);
      out.legs.push({ knee: knee, foot: along(knee, l[1], 12 * u) });
    });
    var shoulder = along(hip, up, 18 * u);
    out.shoulder = shoulder;
    s.arms.forEach(function (ar) {
      var elbow = along(shoulder, ar[0], 10 * u);
      out.arms.push({ elbow: elbow, hand: along(elbow, ar[1], 10 * u) });
    });
    return out;
  }

  function line(ctx, pts, width, color) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.lineWidth = width; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.stroke();
  }
  function mid(a, b, f) { return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }; }

  // Little tufts along both sides of a limb, so it looks fluffy.
  function fuzz(ctx, pts, width, color) {
    ctx.fillStyle = color;
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      var nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len, n = Math.max(2, Math.round(len / (width * 0.55)));
      for (var j = 0; j <= n; j++) {
        var p = mid(a, b, j / n), side = j % 2 ? 1 : -1;
        ctx.beginPath(); ctx.arc(p.x + nx * side * width * 0.42, p.y + ny * side * width * 0.42, width * 0.24, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(p.x - nx * side * width * 0.38, p.y - ny * side * width * 0.38, width * 0.18, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  // Short stripes across a limb, for plaid.
  function crossStripes(ctx, pts, width, color, thick) {
    ctx.lineCap = 'butt'; ctx.strokeStyle = color; ctx.lineWidth = thick;
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      var nx = -(b.y - a.y) / len * width / 2, ny = (b.x - a.x) / len * width / 2;
      for (var f = 0.25; f < 1; f += 0.4) {
        var p = mid(a, b, f);
        ctx.beginPath(); ctx.moveTo(p.x - nx, p.y - ny); ctx.lineTo(p.x + nx, p.y + ny); ctx.stroke();
      }
    }
    ctx.lineCap = 'round';
  }

  function drawLegsClothes(ctx, k, item) {
    if (!item || item.shape === 'none') return;
    k.legs.forEach(function (leg) {
      if (item.shape === 'plaid') {                 // fuzzy plaid pants
        var path = [k.hip, leg.knee, mid(leg.knee, leg.foot, 0.85)], w = 7 * k.u;
        fuzz(ctx, path, w, item.color);
        line(ctx, path, w, item.color);
        crossStripes(ctx, path, w, item.stripe || '#222', 2 * k.u);
        line(ctx, path, 0.9 * k.u, item.stripe2 || '#fd5');                // the thin stripe running down
        return;
      }
      if (item.shape === 'shorts') line(ctx, [k.hip, mid(k.hip, leg.knee, 0.8)], 7 * k.u, item.color);
      else if (item.shape === 'boots') line(ctx, [mid(leg.knee, leg.foot, 0.35), leg.foot], 8 * k.u, item.color);
      else if (item.shape === 'trackpants') {
        line(ctx, [k.hip, leg.knee, mid(leg.knee, leg.foot, 0.85)], 6 * k.u, item.color);
        line(ctx, [k.hip, leg.knee, mid(leg.knee, leg.foot, 0.85)], 1.5 * k.u, '#fff');   // the stripe down the side
      }
      else line(ctx, [k.hip, leg.knee, mid(leg.knee, leg.foot, 0.85)], 6 * k.u, item.color);   // pants
    });
  }

  // One sleeve of the fuzzy jacket, with its fluffy cuff.
  function fuzzySleeve(ctx, k, arm, item) {
    var sleeve = [k.shoulder, arm.elbow, mid(arm.elbow, arm.hand, 0.8)];
    fuzz(ctx, sleeve, 7 * k.u, item.color); line(ctx, sleeve, 6.5 * k.u, item.color);
    ctx.fillStyle = item.trim || '#f3ead8'; ctx.beginPath(); ctx.arc(sleeve[2].x, sleeve[2].y, 3.8 * k.u, 0, Math.PI * 2); ctx.fill();
  }

  function drawBodyClothes(ctx, k, item) {
    if (!item || item.shape === 'none') return;
    var u = k.u, top = mid(k.hip, k.neck, 0.95), bottom = mid(k.hip, k.neck, 0.08);
    var long = item.shape === 'hoodie' || item.shape === 'jacket' || item.shape === 'fuzzyjacket';
    var fuzzy = item.shape === 'fuzzyjacket', trim = item.trim || '#f3ead8';
    if (item.shape === 'cape') {                   // hangs behind the back and flaps as you move
      var flap = Math.sin((k.time || 0) * 9) * 0.12;
      var tipA = along(k.shoulder, -k.bodyAngle - 0.75 + flap, 24 * u);
      var tipB = along(k.shoulder, -k.bodyAngle - 0.3 + flap, 26 * u);
      ctx.beginPath(); ctx.moveTo(k.neck.x, k.neck.y); ctx.lineTo(tipA.x, tipA.y); ctx.lineTo(tipB.x, tipB.y); ctx.closePath();
      ctx.fillStyle = item.color; ctx.fill();
      line(ctx, [mid(k.hip, k.neck, 0.8), k.neck], 5 * u, item.color);      // the knot at the neck
      if (!item.shirt) return;
      item = { shape: 'tee', color: item.shirt };                           // a tee worn under the cape
    }
    k.arms.forEach(function (arm) {
      if (item.shape === 'vest') return;           // no sleeves
      if (fuzzy) fuzzySleeve(ctx, k, arm, item);
      else if (long) line(ctx, [k.shoulder, arm.elbow, mid(arm.elbow, arm.hand, 0.8)], 6 * u, item.color);
      else line(ctx, [k.shoulder, mid(k.shoulder, arm.elbow, 0.7)], 6 * u, item.color);
    });
    if (fuzzy) fuzz(ctx, [top, bottom], 11 * u, item.color);
    ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(top.x, top.y); ctx.lineTo(bottom.x, bottom.y);
    ctx.lineWidth = 11 * u; ctx.strokeStyle = item.color; ctx.stroke();
    if (fuzzy) {                                   // a fluffy collar and hem
      ctx.fillStyle = trim;
      [-1, 0, 1].forEach(function (s) {
        var nx = -(top.y - bottom.y), ny = top.x - bottom.x, len = Math.hypot(nx, ny) || 1;
        ctx.beginPath(); ctx.arc(top.x + nx / len * s * 4.5 * u, top.y + ny / len * s * 4.5 * u, 3 * u, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(bottom.x + nx / len * s * 4.5 * u, bottom.y + ny / len * s * 4.5 * u, 2.6 * u, 0, Math.PI * 2); ctx.fill();
      });
    }
    if (item.shape === 'stripes') {
      for (var f = 0.2; f < 0.95; f += 0.3) {
        var a = mid(bottom, top, f), b = mid(bottom, top, f + 0.12);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineWidth = 11 * u; ctx.strokeStyle = '#fff'; ctx.stroke();
      }
    }
    if (item.shape === 'jacket' || item.shape === 'vest') {       // open down the front
      ctx.beginPath(); ctx.moveTo(top.x, top.y); ctx.lineTo(bottom.x, bottom.y); ctx.lineWidth = 2.5 * u; ctx.strokeStyle = '#111'; ctx.stroke();
    }
    if (item.shape === 'jersey') {                 // a white band across the chest
      var c1 = mid(bottom, top, 0.5), c2 = mid(bottom, top, 0.68);
      ctx.beginPath(); ctx.moveTo(c1.x, c1.y); ctx.lineTo(c2.x, c2.y); ctx.lineWidth = 11 * u; ctx.strokeStyle = '#fff'; ctx.stroke();
    }
    if (item.shape === 'hoodie') {                 // the hood, bunched behind the neck
      ctx.beginPath(); ctx.arc(k.neck.x - Math.cos(k.bodyAngle) * 4 * u, k.neck.y - Math.sin(k.bodyAngle) * 4 * u, 5 * u, 0, Math.PI * 2);
      ctx.fillStyle = item.color; ctx.fill();
    }
  }

  function drawHeadClothes(ctx, k, item) {
    if (!item || item.shape === 'none') return;
    var r = k.headR;
    ctx.save();
    ctx.translate(k.head.x, k.head.y); ctx.rotate(k.bodyAngle);
    ctx.fillStyle = item.color; ctx.strokeStyle = item.color;
    if (item.shape === 'cap') {
      ctx.beginPath(); ctx.arc(0, -r * 0.15, r * 1.08, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(0, -r * 0.4, r * 1.9, r * 0.3);                  // the brim, pointing forwards
    } else if (item.shape === 'beanie') {
      ctx.beginPath(); ctx.arc(0, -r * 0.1, r * 1.1, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(-r * 1.15, -r * 0.3, r * 2.3, r * 0.35);
      ctx.beginPath(); ctx.arc(0, -r * 1.3, r * 0.3, 0, Math.PI * 2); ctx.fill();
    } else if (item.shape === 'crown') {
      ctx.beginPath();
      ctx.moveTo(-r, -r * 0.55); ctx.lineTo(-r, -r * 1.7); ctx.lineTo(-r * 0.5, -r * 1.15); ctx.lineTo(0, -r * 1.8);
      ctx.lineTo(r * 0.5, -r * 1.15); ctx.lineTo(r, -r * 1.7); ctx.lineTo(r, -r * 0.55); ctx.closePath(); ctx.fill();
    } else if (item.shape === 'headband') {
      ctx.fillRect(-r * 1.05, -r * 0.55, r * 2.1, r * 0.38);
      ctx.beginPath(); ctx.moveTo(-r, -r * 0.4); ctx.lineTo(-r * 1.9, -r * 0.1); ctx.lineTo(-r * 1.8, -r * 0.75); ctx.closePath(); ctx.fill();   // the tails
    } else if (item.shape === 'tophat') {
      ctx.fillRect(-r * 1.35, -r * 0.95, r * 2.7, r * 0.3);
      ctx.fillRect(-r * 0.8, -r * 2.3, r * 1.6, r * 1.4);
    } else if (item.shape === 'party') {
      ctx.beginPath(); ctx.moveTo(-r * 0.8, -r * 0.6); ctx.lineTo(0, -r * 2.5); ctx.lineTo(r * 0.8, -r * 0.6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -r * 2.5, r * 0.28, 0, Math.PI * 2); ctx.fill();
    } else if (item.shape === 'helmet') {
      ctx.beginPath(); ctx.arc(0, 0, r * 1.2, Math.PI * 0.95, Math.PI * 0.12); ctx.lineTo(0, -r * 0.1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#111'; ctx.fillRect(r * 0.15, -r * 0.45, r * 0.95, r * 0.4);                 // the visor
    } else if (item.shape === 'furhat') {                           // a fluffy hat with ear flaps
      var bumps = 9, i;
      ctx.beginPath(); ctx.arc(0, -r * 0.25, r * 1.15, Math.PI, 0); ctx.closePath(); ctx.fill();
      for (i = 0; i <= bumps; i++) {                                // fluffy edge over the top
        var ang = Math.PI + Math.PI * i / bumps;
        ctx.beginPath(); ctx.arc(Math.cos(ang) * r * 1.15, -r * 0.25 + Math.sin(ang) * r * 1.15, r * 0.3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillRect(-r * 1.45, -r * 0.35, r * 0.6, r * 1.3);         // ear flap at the back
      ctx.beginPath(); ctx.arc(-r * 1.15, r * 0.95, r * 0.36, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = item.trim || '#f3ead8';                       // the fluffy band at the front
      for (i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-r * 1.1 + i * r * 0.46, -r * 0.42, r * 0.33, 0, Math.PI * 2); ctx.fill(); }
    } else if (item.shape === 'halo') {
      ctx.beginPath(); ctx.ellipse(0, -r * 1.6, r * 1.0, r * 0.3, 0, 0, Math.PI * 2); ctx.lineWidth = r * 0.22; ctx.stroke();
    } else {                                                        // a shape nobody has drawn yet
      ctx.fillRect(-r, -r * 1.3, r * 2, r * 0.5);
    }
    ctx.restore();
  }

  // pose = { x, y, state, facing, rotation, time, speed, scale, color }.  x, y is the middle of the feet.
  STK.drawFigure = function (ctx, pose, outfit, tuning) {
    var H = tuning.standHeight * (pose.scale || 1);
    var k = skeleton(pose, H), color = pose.color || '#fff';
    var clothes = tuning.clothes, o = outfit || {};
    ctx.save();
    ctx.translate(pose.x, pose.y);
    ctx.scale(pose.facing < 0 ? -1 : 1, 1);
    if (pose.rotation) { ctx.translate(0, -H / 2); ctx.rotate(pose.rotation); ctx.translate(0, H * 0.3); }
    var w = 3 * k.u;
    // far arm and leg first, so the near ones sit on top
    line(ctx, [k.shoulder, k.arms[1].elbow, k.arms[1].hand], w, color);
    line(ctx, [k.hip, k.legs[1].knee, k.legs[1].foot], w, color);
    line(ctx, [k.hip, k.neck], w, color);
    line(ctx, [k.hip, k.legs[0].knee, k.legs[0].foot], w, color);
    drawLegsClothes(ctx, k, clothes.legs[o.legs || 0]);
    drawBodyClothes(ctx, k, clothes.body[o.body || 0]);
    line(ctx, [k.shoulder, k.arms[0].elbow, k.arms[0].hand], w, color);
    var jacket = clothes.body[o.body || 0];
    if (jacket && jacket.shape === 'fuzzyjacket') fuzzySleeve(ctx, k, k.arms[0], jacket);   // the near sleeve goes over the arm
    ctx.beginPath(); ctx.arc(k.head.x, k.head.y, k.headR, 0, Math.PI * 2);
    ctx.fillStyle = pose.headFill || '#000'; ctx.fill();
    ctx.lineWidth = w; ctx.strokeStyle = color; ctx.stroke();
    drawHeadClothes(ctx, k, clothes.head[o.head || 0]);
    ctx.restore();
  };

  // ---------------------------------------------------------------- the level

  function drawFinish(ctx, p) {
    var size = 10;
    for (var gx = 0; gx * size < p.w; gx++) for (var gy = 0; gy * size < p.h; gy++) {
      ctx.fillStyle = (gx + gy) % 2 ? '#111' : '#fff';
      ctx.fillRect(p.x + gx * size, p.y + gy * size, Math.min(size, p.w - gx * size), Math.min(size, p.h - gy * size));
    }
    ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.strokeRect(p.x, p.y, p.w, p.h);
  }

  function drawBlueWall(ctx, p, lit, color) {
    ctx.save();
    ctx.shadowColor = BLUE; ctx.shadowBlur = lit ? 45 : 22;
    ctx.fillStyle = lit ? 'rgba(60,160,255,0.55)' : 'rgba(40,130,255,0.28)';
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.lineWidth = 3; ctx.strokeStyle = lit ? '#bdf' : '#6bf';
    ctx.strokeRect(p.x, p.y, p.w, p.h);
    ctx.restore();
    if (p.look === 'billboard') {
      ctx.fillStyle = color;                         // the posts holding it up
      ctx.fillRect(p.x + p.w * 0.2 - 4, p.y + p.h, 8, 2000);
      ctx.fillRect(p.x + p.w * 0.8 - 4, p.y + p.h, 8, 2000);
      ctx.lineWidth = 5; ctx.strokeStyle = color; ctx.strokeRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = 'bold ' + Math.min(44, p.h * 0.35) + 'px ' + FONT;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('STK PARCOR', p.x + p.w / 2, p.y + p.h / 2, p.w - 30);
    }
  }

  function drawTrampoline(ctx, p, world, color) {
    var drop = 0, spin = 0;
    if (p.fallen) {
      var since = world.time - (p.fallenAt === null ? world.time : p.fallenAt);
      drop = 1400 * since * since; spin = since * 2.5;
      if (drop > 1500) return;
    }
    ctx.save();
    ctx.translate(p.x + p.w / 2, p.y + drop); ctx.rotate(spin);
    var half = p.w / 2, tilt = Math.min(10, p.w * 0.1);         // left edge high, right edge low: it throws forwards
    line(ctx, [{ x: -half * 0.7, y: -tilt * 0.6 }, { x: -half, y: 30 }], 3, color);
    line(ctx, [{ x: half * 0.7, y: tilt * 0.6 }, { x: half, y: 30 }], 3, color);
    line(ctx, [{ x: -half, y: -tilt }, { x: half, y: tilt }], 6, color);
    ctx.restore();
  }

  // Red teeth. Touch them and you are back at the start.
  function drawSpikes(ctx, p) {
    var n = Math.max(1, Math.round(p.w / 14)), each = p.w / n;
    ctx.fillStyle = '#ff3b3b';
    ctx.beginPath();
    for (var i = 0; i < n; i++) {
      ctx.moveTo(p.x + i * each, p.y + p.h); ctx.lineTo(p.x + (i + 0.5) * each, p.y); ctx.lineTo(p.x + (i + 1) * each, p.y + p.h);
    }
    ctx.closePath(); ctx.fill();
  }

  // A cracked slab. It shakes once stood on, then drops away.
  function drawCrumble(ctx, p, world, color) {
    var drop = 0, shake = 0;
    if (p.fallen) {
      var since = world.time - p.fallenAt;
      drop = 1400 * since * since;
      if (drop > 1500) return;
    } else if (p.steppedAt !== null) shake = Math.sin(world.time * 90) * 2;
    ctx.save();
    ctx.translate(shake, drop);
    if (world.level.scenery === 'farm' && STK.drawHayBale) { STK.drawHayBale(ctx, p); ctx.restore(); return; }
    ctx.fillStyle = color; ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (var x = p.x + 18; x < p.x + p.w - 6; x += 28) {
      ctx.moveTo(x, p.y); ctx.lineTo(x - 6, p.y + p.h * 0.5); ctx.lineTo(x + 4, p.y + p.h);
    }
    ctx.stroke();
    ctx.restore();
  }

  // A box on the roof with wind lines rising above it.
  function drawFan(ctx, p, world, color) {
    ctx.fillStyle = color; ctx.fillRect(p.x, p.y + p.h - 12, p.w, 12);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    for (var s = 0; s < 4; s++) ctx.fillRect(p.x + 8 + s * (p.w - 16) / 4, p.y + p.h - 9, (p.w - 16) / 4 - 5, 6);
    ctx.strokeStyle = 'rgba(190,225,255,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (var i = 0; i < 6; i++) {
      var x = p.x + (i + 0.5) * p.w / 6;
      var rise = ((world.time * p.power * 0.5 + i * 97) % p.h + p.h) % p.h, y = p.y + p.h - 12 - rise;
      if (y - 26 < p.y) continue;
      ctx.moveTo(x, y); ctx.lineTo(x, y - 26);
    }
    ctx.stroke();
  }

  // ---------------------------------------------------------------- rooftops scenery

  // The same "random" number every time for the same place, so windows do not flicker.
  function chance(a, b) {
    var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }

  // A platform drawn as the top of a building, with its wall running down off the screen.
  STK.drawBuilding = function (ctx, p, level) {
    var color = level.platformColor || '#56618f', deep = 1600;
    ctx.fillStyle = color; ctx.fillRect(p.x, p.y, p.w, deep);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(p.x, p.y + 12, p.w, deep);      // the wall is darker than the roof edge
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(p.x - 4, p.y, p.w + 8, 4); // the lip of the roof
    var cols = Math.floor((p.w - 20) / 34), gap = (p.w - cols * 34) / 2;
    for (var c = 0; c < cols; c++) for (var r = 0; r < 26; r++) {
      var lit = chance(p.x + c, p.y + r) > 0.62;
      ctx.fillStyle = lit ? 'rgba(255,214,110,0.85)' : 'rgba(0,0,0,0.3)';
      ctx.fillRect(p.x + gap + c * 34 + 8, p.y + 34 + r * 44, 18, 26);
    }
  };

  // Far away buildings and stars. They slide past more slowly than the level.
  STK.drawSkyline = function (ctx, cam, level) {
    var i, x;
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (i = 0; i < 70; i++) {
      x = (chance(i, 1) * 1400 - cam.x * 0.05) % 1400; if (x < 0) x += 1400;
      ctx.fillRect(x, chance(i, 2) * 330, 2, 2);
    }
    [{ slow: 0.15, shade: 'rgba(255,255,255,0.05)', tall: 330, step: 150 },
     { slow: 0.35, shade: 'rgba(255,255,255,0.08)', tall: 230, step: 110 }].forEach(function (layer, n) {
      var first = Math.floor(cam.x * layer.slow / layer.step) - 1;
      ctx.fillStyle = layer.shade;
      for (i = first; i < first + VIEW_W / layer.step + 3; i++) {
        var h = 90 + chance(i, 7 + n) * layer.tall, w = layer.step * (0.55 + chance(i, 11 + n) * 0.4);
        ctx.fillRect(i * layer.step - cam.x * layer.slow, VIEW_H - h - cam.y * 0.04 * (n + 1), w, VIEW_H * 2);
      }
    });
  };

  function drawPieces(ctx, run, playerRect) {
    var world = run.world, level = world.level, color = level.platformColor || '#fff';
    var roofs = level.scenery === 'rooftops', farm = level.scenery === 'farm' && !!STK.drawFarmBuilding;
    var snow = level.scenery === 'snow' && !!STK.drawSnowBuilding;
    // Where the grass is under the middle of a roof, so a farm building can stand on it.
    // Give it a stretch of roof (from x, w wide, top at topY) and it says how far down the ground is,
    // taking the lowest ground under that stretch so the building always reaches it.
    function groundUnder(x, w, topY) {
      var deepest = null;
      [x + 1, x + w / 2, x + w - 1].forEach(function (at) {
        var y = topY + 1600;
        world.pieces.forEach(function (g) { if ((g.type === 'grass' || g.type === 'water') && g.x <= at && g.x + g.w >= at && g.y > topY) y = Math.min(y, g.y); });
        if (deepest === null || y > deepest) deepest = y;
      });
      return deepest;
    }
    world.pieces.forEach(function (p) { if (p.type === 'grass') (STK.drawGrass || function (c, g) { c.fillStyle = '#24702f'; c.fillRect(g.x, g.y, g.w, g.h); })(ctx, p); });
    world.pieces.forEach(function (p) {
      if (p.type === 'blueWall')
        drawBlueWall(ctx, p, world.player.rideId === p.id || STK.rectsOverlap(playerRect, p), color);
    });
    world.pieces.forEach(function (p) {
      ctx.fillStyle = color;
      if (p.type === 'platform') {
        if (roofs && STK.drawBuilding) STK.drawBuilding(ctx, p, level);
        else if (farm) STK.drawFarmBuilding(ctx, p, groundUnder);
        else if (snow) STK.drawSnowBuilding(ctx, p, groundUnder);
        else ctx.fillRect(p.x, p.y, p.w, p.h);
      } else if (p.type === 'hangingWall') ctx.fillRect(p.x, p.y, p.w, p.h);
      else if (p.type === 'movingPlatform') ctx.fillRect(p.x, p.y + p.offsetY, p.w, p.h);
      else if (p.type === 'gapWall') {
        ctx.fillRect(p.x, p.y, p.w, p.gapY - p.y);
        ctx.fillRect(p.x, p.gapY + p.gapH, p.w, p.y + p.h - p.gapY - p.gapH);
      } else if (p.type === 'ramp') {
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.w, p.y + p.h);
        ctx.lineTo(p.x + p.w, p.y + p.h + 10); ctx.lineTo(p.x, p.y + 10); ctx.closePath(); ctx.fill();
      } else if (p.type === 'trampoline') {
        if (farm) STK.drawCow(ctx, p, world);
        else if (snow && STK.drawHotTub) STK.drawHotTub(ctx, p, world);
        else drawTrampoline(ctx, p, world, color);
      }
      else if (p.type === 'finish') drawFinish(ctx, p);
      else if (p.type === 'spikes') drawSpikes(ctx, p);
      else if (p.type === 'crumblePlatform') drawCrumble(ctx, p, world, color);
      else if (p.type === 'fan') drawFan(ctx, p, world, color);
    });
    // Water is drawn last so the cabins and cliffs stand in it.
    world.pieces.forEach(function (p) {
      if (p.type !== 'water') return;
      if (STK.drawWater) STK.drawWater(ctx, p, world.time); else { ctx.fillStyle = '#0e3a66'; ctx.fillRect(p.x, p.y, p.w, p.h); }
    });
  }

  function drawPrompts(ctx, level) {
    ctx.fillStyle = level.scenery === 'farm' ? '#f3e9c6' : level.scenery === 'snow' ? '#fff' : level.platformColor || '#fff';
    ctx.font = '18px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    (level.prompts || []).forEach(function (pr) {
      var y = typeof pr.y === 'number' ? pr.y : level.start.y - 130;
      String(pr.text).split('\n').forEach(function (row, i) { ctx.fillText(row, pr.x, y + i * 24); });
    });
  }

  function drawDebug(ctx, run) {
    var world = run.world;
    ctx.lineWidth = 1; ctx.strokeStyle = '#0f0';
    STK.solidRects(world).forEach(function (r) { ctx.strokeRect(r.x, r.y, r.w, r.h); });
    ctx.strokeStyle = '#ff0';
    world.pieces.forEach(function (p) {
      if (p.type === 'ramp') { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.w, p.y + p.h); ctx.stroke(); }
      else if (p.type === 'trampoline' && !p.fallen) { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.w, p.y); ctx.stroke(); }
      else if (p.type === 'blueWall' || p.type === 'finish' || p.type === 'spikes' || p.type === 'fan' || p.type === 'grass' || p.type === 'water') ctx.strokeRect(p.x, p.y, p.w, p.h);
    });
    var r = STK.playerRect(world);
    ctx.strokeStyle = '#f0f'; ctx.strokeRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = '#f00'; ctx.beginPath(); ctx.moveTo(0, world.level.fallY); ctx.lineTo(100000, world.level.fallY); ctx.stroke();
  }

  // The camera keeps the figure 35% from the left and in the middle third, top to bottom.
  function camera(run) {
    var p = run.world.player, cam = run.camera;
    if (!cam || cam.attempt !== run.attempts) cam = run.camera = { attempt: run.attempts, y: p.y - VIEW_H * 0.62 };
    cam.x = Math.max(0, p.x - VIEW_W * 0.35);
    var top = p.y - VIEW_H * 2 / 3, bottom = p.y - VIEW_H / 3, target = cam.y;
    if (cam.y < top) target = top;
    if (cam.y > bottom) target = bottom;
    cam.y += (target - cam.y) * 0.12;
    return cam;
  }

  function drawHud(ctx, run, save, levelIndex) {
    var chain = run.score.chain.length;
    ctx.textBaseline = 'top'; ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px ' + FONT; ctx.textAlign = 'left';
    ctx.fillText('SCORE ' + STK.runDisplayScore(run), 20, 16);
    ctx.font = '18px ' + FONT; ctx.fillText('TIME ' + STK.formatTime(run.time), 20, 46); ctx.font = 'bold 22px ' + FONT;
    if (chain > 1) {
      ctx.fillStyle = BLUE;
      ctx.fillText('x' + Math.min(chain, run.tuning.chainCap), 28 + ctx.measureText('SCORE ' + STK.runDisplayScore(run)).width, 16);
      ctx.fillStyle = '#fff';
    }
    // The sprint bar: blue while there is some left, red when it ran out and Shift is still held.
    var pl = run.world.player, full = run.tuning.sprintSeconds || 1, left = Math.max(0, Math.min(1, (pl.sprint || 0) / full));
    ctx.font = '14px ' + FONT; ctx.fillStyle = '#fff'; ctx.fillText('SPRINT', 20, 76);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(84, 76, 140, 12);
    ctx.fillStyle = pl.sprintSpent ? '#f44' : pl.sprinting ? '#9cf' : BLUE; ctx.fillRect(84, 76, 140 * left, 12);
    ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.strokeRect(84, 76, 140, 12);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center'; ctx.font = '18px ' + FONT;
    ctx.fillText(run.level.name, VIEW_W / 2, 18);
    ctx.textAlign = 'right';
    ctx.fillText('BEST ' + ((save && save.best[levelIndex]) || 0), VIEW_W - 20, 18);
  }

  STK.drawRun = function (ctx, run, save, tuning, debug, levelIndex) {
    var world = run.world, level = world.level, p = world.player, cam = camera(run);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = level.background || '#000';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    if (level.scenery === 'rooftops' && STK.drawSkyline) STK.drawSkyline(ctx, cam, level);
    if (level.scenery === 'farm' && STK.drawFarmSky) STK.drawFarmSky(ctx, cam, level);
    if (level.scenery === 'snow' && STK.drawSnowSky) STK.drawSnowSky(ctx, cam, level, world.time);

    ctx.save();
    ctx.translate(-Math.round(cam.x), -Math.round(cam.y));
    drawPieces(ctx, run, STK.playerRect(world));
    drawPrompts(ctx, level);
    STK.drawFigure(ctx, {
      x: p.x, y: p.y, state: p.state, facing: p.facing, rotation: p.rotation,
      time: world.time, speed: p.vx, headFill: level.background || '#000'
    }, save ? save.outfit : null, tuning);
    if (debug) drawDebug(ctx, run);
    ctx.restore();
    if (level.scenery === 'snow' && STK.drawSnowfall) STK.drawSnowfall(ctx, cam, world.time);

    drawHud(ctx, run, save, levelIndex || 0);
    if (debug) {
      ctx.fillStyle = '#0f0'; ctx.font = '14px ' + FONT; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
      ctx.fillText('state ' + p.state + '   vx ' + Math.round(p.vx) + '   vy ' + Math.round(p.vy) +
        '   x ' + Math.round(p.x) + '   y ' + Math.round(p.y), 20, VIEW_H - 14);
    }
  };
})();
