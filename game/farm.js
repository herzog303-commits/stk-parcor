// How a FARM level looks: the dusk sky and hills, the grass, barns and cottages, and the cows.
// A level is a farm when it says  scenery: 'farm'.  Nothing in here changes the rules.
(function () {
  var W = 960, H = 540;

  // The same "random" number every time for the same place, so nothing flickers.
  function chance(a, b) {
    var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function box(ctx, color, x, y, w, h) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
  function wheel(ctx, x, y, r, hub) {
    ctx.fillStyle = '#151515'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hub; ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0, Math.PI * 2); ctx.fill();
  }

  // A tractor standing on the ground at x, y (the bottom of its wheels). s is its size: 1 is about 110 wide.
  STK.drawTractor = function (ctx, x, y, s, color) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    box(ctx, '#222', 78, -74, 5, 22);                       // exhaust pipe
    box(ctx, color, 40, -52, 62, 26);                       // engine
    box(ctx, color, 6, -84, 40, 58);                        // cab
    box(ctx, 'rgba(255,230,150,0.85)', 13, -77, 26, 22);    // cab window, lit
    box(ctx, '#222', 2, -88, 48, 5);                        // cab roof
    wheel(ctx, 24, -24, 24, '#d9c24a'); wheel(ctx, 90, -14, 14, '#d9c24a');
    ctx.restore();
  };

  function barnShape(ctx, x, y, w, h) {                     // a little barn with a pointed roof, far away
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h * 0.6); ctx.lineTo(x + w * 0.2, y - h * 0.9);
    ctx.lineTo(x + w * 0.5, y - h); ctx.lineTo(x + w * 0.8, y - h * 0.9); ctx.lineTo(x + w, y - h * 0.6);
    ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill();
  }

  // The sky, the moon, rolling hills and far away barns, silos, trees and tractors.
  STK.drawFarmSky = function (ctx, cam) {
    var i, x, glow = ctx.createLinearGradient(0, 120, 0, H);
    glow.addColorStop(0, 'rgba(255,150,90,0)'); glow.addColorStop(1, 'rgba(255,150,90,0.38)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    for (i = 0; i < 40; i++) {
      x = (chance(i, 1) * 1400 - cam.x * 0.03) % 1400; if (x < 0) x += 1400;
      ctx.fillRect(x, chance(i, 2) * 220, 2, 2);
    }
    ctx.fillStyle = 'rgba(255,236,170,0.9)'; ctx.beginPath(); ctx.arc(760 - cam.x * 0.01, 110, 34, 0, Math.PI * 2); ctx.fill();

    [{ slow: 0.12, base: 380, tall: 50, wave: 0.004, color: '#173a3c', things: false },
     { slow: 0.3, base: 440, tall: 34, wave: 0.006, color: '#1b4a44', things: true }].forEach(function (hill, n) {
      var off = cam.x * hill.slow, lift = cam.y * 0.04 * (n + 1);
      function top(sx) { return hill.base - lift + Math.sin((sx + off) * hill.wave + n * 2) * hill.tall + Math.sin((sx + off) * hill.wave * 2.7) * hill.tall * 0.3; }
      ctx.fillStyle = hill.color; ctx.beginPath(); ctx.moveTo(0, H);
      for (x = 0; x <= W; x += 16) ctx.lineTo(x, top(x));
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      if (!hill.things) return;
      var step = 230, first = Math.floor(off / step) - 1;
      for (i = first; i < first + W / step + 3; i++) {
        var sx = i * step + chance(i, 5) * 90 - off, gy = top(sx + 30) + 6, kind = Math.floor(chance(i, 9) * 5);
        if (kind === 0) {                                   // red barn
          ctx.fillStyle = '#7a2f28'; barnShape(ctx, sx, gy, 76, 62);
          box(ctx, 'rgba(255,255,255,0.55)', sx + 30, gy - 26, 16, 26);
        } else if (kind === 1) {                            // silo and a small barn
          box(ctx, '#6d7a84', sx, gy - 78, 22, 78);
          ctx.fillStyle = '#6d7a84'; ctx.beginPath(); ctx.arc(sx + 11, gy - 78, 11, Math.PI, 0); ctx.fill();
          ctx.fillStyle = '#7a2f28'; barnShape(ctx, sx + 26, gy, 54, 42);
        } else if (kind === 2) STK.drawTractor(ctx, sx, gy, 0.42, chance(i, 3) > 0.5 ? '#b5382e' : '#3f8f4a');
        else if (kind === 3) {                              // tree
          box(ctx, '#3a2a1c', sx + 14, gy - 26, 6, 26);
          ctx.fillStyle = '#17402a'; ctx.beginPath(); ctx.arc(sx + 17, gy - 40, 22, 0, Math.PI * 2); ctx.fill();
        } else {                                            // cottage with a lit window
          box(ctx, '#8f8168', sx, gy - 30, 52, 30);
          ctx.fillStyle = '#5c4524'; ctx.beginPath(); ctx.moveTo(sx - 6, gy - 30); ctx.lineTo(sx + 26, gy - 54); ctx.lineTo(sx + 58, gy - 30); ctx.closePath(); ctx.fill();
          box(ctx, 'rgba(255,214,110,0.95)', sx + 10, gy - 22, 10, 10);
          box(ctx, '#5c4524', sx + 40, gy - 62, 7, 16);
        }
      }
    });
  };

  // Touch the grass and you are back at the start. Tractors, fences and hay rolls stand on it between the buildings.
  STK.drawGrass = function (ctx, p) {
    var x, i;
    box(ctx, '#24702f', p.x, p.y, p.w, 2000);
    box(ctx, '#46b352', p.x, p.y, p.w, 7);
    ctx.fillStyle = '#46b352'; ctx.beginPath();
    for (x = Math.ceil(p.x / 14) * 14; x < p.x + p.w - 6; x += 14) {
      var tall = 7 + chance(x, 3) * 9;
      ctx.moveTo(x, p.y + 1); ctx.lineTo(x + 3, p.y - tall); ctx.lineTo(x + 6, p.y + 1);
    }
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.13)';
    for (i = 0; i < p.w / 40; i++) ctx.fillRect(p.x + chance(p.x + i, 4) * (p.w - 20), p.y + 24 + chance(i, p.x) * 300, 22, 5);
    var step = 190, n;
    for (n = Math.ceil(p.x / step); n * step + 120 < p.x + p.w; n++) {
      x = n * step; var kind = Math.floor(chance(n, 21) * 4);
      if (kind === 0) STK.drawTractor(ctx, x, p.y + 3, 1, chance(n, 6) > 0.5 ? '#c23b2f' : '#3f9a4d');
      else if (kind === 1) {                                // a round hay roll
        ctx.fillStyle = '#d2a93f'; ctx.beginPath(); ctx.arc(x + 40, p.y - 24, 27, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(90,60,10,0.6)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x + 40, p.y - 24, 17, 0, Math.PI * 2); ctx.moveTo(x + 47, p.y - 24); ctx.arc(x + 40, p.y - 24, 7, 0, Math.PI * 2); ctx.stroke();
      } else if (kind === 2) {                              // a fence
        ctx.fillStyle = '#d8d2c0';
        for (i = 0; i < 5; i++) ctx.fillRect(x + i * 26, p.y - 34, 6, 36);
        ctx.fillRect(x, p.y - 28, 110, 5); ctx.fillRect(x, p.y - 14, 110, 5);
      }
    }
  };

  // ---------------------------------------------------------------- buildings

  function litWindow(ctx, x, y, w, h, on) {
    box(ctx, on ? 'rgba(255,214,110,0.95)' : 'rgba(20,20,30,0.75)', x, y, w, h);
    ctx.strokeStyle = '#efe9da'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
    ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
  }

  function barn(ctx, x, y, w, h) {
    var i;
    box(ctx, '#a3382d', x, y, w, h);
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    for (i = x + 16; i < x + w - 4; i += 16) ctx.fillRect(i, y + 14, 2, h - 14);     // planks
    var dw = Math.min(96, w * 0.42), dh = Math.min(120, h * 0.62), dx = x + (w - dw) / 2, dy = y + h - dh;
    box(ctx, '#7c2a22', dx, dy, dw, dh);
    ctx.strokeStyle = '#efe9da'; ctx.lineWidth = 4; ctx.strokeRect(dx, dy, dw, dh);  // the big door with its white X
    ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx + dw, dy + dh); ctx.moveTo(dx + dw, dy); ctx.lineTo(dx, dy + dh); ctx.stroke();
    if (h - dh > 84 && w > 90) litWindow(ctx, x + w / 2 - 15, y + 30, 30, 30, false); // hay loft
    ctx.strokeStyle = '#efe9da'; ctx.lineWidth = 3; ctx.strokeRect(x + 1.5, y + 14, w - 3, h - 15.5);
    box(ctx, '#4a1f1a', x - 6, y, w + 12, 14);                                       // the roof you run on
  }

  function cottage(ctx, x, y, w, h) {
    var i, r;
    box(ctx, '#b3a384', x, y, w, h);
    var cols = Math.max(1, Math.floor((w - 30) / 70)), gap = (w - cols * 70) / 2;
    for (r = 0; y + 44 + r * 78 + 40 < y + h - 10; r++) for (i = 0; i < cols; i++)
      litWindow(ctx, x + gap + i * 70 + 20, y + 44 + r * 78, 30, 36, chance(x + i, y + r) > 0.4);
    var door = Math.floor(cols / 2);
    box(ctx, '#5a3a22', x + gap + door * 70 + 18, y + h - 62, 34, 62);               // front door
    box(ctx, '#e8c15a', x + gap + door * 70 + 44, y + h - 32, 4, 4);
    box(ctx, '#8a6a34', x - 8, y, w + 16, 20);                                       // thatched roof
    ctx.fillStyle = '#8a6a34'; ctx.beginPath();
    for (i = x - 8; i < x + w + 8; i += 12) { ctx.moveTo(i, y + 20); ctx.lineTo(i + 6, y + 28); ctx.lineTo(i + 12, y + 20); }
    ctx.fill();
  }

  function silo(ctx, x, y, w, h) {
    box(ctx, '#8d9aa5', x, y, w, h);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (var i = y + 34; i < y + h; i += 30) ctx.fillRect(x, i, w, 3);               // metal bands
    box(ctx, 'rgba(255,255,255,0.14)', x + w * 0.15, y + 12, w * 0.12, h);           // shine
    box(ctx, '#5d6a74', x - 5, y, w + 10, 12);
  }

  // One flat roof drawn as a row of farm buildings standing on the grass. groundUnder says where the grass is.
  STK.drawFarmBuilding = function (ctx, p, groundUnder) {
    var n = Math.max(1, Math.round(p.w / 330)), each = p.w / n;
    for (var i = 0; i < n; i++) {
      var x = p.x + i * each, pick = chance(Math.round(x), 17), h = Math.max(60, groundUnder(x, each, p.y) - p.y);
      if (each < 200) silo(ctx, x, p.y, each, h);
      else if (pick < 0.55) barn(ctx, x, p.y, each, h);
      else cottage(ctx, x, p.y, each, h);
    }
    box(ctx, 'rgba(255,255,255,0.3)', p.x - 4, p.y, p.w + 8, 3);                     // the edge you can stand on
  };

  // ---------------------------------------------------------------- the cow (a trampoline)

  function blob(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }

  // Drawn around the middle of her back at (0, 0), facing right. Her back is the bouncy part.
  STK.drawCow = function (ctx, p, world) {
    var drop = 0, spin = 0, squash = 1;
    if (p.fallen) {
      var since = world.time - (p.fallenAt === null ? world.time : p.fallenAt);
      drop = 1400 * since * since; spin = since * 2.5;
      if (drop > 1500) return;
    } else if (typeof p.bouncedAt === 'number' && world.time - p.bouncedAt < 0.25)
      squash = 1 - 0.25 * Math.sin((world.time - p.bouncedAt) / 0.25 * Math.PI);    // she dips when you land on her
    var half = p.w / 2, tall = 40;
    ctx.save();
    ctx.translate(p.x + half, p.y + drop); ctx.rotate(spin);
    ctx.translate(0, tall); ctx.scale(1, squash); ctx.translate(0, -tall);
    ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();                                                                 // legs
    [-half + 20, -half + 34, half - 46, half - 32].forEach(function (x) { ctx.moveTo(x, 20); ctx.lineTo(x, tall - 3); });
    ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-half + 10, 4); ctx.quadraticCurveTo(-half - 4, 10, -half + 2, 26); ctx.stroke();   // tail
    ctx.fillStyle = '#f29bb0'; blob(ctx, half - 52, 26, 9, 6);                       // udder
    ctx.fillStyle = '#f4f1ea';                                                       // body: flat back at y = 0
    ctx.beginPath(); ctx.moveTo(-half + 10, 0); ctx.lineTo(half - 22, 0); ctx.quadraticCurveTo(half - 14, 12, half - 22, 25);
    ctx.lineTo(-half + 14, 25); ctx.quadraticCurveTo(-half + 4, 12, -half + 10, 0); ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#222';                                  // black patches
    blob(ctx, -half + 34, 6, 15, 10); blob(ctx, 0, 20, 13, 8); blob(ctx, half - 44, 3, 12, 8);
    ctx.restore();
    ctx.fillStyle = '#f4f1ea';                                                       // head
    ctx.beginPath(); ctx.moveTo(half - 28, -6); ctx.lineTo(half - 6, -6); ctx.lineTo(half, 12); ctx.lineTo(half - 22, 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f29bb0'; blob(ctx, half - 8, 12, 9, 6);                        // nose
    ctx.fillStyle = '#222'; blob(ctx, half - 17, 2, 2.5, 2.5); blob(ctx, half - 30, -5, 6, 3.5);   // eye and ear
    ctx.strokeStyle = '#d8d2c0'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(half - 22, -6); ctx.lineTo(half - 24, -13); ctx.moveTo(half - 12, -6); ctx.lineTo(half - 9, -13); ctx.stroke();   // horns
    ctx.restore();
  };

  // A hay bale: the farm's crumbling platform.
  STK.drawHayBale = function (ctx, p) {
    box(ctx, '#d2a93f', p.x, p.y, p.w, p.h);
    ctx.strokeStyle = 'rgba(90,60,10,0.6)'; ctx.lineWidth = 2; ctx.beginPath();
    for (var x = p.x + 8; x < p.x + p.w - 4; x += 9) { ctx.moveTo(x, p.y + 3 + chance(x, 2) * 5); ctx.lineTo(x + 3, p.y + p.h - 3); }
    ctx.stroke();
    box(ctx, '#7a3a2a', p.x + p.w * 0.3, p.y, 4, p.h); box(ctx, '#7a3a2a', p.x + p.w * 0.7, p.y, 4, p.h);   // the strings round it
  };
})();
