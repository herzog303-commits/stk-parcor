# STK PARCOR

A 2D side-scrolling parkour game, designed on paper by its young designer and built with Claude.

## Play

Double-click `index.html`. It opens in your web browser.

| Key | What it does |
|-----|--------------|
| A / D | walk left / right |
| W | jump |
| Space | slide (on the ground), dive (in the air) |
| Shift | wall ride, when you are in front of a blue glowing wall |
| Right Arrow / Left Arrow | front flip / back flip (in the air) |
| R | restart the level |
| Esc | back to the menu |
| ` (next to 1) | show the boxes around solid things |

## Change the game

Everything you can change is in the `design` folder. Open a file in a text editor
(TextEdit works), change it, **save**, then **refresh** the browser.

- `design/tuning.js` has every number: how fast you run, how high you jump, how many points
  a flip is worth, and the clothes. Each one has a note saying what it does.
- `design/levels/level1.js` and `level2.js` are the levels. Each level is a list of pieces.

`RULES.md` lists every rule in the game and which number controls it.

### The pieces you can put in a level

`x` is how far along. `y` is how far **down** (bigger is lower). `w` is width. `h` is height.

| Piece | What you write |
|-------|----------------|
| platform | `{ type: 'platform', x: 0, y: 400, w: 500, h: 30 }` |
| ramp | `{ type: 'ramp', x: 780, y: 400, w: 300, h: 150 }` (starts at x, y and goes down by h) |
| trampoline | `{ type: 'trampoline', x: 1085, y: 560, w: 130 }` |
| hanging wall | `{ type: 'hangingWall', x: 1700, y: 60, w: 60, h: 390 }` (leave a gap under it to slide through) |
| blue wall | `{ type: 'blueWall', x: 2060, y: 330, w: 680, h: 150, look: 'glow' }` (or `look: 'billboard'`) |
| moving platform | `{ type: 'movingPlatform', x: 3080, y: 440, w: 120, h: 20, moveY: 120, seconds: 4 }` |
| wall with a hole | `{ type: 'gapWall', x: 3700, y: 0, w: 20, h: 480, gapY: 330, gapH: 58 }` |
| finish | `{ type: 'finish', x: 4000, y: 380, w: 40, h: 100 }` |

Every piece ends with a comma, except you don't need one after the last.

### Make a new level

1. Copy `design/levels/level2.js` and call the copy `level3.js`.
2. Change its name and its pieces.
3. Open `index.html` in a text editor. Find the line with `level2.js` and add one just like it
   underneath, with `level3.js`.

### If you see a red screen

You made a typo. It happens to everyone. The red screen tells you which file, and often which
number. Look for a missing comma `,` a missing bracket `}` or a missing quote `'`.
Fix it, save, refresh.

## The checks

There are about 100 automatic checks that the rules still work. To run them, open Terminal in
this folder and type:

    sh tests/run.sh

Or just open `tests.html` in the browser.

Some checks send a robot player through each level. If a "can be finished" check fails after you
change something, your change may have made that level impossible. That is not always bad, but
you should know! (If you move pieces in a level, the robot's instructions in
`tests/playthrough.test.js` may need to move too. Ask Claude.)

## For grown-ups

- No install, no build step, no internet needed. Plain HTML, CSS and JavaScript.
- `game/` is the engine. `design/` is data only. `tests/` are the checks.
- Scores, finished levels and the outfit are saved in the browser's local storage. If your browser
  does not keep them when the game is opened from a folder, run `python3 -m http.server` in this
  folder and open `http://localhost:8000` instead.
- The design and build plan are in `docs/superpowers/`.
