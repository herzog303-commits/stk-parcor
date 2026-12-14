# STK PARCOR — design

Date: 2026-12-13

Source: a hand-drawn design sheet by the designer (a child), saved at
`docs/design-sheet.jpg`, plus answers relayed by his parent. Look at the
sheet before laying out Level 1 or the menu. The designer has also reviewed and accepted the wall ride, trampoline,
combo, restart key and dive wall rules as written here. Items marked **(designer)** are his decisions and
must not be changed without asking. Items marked **(our call)** were
filled in by the builder side and are his to overrule.

## Intent and why

STK PARCOR is a 2D side-scrolling parkour game played on a keyboard in a
web browser. A stick figure runs, jumps, slides, dives, wall rides and
flips across platforms and rooftops to score points.

The game is the designer's. The reason for building it is twofold:

1. He gets to play and share a game he designed.
2. He learns to think about game design: how rules, numbers and level
   layout change how a game feels and what players do. His parent wants
   him pushed to think about gameplay and game dynamics, not handed
   answers.

The working relationship: he decides and explains what he wants,
including polish; Claude builds it. He must also be able to change the
game's numbers and levels himself and see the result right away.

## Goals

- Level 1 (tutorial) and Level 2 (rooftops) playable start to finish.
- A menu where the stick figure is dressed, with clothes unlocked by
  score.
- Every gameplay number and every level layout lives in files a child can
  read and edit, with plain-word names and a comment on what each does.
- Change a number, refresh the page, feel the difference.
- Movement that feels good: responsive, forgiving, readable.

## Non-goals (for now)

- Touch or gamepad controls. Keyboard only **(designer/parent)**.
- An in-game drag-and-drop level editor. May be added later on top of
  this design.
- Sound and music, unless the designer asks for them as polish.
- Online leaderboards, accounts, multiplayer.
- Levels 3 and beyond. The design must make them easy to add, but they
  are not part of this build.

## Anti-goals

- A game he can't change without Claude. If tuning needs a build step or
  reading real code, it has failed.
- Claude making design decisions silently. Any rule he didn't choose is
  marked as our call and shown to him so he can reject it.
- Polish added that he didn't ask for. Polish is his to design.
- Scoring that rewards standing still (see trampolines).

## Constraints

- Runs as a web page. No install for the player.
- The machine has no Node or npm; Python 3 is available. So: plain HTML,
  CSS and JavaScript, no build step, no dependencies, no framework.
  Canvas 2D for drawing.
- Must work when opened from the folder. If the browser blocks loading
  separate script files from a `file://` page, use plain `<script>` tags
  (not ES modules) so a double-click on `index.html` works. A one-line
  `python3 -m http.server` is the fallback, not the requirement.
- Project folder: `/Users/joe117/Documents/Claude/Projects/nate-game`.
  Not yet a git repository; initialise one at the start of the build.

## The game

### Controls (designer)

| Key | Action |
|-----|--------|
| A | walk left |
| D | walk right |
| W | jump |
| Space, on the ground | slide (also slides down ramps) |
| Space, in the air | dive forwards |
| Shift, near a blue-glowing wall | wall ride |
| Right Arrow, in the air | front flip |
| Left Arrow, in the air | back flip |
| R | restart the level |

### Moves

- **Walk / jump.** Standard platformer. (Our call: a short grace window
  after leaving an edge in which jump still works, and a jump pressed
  just before landing still fires. These are numbers in the tuning file.)
- **Slide.** Lowers the figure so it fits under hanging walls. On a ramp,
  sliding carries the figure down the slope and builds speed (designer:
  "he wants to slide down the ramp").
- **Dive.** Jump, then press Space in the air: the figure dives forwards
  (designer). (Our call: a dive is lower and faster than a jump, so it
  passes through a gap in a wall in mid-air, which is how the last wall
  of Level 1 is cleared; it ends in a slide on landing.)
- **Wall ride.** Walls that can be ridden glow blue (designer). Press
  Shift when near one to ride along it (designer). (Our call, from the
  drawing, where the blue wall is a wide panel hanging over a gap: a
  rideable wall is a flat panel in the background, like a billboard seen
  face-on, and the figure runs sideways across its face. There is one
  kind; a billboard is the same piece with a different look. "Near" means
  the figure's body overlaps the panel, on the ground or in the air.
  Shift is a press, not a hold. During the ride gravity is off: the
  figure keeps its height and its direction of travel at wall ride speed
  until the panel ends, then falls normally. W during a ride jumps off.
  Missing the press means falling into the gap.)
- **Flips.** Right Arrow front flip, Left Arrow back flip, in the air
  only (designer). (Our call: one press is one full rotation; presses can
  be chained while airborne. Landing before a rotation finishes is a
  crash: the figure stumbles, the whole unbanked chain is lost (see
  Scoring), play continues from there.)

### Level pieces

- **Platform.** Solid, flat.
- **Ramp.** Sloped platform; slideable.
- **Trampoline.** Angled forwards so it throws the figure onward rather
  than straight up, so it cannot be bounced on repeatedly (designer).
  Once the figure has flipped off it, it falls away and does not come
  back until the level is restarted (designer). (Our call: bouncing
  without flipping leaves it in place. It falls the moment the first flip
  starts during the airtime of a bounce off it, whether or not the flip
  is landed. Levels are laid out so that missing the next platform after
  a trampoline is always a fall off the level, never a stranding.)
- **Hanging wall.** Blocks standing height; slide under.
- **Blue wall / billboard.** Wall-rideable surface with a blue glow.
- **Moving platform.** Travels along a fixed path (up and down in
  Level 1).
- **Wall with a gap.** Passed by diving through the gap in mid-air. (Our
  call: the gap is sized so only the dive shape fits; a normal jump hits
  the wall. Hitbox heights: standing tallest, slide and dive both low.)
- **Finish.** Chequered flag; touching it ends the level.

### Falling (designer)

Falling off the level sends the figure back to the start of the level.
(Our call: the run's score resets to zero and fallen trampolines return,
since it is a level restart.) The R key restarts the level by hand, with
the same effect (designer approved).

### Scoring (designer: points, highest score in a level wins)

Points come from tricks. (Our call on everything below; all values in the
tuning file.)

- Front flip, back flip: points per completed rotation.
- Wall ride, dive, slide under a wall: a smaller amount each.
- Chains: a chain is the tricks done since the figure last stood or
  walked on the ground. Sliding and wall riding do not break a chain, so
  a dive that lands in a slide, or a slide off an edge into a jump, keeps
  it going. The chain's points are the sum of its tricks times the number
  of tricks in it (1 trick x1, 2 tricks x2, and so on, up to a cap in the
  tuning file). When the figure stands or walks, the chain is added to
  the run's score. A crash throws away the chain in progress and nothing
  else.
- Finishing the level banks the run's score. A run that falls banks
  nothing.
- Best banked score per level is saved in the browser.

The anti-farming rule is the designer's trampoline design, not a timer or
a cap.

### Clothes (designer)

The stick figure is dressed in the menu. The drawing shows three slots,
head, body and legs, each with left/right arrows to cycle options. More
options unlock as the player scores more points.

(Our call: unlock total = sum of the best banked score on each level, so
replaying any level for a better score counts. The chosen outfit and
unlocks are saved in the browser. The starting set and what unlocks at
what score are a list in the tuning file; the designer decides the
items.)

### Menu (designer's drawing)

Title "STK PARCOR", the stick figure with arrows at head, body and legs,
level select, and play. Levels open in order: a level must be finished before the next one
opens (designer). Level 1 is open from the start. (Our call: locked
clothes are shown greyed with the score needed; locked levels are shown
greyed; each level shows its best score. Finished levels are saved in
the browser.)

### Levels

**Level 1 — tutorial (designer's drawing).** Black void, white platforms.
Left to right, each section teaches one thing, with a short on-screen
prompt naming the key:

1. Start platform: move with A / D.
2. Gap, then a ramp down: jump (W), slide down the ramp (Space).
3. Trampoline at the foot of the ramp: flips (arrows).
4. Long platform with a hanging wall: slide (Space).
5. Blue-glowing wall over a gap: wall ride (Shift).
6. Platform, a moving platform going up and down, platform.
7. Wall with a gap: dive through it in mid-air.
8. Finish flag.

**Level 2 — city rooftops (designer).**

1. Start rooftop, then a big gap to the second roof.
2. A billboard wall ride from the second roof to the third.
3. A trampoline on the third roof up to the fourth.
4. On the last roof, slide into a diving jump, which ends the level. It
   ends the same way as Level 1 (designer): the dive carries the figure
   into the finish line. (Our call: the finish is across a gap from the
   last roof, placed so that slide for speed, W to jump, Space to dive
   reaches it and a plain jump falls short. No new move: these are the
   existing keys in sequence. Touching the finish mid-dive ends the
   level.)

**Level 3 (designer, not in this build).** A bigger city with more big
buildings. Later levels stay on big-city rooftops and expand on the same
pieces with more route options.

### Look (designer)

A stick figure that can be dressed. Level 1 is a black void with white
platforms. Level 2 is city rooftops. Blue glow marks rideable walls.
Further polish is the designer's to describe.

## Approaches considered

1. **Browser game with a designer's file (chosen).** Plain web page. One
   tuning file of named numbers; each level a short list of pieces. He
   edits, refreshes, plays. Trade-off: he edits text, so placing level
   pieces takes trial and error.
2. **The same plus an in-game level editor.** Drag pieces with the mouse.
   More fun for building levels but roughly doubles the work before
   anything is playable. Can be added later on top of approach 1.
3. **A kids' game-making tool such as Scratch.** He builds it from
   blocks. Teaches more coding, but wall rides, flips and angled
   trampolines are hard to make feel good, and it drops the "he explains,
   Claude builds" arrangement.

Picked: approach 1. The designer wants it on a web page and wants to work
with Claude to build it. Tuning numbers and replaying is the fastest way
to learn why a game feels good or bad.

## How it is built (our calls)

- `index.html` opens the game. No build step.
- `design/tuning.js` — every gameplay number with a plain-word name and a
  one-line comment: run speed, jump height, gravity, slide length, dive
  speed, wall ride speed, flip speed, trampoline power and angle, points
  per trick, chain multiplier, clothes and their unlock scores.
- `design/levels/level1.js`, `level2.js` — each level is a list of
  pieces with a type, position and size, plus its look (background,
  platform colour) and tutorial prompts. Adding a level is adding a file
  and one line in a level list.
- `game/` — engine code he does not need to open: input, physics and
  collision, the player's move states, level pieces, scoring, drawing,
  menu, saving.
- Game rules (physics, move states, scoring, unlocks) are kept separate
  from drawing and input so they can be tested without a screen.
- Tests run in the browser from a `tests.html` page, since there is no
  Node. They cover the rules: each move's start and end conditions,
  crash on unfinished flip, trampoline falling after a flip and returning
  on restart, score banking on finish and loss on fall, unlock totals.
- A bad value or a typo in a design file must produce a clear on-screen
  message naming the file and the field, not a blank page.
- A debug toggle (a key) showing hitboxes and the current move state, to
  help him see why something happened.
- Saving uses the browser's local storage.
- Target browsers: Chrome and Safari on a Mac, opened from the folder.
  Check that scripts load and saves survive a refresh in both.
- `RULES.md` in the project folder: a plain-language page, written for
  the designer, listing every rule in the game in two groups, "you
  decided" and "Claude guessed, change it if you want", each guess with
  the tuning name that controls it where there is one. This is how our
  calls are shown to him. Keep it in step with the game.

## Left to the builder

- Exact starting values for every number, tuned so both levels can be
  finished and feel good.
- Exact positions and sizes of level pieces, following the drawing and
  the Level 2 description.
- Collision method, game loop timing, file breakdown inside `game/`.
- How the stick figure and its animations are drawn.
- The starting clothes list (a few hats, shirts and pants) as
  placeholders until the designer names his own.
- Wording of tutorial prompts.

## Open items for the designer (after first playable)

These don't block the build; they are design questions to put to him once
he can play:

- Is any trick worth more than another, and why?
- Should finishing fast be worth anything?
- What clothes exist, and what score earns each?
- What polish does he want: sound, particles, screen shake, animations?
- What new piece or idea does Level 3 introduce?
