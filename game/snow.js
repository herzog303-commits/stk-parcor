// How a SNOW level looks: the night sky and northern lights, mountains, icy water, cabins and cliffs.
// A level is a snow level when it says  scenery: 'snow'.  Nothing in here changes the rules.
(function () {
  var W = 960, H = 540;

  // The same "random" number every time for the same place, so nothing flickers.
  function chance(a, b) {
    var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function box(ctx, color, x, y, w, h) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }

  // Stars, the moon, the northern lights and two rows of snowy mountains.
  STK.drawSnowSky = function (ctx, cam, level, time) {
    var i, x;
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (i = 0; i < 60; i++) {
      x = (chance(i, 1) * 1400 - cam.x * 0.03) % 1400; if (x < 0) x += 1400;
      ctx.fillRect(x, chance(i, 2) * 260, 2, 2);
    }
    // Northern lights: wavy ribbons that drift slowly.
    [{ y: 90, color: 'rgba(90,255,170,0.20)', tall: 70 }, { y: 140, color: 'rgba(150,120,255,0.16)', tall: 60 },
     { y: 60, color: 'rgba(80,220,255,0.12)', tall: 50 }].forEach(function (band, n) {
      ctx.fillStyle = band.color; ctx.beginPath();
      for (x = 0; x <= W; x += 20) ctx.lineTo(x, band.y + Math.sin((x + cam.x * 0.02) * 0.008 + time * 0.3 + n * 2) * 28);
      for (x = W; x >= 0; x -= 20) ctx.lineTo(x, band.y + band.tall + Math.sin((x + cam.x * 0.02) * 0.011 + time * 0.2 + n) * 22);
      ctx.closePath(); ctx.fill();
    });
    ctx.fillStyle = 'rgba(235,245,255,0.95)'; ctx.beginPath(); ctx.arc(330 - cam.x * 0.01, 120, 30, 0, Math.PI * 2); ctx.fill();

    [{ slow: 0.1, base: 470, tall: 230, step: 260, rock: '#22335a', snow: 'rgba(225,238,255,0.55)' },
     { slow: 0.25, base: 520, tall: 200, step: 200, rock: '#2f4572', snow: 'rgba(240,248,255,0.85)' }].forEach(function (row, n) {
      var off = cam.x * row.slow, lift = cam.y * 0.04 * (n + 1), first = Math.floor(off / row.step) - 2;
      for (i = first; i < first + W / row.step + 4; i++) {
        var peakX = i * row.step + chance(i, 5 + n) * 80 - off, tall = row.tall * (0.55 + chance(i, 8 + n) * 0.45);
        var half = tall * 0.95, baseY = row.base - lift, topY = baseY - tall;
        ctx.fillStyle = row.rock; ctx.beginPath(); ctx.moveTo(peakX - half, baseY + 200); ctx.lineTo(peakX - half, baseY); ctx.lineTo(peakX, topY);
        ctx.lineTo(peakX + half, baseY); ctx.lineTo(peakX + half, baseY + 200); ctx.closePath(); ctx.fill();
        var cap = tall * 0.32, cw = half * 0.32;                                   // the snowy top, with a zigzag edge
        ctx.fillStyle = row.snow; ctx.beginPath(); ctx.moveTo(peakX, topY); ctx.lineTo(peakX + cw, topY + cap);
        ctx.lineTo(peakX + cw * 0.45, topY + cap * 0.8); ctx.lineTo(peakX, topY + cap * 1.1); ctx.lineTo(peakX - cw * 0.5, topY + cap * 0.8);
        ctx.lineTo(peakX - cw, topY + cap); ctx.closePath(); ctx.fill();
      }
    });
  };

  // Snowflakes drifting down in front of everything.
  STK.drawSnowfall = function (ctx, cam, time) {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (var i = 0; i < 70; i++) {
      var speed = 40 + chance(i, 3) * 60, size = 2 + Math.floor(chance(i, 4) * 2);
      var x = (chance(i, 1) * W + Math.sin(time * 0.8 + i) * 14 - cam.x * 0.5) % W, y = (chance(i, 2) * H + time * speed - cam.y * 0.5) % H;
      if (x < 0) x += W; if (y < 0) y += H;
      ctx.fillRect(x, y, size, size);
    }
  };

  // Freezing water with lumps of ice floating in it. Touch it and you are back at the start.
  STK.drawWater = function (ctx, p, time) {
    var x, n;
    box(ctx, '#0e3a66', p.x, p.y, p.w, 2000);
    box(ctx, 'rgba(0,0,0,0.25)', p.x, p.y + 60, p.w, 2000);
    ctx.fillStyle = '#7fd0f5'; ctx.beginPath(); ctx.moveTo(p.x, p.y + 8);
    for (x = p.x; x <= p.x + p.w; x += 8) ctx.lineTo(x, p.y + 3 + Math.sin(x * 0.05 + time * 2.2) * 3);
    ctx.lineTo(p.x + p.w, p.y + 8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(160,220,255,0.35)'; ctx.lineWidth = 2; ctx.beginPath();
    for (n = 0; n < p.w / 60; n++) {
      var wx = p.x + chance(p.x + n, 4) * (p.w - 40), wy = p.y + 26 + chance(n, p.x) * 220;
      ctx.moveTo(wx, wy); ctx.lineTo(wx + 26, wy);
    }
    ctx.stroke();
    for (n = Math.ceil(p.x / 210); n * 210 + 90 < p.x + p.w; n++) {                 // ice floes
      x = n * 210 + chance(n, 9) * 60; var bob = Math.sin(time * 1.5 + n) * 2, w = 50 + chance(n, 2) * 40;
      ctx.fillStyle = '#e6f6ff'; ctx.beginPath(); ctx.moveTo(x, p.y + 2 + bob); ctx.lineTo(x + w * 0.2, p.y - 8 + bob);
      ctx.lineTo(x + w * 0.75, p.y - 11 + bob); ctx.lineTo(x + w, p.y + 2 + bob); ctx.lineTo(x + w * 0.8, p.y + 12 + bob); ctx.lineTo(x + w * 0.15, p.y + 10 + bob);
      ctx.closePath(); ctx.fill();
    }
  };

  // A wooden hot tub: the snow levels' trampoline. The steaming water at the top is the bouncy part.
  STK.drawHotTub = function (ctx, p, world) {
    var drop = 0, spin = 0, t = world.time, i;
    if (p.fallen) {
      var since = t - (p.fallenAt === null ? t : p.fallenAt);
      drop = 1400 * since * since; spin = since * 2.5;
      if (drop > 1500) return;
    }
    var half = p.w / 2, tall = 40;
    ctx.save();
    ctx.translate(p.x + half, p.y + drop); ctx.rotate(spin);
    box(ctx, '#7a4a26', -half + 4, 4, p.w - 8, tall - 4);                           // the wooden tub
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    for (i = -half + 18; i < half - 8; i += 14) ctx.fillRect(i, 6, 2, tall - 6);    // planks
    box(ctx, '#3b3f46', -half + 2, 14, p.w - 4, 4); box(ctx, '#3b3f46', -half + 2, 30, p.w - 4, 4);   // metal hoops
    box(ctx, '#5a3418', -half, 0, p.w, 7);                                          // the rim
    ctx.fillStyle = '#5fd0e8'; ctx.beginPath(); ctx.moveTo(-half + 7, 5);           // warm water, gently moving
    for (i = -half + 7; i <= half - 7; i += 6) ctx.lineTo(i, 1 + Math.sin(i * 0.2 + t * 5) * 1.5);
    ctx.lineTo(half - 7, 5); ctx.closePath(); ctx.fill();
    box(ctx, '#f4faff', -half - 3, tall - 5, 16, 6); box(ctx, '#f4faff', half - 13, tall - 5, 16, 6);  // snow piled at the feet
    if (!p.fallen) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';                                     // bubbles
      for (i = 0; i < 6; i++) {
        var up = (t * 26 + i * 37) % 10;
        ctx.beginPath(); ctx.arc(-half + 18 + i * (p.w - 36) / 5, 3 - up * 0.3, 1.6 + (i % 2), 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 3; ctx.lineCap = 'round';   // steam
      for (i = 0; i < 4; i++) {
        var rise = (t * 22 + i * 19) % 46, sx = -half + 24 + i * (p.w - 48) / 3;
        ctx.globalAlpha = 1 - rise / 46;
        ctx.beginPath(); ctx.moveTo(sx, -6 - rise);
        ctx.quadraticCurveTo(sx + 7, -13 - rise, sx, -20 - rise); ctx.quadraticCurveTo(sx - 7, -27 - rise, sx, -34 - rise); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      var hit = typeof p.bouncedAt === 'number' ? t - p.bouncedAt : 9;              // a splash when you land in it
      if (hit < 0.35) {
        ctx.fillStyle = '#bfefff';
        for (i = 0; i < 9; i++) {
          var vx = (i - 4) * 55, vy = -260 - (i % 3) * 60;
          ctx.beginPath(); ctx.arc(vx * hit, vy * hit + 1000 * hit * hit, 3.5, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    ctx.restore();
  };

  // ---------------------------------------------------------------- cabins and cliffs

  function snowCap(ctx, x, y, w) {                                                  // the snowy top you run on, with drips
    box(ctx, '#f4faff', x - 6, y, w + 12, 12);
    ctx.fillStyle = '#f4faff'; ctx.beginPath();
    for (var i = x - 6; i < x + w + 6; i += 22) {
      var d = 5 + chance(i, 6) * 9;
      ctx.moveTo(i, y + 12); ctx.quadraticCurveTo(i + 11, y + 12 + d * 2, i + 22, y + 12);
    }
    ctx.fill();
  }

  function cabin(ctx, x, y, w, h) {
    var i, r;
    box(ctx, '#6b4428', x, y, w, h);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    for (i = y + 34; i < y + h; i += 18) ctx.fillRect(x, i, w, 3);                  // logs
    box(ctx, '#4d2f1a', x, y, 10, h); box(ctx, '#4d2f1a', x + w - 10, y, 10, h);    // corner posts
    var cols = Math.max(1, Math.floor((w - 40) / 90)), gap = (w - cols * 90) / 2, door = Math.floor(cols / 2);
    for (r = 0; y + 42 + r * 74 + 40 < y + h - 8; r++) for (i = 0; i < cols; i++) {
      if (i === door && y + 42 + r * 74 + 40 > y + h - 76) continue;
      var wx = x + gap + i * 90 + 28, wy = y + 42 + r * 74;
      box(ctx, chance(x + i, y + r) > 0.3 ? 'rgba(255,205,110,0.95)' : 'rgba(15,20,35,0.8)', wx, wy, 34, 32);
      ctx.strokeStyle = '#2e1c10'; ctx.lineWidth = 3; ctx.strokeRect(wx, wy, 34, 32);
      ctx.beginPath(); ctx.moveTo(wx + 17, wy); ctx.lineTo(wx + 17, wy + 32); ctx.moveTo(wx, wy + 16); ctx.lineTo(wx + 34, wy + 16); ctx.stroke();
      box(ctx, '#f4faff', wx - 3, wy + 32, 40, 5);                                  // snow on the sill
    }
    if (h > 80) { box(ctx, '#3a2414', x + gap + door * 90 + 28, y + h - 60, 34, 60); box(ctx, '#e8c15a', x + gap + door * 90 + 54, y + h - 30, 4, 4); }
    snowCap(ctx, x, y, w);
  }

  function cliff(ctx, x, y, w, h) {
    box(ctx, '#5f7fa6', x, y, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.beginPath();                      // light faces of the rock
    for (var i = 0; i < w / 70; i++) {
      var fx = x + i * 70 + chance(x + i, 1) * 20, fy = y + 30 + chance(x + i, 2) * Math.max(10, h - 110);
      ctx.moveTo(fx, fy); ctx.lineTo(fx + 34, fy + 14); ctx.lineTo(fx + 22, fy + 60); ctx.lineTo(fx - 6, fy + 40); ctx.closePath();
    }
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x, y, 8, h); ctx.fillRect(x + w - 8, y, 8, h);
    ctx.fillStyle = '#cfeaff'; ctx.beginPath();                                     // icicles
    for (var k = x + 6; k < x + w - 10; k += 26) {
      var len = 14 + chance(k, 7) * 26;
      ctx.moveTo(k, y + 12); ctx.lineTo(k + 5, y + 12 + len); ctx.lineTo(k + 10, y + 12);
    }
    ctx.fill();
    snowCap(ctx, x, y, w);
  }

  // One flat ledge drawn as a row of cabins and icy cliffs standing in the water. groundUnder says where the water is.
  STK.drawSnowBuilding = function (ctx, p, groundUnder) {
    var n = Math.max(1, Math.round(p.w / 340)), each = p.w / n;
    for (var i = 0; i < n; i++) {
      var x = p.x + i * each, h = Math.max(60, groundUnder(x, each, p.y) - p.y + 30);
      if (each >= 200 && chance(Math.round(x), 23) < 0.5) cabin(ctx, x, p.y, each, h); else cliff(ctx, x, p.y, each, h);
    }
  };
})();
