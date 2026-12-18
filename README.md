# STK PARCOR

A 2D side-scrolling parkour game, designed on paper by its young designer and built with Claude.

## Play

Double-click `index.html`. It opens in your web browser.

| Key | What it does |
|-----|--------------|
| A / D | walk left / right |
| W or Space | jump |
| S | slide (on the ground), dive (in the air) |
| I | wall ride, when you are in front of a blue glowing wall |
| Shift (hold) | sprint. The SPRINT bar at the top left shows how much is left |
| L / J | front flip / back flip (in the air) |
| R | restart the level |
| Esc | back to the menu |
| ` (next to 1) | show the boxes around solid things |

Don't like the keys? Change them in the KEYS part of `design/tuning.js`.

## Change the game

Everything you can change is in the `design` folder. Open a file in a text editor
(TextEdit works), change it, **save**, then **refresh** the browser.

- `design/tuning.js` has every number: how fast you run, how high you jump, how many points
  a flip is worth, and the clothes. Each one has a note saying what it does.
- `design/levels/level1.js` to `level20.js` are the levels. 1 to 7 are the city. 8 to 15 are the farm. 16 to 20 are the snowy mountains. Each level is a list of pieces.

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
| spikes | `{ type: 'spikes', x: 250, y: 480, w: 40, h: 20 }` (touch them and you restart) |
| crumbling platform | `{ type: 'crumblePlatform', x: 360, y: 500, w: 120, h: 20, seconds: 0.5 }` (falls `seconds` after you land on it) |
| fan | `{ type: 'fan', x: 250, y: 200, w: 100, h: 300, power: 700 }` (the box is the wind; jump into it and it lifts you) |
| grass | `{ type: 'grass', x: 0, y: 640, w: 900, h: 600 }` (touch it and you restart; farm buildings stand on it) |
| icy water | `{ type: 'water', x: 0, y: 640, w: 900, h: 600 }` (touch it and you restart; snow cabins and cliffs stand in it) |

Every piece ends with a comma, except you don't need one after the last.

### Make a new level

1. Copy `design/levels/level20.js` and call the copy `level21.js`.
2. Change its name and its pieces.
3. Open `index.html` in a text editor. Find the line with `level20.js` and add one just like it
   underneath, with `level21.js`. Do the same in `tests.html`.

A level says how it looks with `scenery`: `'rooftops'` is the city, `'farm'` is the countryside
(barns and cottages, cows for trampolines, hay bales for crumbling platforms), `'snow'` is the mountains
(cabins, icy cliffs, hot tubs for trampolines, northern lights and falling snow), `'none'` is plain.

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
