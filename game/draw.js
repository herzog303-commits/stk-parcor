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
    var out = { u: u, hip: hip, neck: neck, head: head, headR: 8 * u, bodyAngle: s.lean, legs: [], arms: [] };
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

  function drawLegsClothes(ctx, k, item) {
    if (!item || item.shape === 'none') return;
    k.legs.forEach(function (leg) {
      if (item.shape === 'shorts') line(ctx, [k.hip, mid(k.hip, leg.knee, 0.8)], 7 * k.u, item.color);
      else line(ctx, [k.hip, leg.knee, mid(leg.knee, leg.foot, 0.85)], 6 * k.u, item.color);   // pants
    });
  }

  function drawBodyClothes(ctx, k, item) {
    if (!item || item.shape === 'none') return;
    var u = k.u, top = mid(k.hip, k.neck, 0.95), bottom = mid(k.hip, k.neck, 0.08);
    var long = item.shape === 'hoodie';
    k.arms.forEach(function (arm) {
      if (long) line(ctx, [k.shoulder, arm.elbow, mid(arm.elbow, arm.hand, 0.8)], 6 * u, item.color);
      else line(ctx, [k.shoulder, mid(k.shoulder, arm.elbow, 0.7)], 6 * u, item.color);
    });
    ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(top.x, top.y); ctx.lineTo(bottom.x, bottom.y);
    ctx.lineWidth = 11 * u; ctx.strokeStyle = item.color; ctx.stroke();
    if (item.shape === 'stripes') {
      for (var f = 0.2; f < 0.95; f += 0.3) {
        var a = mid(bottom, top, f), b = mid(bottom, top, f + 0.12);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineWidth = 11 * u; ctx.strokeStyle = '#fff'; ctx.stroke();
      }
    }
    if (long) {                                    // the hood, bunched behind the neck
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
    var roofs = level.scenery === 'rooftops';
    world.pieces.forEach(function (p) {
      if (p.type === 'blueWall')
        drawBlueWall(ctx, p, world.player.rideId === p.id || STK.rectsOverlap(playerRect, p), color);
    });
    world.pieces.forEach(function (p) {
      ctx.fillStyle = color;
      if (p.type === 'platform') {
        if (roofs && STK.drawBuilding) STK.drawBuilding(ctx, p, level);
        else ctx.fillRect(p.x, p.y, p.w, p.h);
      } else if (p.type === 'hangingWall') ctx.fillRect(p.x, p.y, p.w, p.h);
      else if (p.type === 'movingPlatform') ctx.fillRect(p.x, p.y + p.offsetY, p.w, p.h);
      else if (p.type === 'gapWall') {
        ctx.fillRect(p.x, p.y, p.w, p.gapY - p.y);
        ctx.fillRect(p.x, p.gapY + p.gapH, p.w, p.y + p.h - p.gapY - p.gapH);
      } else if (p.type === 'ramp') {
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.w, p.y + p.h);
        ctx.lineTo(p.x + p.w, p.y + p.h + 10); ctx.lineTo(p.x, p.y + 10); ctx.closePath(); ctx.fill();
      } else if (p.type === 'trampoline') drawTrampoline(ctx, p, world, color);
      else if (p.type === 'finish') drawFinish(ctx, p);
    });
  }

  function drawPrompts(ctx, level) {
    ctx.fillStyle = level.platformColor || '#fff';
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
      else if (p.type === 'blueWall' || p.type === 'finish') ctx.strokeRect(p.x, p.y, p.w, p.h);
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
    if (chain > 1) {
      ctx.fillStyle = BLUE;
      ctx.fillText('x' + Math.min(chain, run.tuning.chainCap), 28 + ctx.measureText('SCORE ' + STK.runDisplayScore(run)).width, 16);
      ctx.fillStyle = '#fff';
    }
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

    drawHud(ctx, run, save, levelIndex || 0);
    if (debug) {
      ctx.fillStyle = '#0f0'; ctx.font = '14px ' + FONT; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
      ctx.fillText('state ' + p.state + '   vx ' + Math.round(p.vx) + '   vy ' + Math.round(p.vy) +
        '   x ' + Math.round(p.x) + '   y ' + Math.round(p.y), 20, VIEW_H - 14);
    }
  };
})();
