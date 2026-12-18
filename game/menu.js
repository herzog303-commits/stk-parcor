// The menu (dress up the stick figure, pick a level) and the results screen.
(function () {
  var SLOTS = ['head', 'body', 'legs'];
  var LEVEL_ROW = 3;
  var BLUE = '#39f', GREY = '#777';

  function lastOpenLevel(save, levels) {
    var last = 0;
    for (var i = 0; i < levels.length; i++) if (STK.isLevelOpen(save, i)) last = i;
    return last;
  }

  STK.createMenu = function (save, tuning, levels, levelIndex) {
    var level = levelIndex || 0;
    if (level >= levels.length || !STK.isLevelOpen(save, level)) level = Math.min(level, lastOpenLevel(save, levels));
    if (!STK.isLevelOpen(save, level)) level = 0;
    return { save: save, tuning: tuning, levels: levels, row: LEVEL_ROW, level: level, changed: false, hits: [] };
  };

  function change(menu, dir) {
    if (menu.row < LEVEL_ROW) {
      STK.cycleOutfit(menu.save, menu.tuning, SLOTS[menu.row], dir);
      menu.changed = true;
    } else {
      var next = menu.level + dir;
      if (next >= 0 && next < menu.levels.length && STK.isLevelOpen(menu.save, next)) menu.level = next;
    }
  }

  // Returns { play: levelIndex } when the player starts a level, otherwise null.
  STK.updateMenu = function (menu, input) {
    var p = input.pressed;
    if (p.up) menu.row = Math.max(0, menu.row - 1);
    if (p.down) menu.row = Math.min(LEVEL_ROW, menu.row + 1);
    if (p.menuLeft) change(menu, -1);
    if (p.menuRight) change(menu, 1);
    if (p.enter) return { play: menu.level };
    return null;
  };

  // A mouse click at canvas position x, y. Same return value as updateMenu.
  STK.clickMenu = function (menu, x, y) {
    for (var i = 0; i < menu.hits.length; i++) {
      var h = menu.hits[i];
      if (x < h.x || x > h.x + h.w || y < h.y || y > h.y + h.h) continue;
      if (h.play) return { play: menu.level };
      if (typeof h.level === 'number') {
        if (STK.isLevelOpen(menu.save, h.level)) { menu.row = LEVEL_ROW; menu.level = h.level; }
      } else { menu.row = h.row; change(menu, h.dir); }
      return null;
    }
    return null;
  };

  function nextLocked(list, save) {
    var best = null;
    list.forEach(function (item) {
      if (!STK.isUnlocked(item, save) && (!best || item.score < best.score)) best = item;
    });
    return best;
  }

  function text(ctx, words, x, y, size, color, align, bold) {
    ctx.font = (bold ? 'bold ' : '') + size + 'px ' + STK.FONT;
    ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(words, x, y);
  }

  STK.drawMenu = function (ctx, menu, time) {
    var save = menu.save, tuning = menu.tuning, W = STK.VIEW_W, H = STK.VIEW_H;
    menu.hits = [];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    text(ctx, 'STK PARCOR', W / 2, 56, 54, '#fff', 'center', true);

    // The stick figure, big, with arrows at the head, body and legs as in the design drawing.
    var figX = 250, feetY = 410, scale = 3.4;
    STK.drawFigure(ctx, { x: figX, y: feetY, state: 'ground', facing: 1, rotation: 0, time: time, speed: 0, scale: scale },
      save.outfit, tuning);
    var rowY = [feetY - 52 * scale, feetY - 33 * scale, feetY - 12 * scale];
    SLOTS.forEach(function (slot, i) {
      var y = rowY[i], on = menu.row === i, list = tuning.clothes[slot], item = list[save.outfit[slot]];
      var color = on ? BLUE : '#fff';
      text(ctx, '<', figX - 110, y, 40, color, 'center', true);
      text(ctx, '>', figX + 110, y, 40, color, 'center', true);
      menu.hits.push({ x: figX - 135, y: y - 28, w: 50, h: 56, row: i, dir: -1 });
      menu.hits.push({ x: figX + 85, y: y - 28, w: 50, h: 56, row: i, dir: 1 });
      text(ctx, item.name, figX + 150, y - 10, 18, color, 'left', on);
      var open = list.filter(function (it) { return STK.isUnlocked(it, save); }).length;
      var locked = nextLocked(list, save);
      text(ctx, open + ' of ' + list.length + (locked ? ' · next at ' + locked.score : ''),
        figX + 150, y + 12, 12, GREY, 'left');
    });

    // The levels.
    var listX = 650, listW = 280, top = 130;
    // Five levels show at a time. The list slides to keep the chosen one in view.
    var count = menu.levels.length, shown = Math.min(5, count), pitch = 58, rowH = pitch - 8, small = false;
    var first = Math.max(0, Math.min(count - shown, menu.level - 2));
    text(ctx, 'LEVELS', listX, top - 22, 16, GREY, 'left', true);
    if (count > shown) text(ctx, (first > 0 ? '▲ ' : '  ') + (first + 1) + ' to ' + (first + shown) + ' of ' + count + (first + shown < count ? ' ▼' : '  '),
      listX + listW, top - 22, 13, GREY, 'right');
    menu.levels.forEach(function (level, i) {
      if (i < first || i >= first + shown) return;
      var y = top + (i - first) * pitch, open = STK.isLevelOpen(save, i), chosen = menu.level === i;
      ctx.lineWidth = 2;
      ctx.strokeStyle = chosen ? (menu.row === LEVEL_ROW ? BLUE : '#fff') : '#333';
      ctx.strokeRect(listX, y, listW, rowH);
      text(ctx, (i + 1) + '  ' + level.name, listX + 14, y + (small ? 13 : 17), small ? 15 : 18, open ? '#fff' : GREY, 'left', chosen);
      text(ctx, open ? (save.finished[i] ? 'best score ' + save.best[i] + (save.times && save.times[i] ? ' · best time ' + STK.formatTime(save.times[i]) : '') : 'not finished yet')
        : 'Finish ' + menu.levels[i - 1].name + ' first', listX + 14, y + (small ? 29 : 36), small ? 11 : 12, GREY, 'left');
      menu.hits.push({ x: listX, y: y, w: listW, h: rowH, level: i });
    });
    var playY = top + shown * pitch + 8;
    ctx.fillStyle = menu.row === LEVEL_ROW ? BLUE : '#fff'; ctx.fillRect(listX, playY, listW, 44);
    text(ctx, 'PLAY', listX + listW / 2, playY + 23, 22, '#000', 'center', true);
    menu.hits.push({ x: listX, y: playY, w: listW, h: 44, play: true });

    // Score and what comes next.
    var total = STK.totalScore(save), soonest = null;
    SLOTS.forEach(function (slot) {
      var item = nextLocked(tuning.clothes[slot], save);
      if (item && (!soonest || item.score < soonest.score)) soonest = item;
    });
    text(ctx, 'Total score ' + total + (soonest ? '      Next unlock: ' + soonest.name + ' at ' + soonest.score : ''),
      W / 2, 496, 16, '#fff', 'center');
    text(ctx, 'W/S or arrows choose · A/D or arrows change · Enter play', W / 2, 522, 13, GREY, 'center');
  };

  STK.drawResults = function (ctx, result) {
    var W = STK.VIEW_W, H = STK.VIEW_H, y = 110;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    text(ctx, result.levelName + ' complete!', W / 2, y, 40, '#fff', 'center', true); y += 64;
    text(ctx, 'Score ' + result.score, W / 2, y, 34, '#fff', 'center', true); y += 46;
    text(ctx, 'Best ' + result.best + (result.newBest ? '   New best!' : ''), W / 2, y, 22, result.newBest ? BLUE : GREY, 'center'); y += 50;
    if (typeof result.time === 'number') {
      text(ctx, 'Time ' + STK.formatTime(result.time), W / 2, y, 34, '#fff', 'center', true); y += 46;
      text(ctx, 'Best ' + STK.formatTime(result.bestTime) + (result.newBestTime ? '   New best!' : ''), W / 2, y, 22, result.newBestTime ? BLUE : GREY, 'center'); y += 50;
    }
    (result.unlocked || []).forEach(function (name) {
      text(ctx, 'Unlocked: ' + name, W / 2, y, 22, BLUE, 'center', true); y += 32;
    });
    if (result.nextOpen) { text(ctx, 'Level ' + result.nextNumber + ' is open!', W / 2, y + 8, 22, '#fff', 'center', true); }
    text(ctx, 'Enter to continue · R to play again', W / 2, H - 40, 16, GREY, 'center');
  };
})();
