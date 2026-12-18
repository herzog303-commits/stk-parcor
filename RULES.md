# STK PARCOR: the rules

This is every rule in the game.

The first part is what **you decided**. Nobody changes those without asking you.

The second part is what **Claude guessed** to fill the gaps. Those are yours to change.
Where a guess is a number, the name in `design/tuning.js` is shown `like this`.

---

## You decided

**Controls**
- A walks left. D walks right.
- W jumps. Space jumps too.
- S on the ground slides. You can slide down ramps.
- S in the air dives forwards. (Jump first, then S.)
- I near a wall that glows blue starts a wall ride.
- L in the air is a front flip. J is a back flip.
- Hold Shift to sprint. You get 4 seconds of sprint. Every second you use takes 2 seconds to come back, so an empty bar takes 8 seconds.
- A bar at the top left shows how much sprint is left.
- R restarts the level.
- Every game key can be changed in the KEYS part of `design/tuning.js`. An action can have two keys.

**The game**
- You are trying to get as many points in a level as you can.
- If you fall, you go back to the start of the level.
- A higher score unlocks more clothes for the stick figure.
- You have to finish a level before the next one opens. Levels go in order.
- You dress the stick figure in the menu: head, body and legs.
- A normal jump from flat ground is not big enough for a flip. You need extra air: a trampoline, a drop or a ramp.
- The game times every run. It keeps your best time and your best score for each level.

**Wall rides**
- A blue wall is a flat panel behind you, like a billboard. Press I in front of it.
- You run across it at the same height until it ends. W jumps off early.

**Trampolines**
- They are tilted forwards, so they throw you onwards and you can't keep bouncing on one.
- The moment you start a flip after bouncing off one, it falls away.
- It only comes back when the level restarts.
- If you bounce without flipping, it stays.

**Combos**
- Tricks you do before you stand or walk again count as one combo.
- A longer combo multiplies the points.
- Crashing a flip loses that combo only.

**Levels**
- Level 1 is a tutorial in a black void with white platforms. It ends with a dive through a wall into the finish.
- Level 2 is city rooftops: a big gap, a billboard wall ride, a trampoline up to a higher roof,
  then a slide into a diving jump into the finish line.
- Level 3 will be a bigger city with bigger buildings. After that it stays in the big city.
- Only a dive fits through the hole in the last wall. A normal jump hits the wall.

---

## Claude guessed (change it if you want)

**Points**
- A front flip is worth 100. `points.frontFlip`
- A back flip is worth 100. `points.backFlip`
- A wall ride is worth 50. `points.wallRide`
- A dive is worth 40. `points.dive`
- Sliding under a hanging wall is worth 30. `points.slideUnder`
- Flips score the most. Is that right? Which trick is hardest?
- A combo adds its tricks up, then multiplies by how many tricks are in it. 2 tricks is x2, 3 tricks is x3.
- The multiplier stops growing at x5. `chainCap`
- Sliding and wall riding do NOT end a combo. Standing or walking does.
- Your score only counts when you reach the finish. A fall or pressing R loses that run's points.
- A trick you are still doing in the air when you touch the finish still counts.

**Clothes**
- Clothes unlock from your best score on every level added together.
  So playing an old level again for a better score always helps.
- The clothes in the game right now are placeholders Claude made up:
  red cap, blue beanie, gold crown, green tee, stripy shirt, purple hoodie, blue shorts, black pants.
  The list, and the score each one needs, is at the bottom of `design/tuning.js`.
- The game can only draw these shapes so far. Head: cap, beanie, crown. Body: tee, stripes, hoodie.
  Legs: shorts, pants. You can add as many colours of each as you like. For a new shape, describe it to Claude.

**Moving**
- Run speed, jump height and gravity. `runSpeed` `jumpHeight` `gravity`
- You can still jump for a split second after running off an edge. `coyoteTime`
- If you press W just before you land, you jump as soon as you land. `jumpBuffer`
- You can steer left and right in the air.
- A slide lasts half a second on flat ground. `slideSeconds` `slideSpeed`
- Sliding down a ramp keeps going for the whole ramp and speeds you up. `rampSlideBoost`
- You keep that speed if you jump out of the slide.
- A slide cannot end while you are under a wall. You keep sliding until there is room to stand.
- A dive is fast and flat, and starts heading down. `diveSpeed` `diveDrop`
- One dive per jump. You can't dive in the middle of a flip.
- A dive that lands turns into a slide.
- One ride per blue wall per jump. You have to touch the ground before riding the same wall again.
- Wall ride speed. `wallRideSpeed`

**Flips**
- One press is one whole spin. `flipSeconds`
- A spin takes 0.72 seconds. A normal jump lasts 0.69 seconds. That tiny difference is why a flat jump can't land a flip.
  If you change `jumpHeight`, `gravity` or `flipSeconds`, a check tells you if flat-ground flips came back.
- Trampolines were made stronger (`trampolinePower` 1100) so there is still time to flip off them.
- Press again during a spin and a second spin starts when the first ends.
- Land in the middle of a spin and you crash. You are stuck for a moment. `crashSeconds`
- Flips only work in the air. Not while diving or wall riding.

**Trampolines**
- How hard and how far forwards they throw you. `trampolinePower` `trampolineAngle`
- Landing on one in the middle of a flip counts as a crash, but you still bounce.

**The stick figure**
- How big it is, and how low it gets when sliding or diving. `bodyWidth` `standHeight` `lowHeight`

**Level 1**
- The words that float in the level ("W to jump" and so on). They are in `design/levels/level1.js`.
- Exactly where every platform is. Claude followed your drawing but chose the distances.
- The hole in the last wall is high up, so you jump close to the wall and dive near the top of the jump.

**Level 2**
- The last wall is right on the edge of the last roof, and the finish line hangs in the air past it.
- The trampoline sits on a step at the end of roof 3, so you run off the roof and drop onto it.
- The billboard says STK PARCOR.
- The colours of the sky and the buildings.

**Levels 3 to 7**
- Claude built these from sections: one obstacle each, with a flat roof before and after.
  The order of the sections in each level was shuffled, so no two levels are the same. They get longer: 6, 7, 8, 9, then 10 sections.
- The levels are the same every time you play. That keeps best scores and best times fair.
- Every one ends with a dive through a hole into the finish, like Levels 1 and 2.
- None of them has hint words. Add some in `prompts` if you want.

**Sprinting (the parts Claude guessed)**
- Sprinting is 450 fast. Running is 300. `sprintSpeed`, and `sprintSeconds` and `sprintCooldown` for the bar.
- The bar only goes down while you are sprinting on the ground. Jump while sprinting and you keep the speed in the air for free,
  so a sprint jump goes about 310 far and a normal jump about 210.
- The bar fills whenever you are not sprinting.
- If the bar runs out it turns red and stays empty until you let go of Shift.
- The bar is full again every time you restart.
- Sprinting is not worth points.

**Levels 8 to 15: the farm (you asked for these; the details are Claude's)**
- 8 levels in the countryside at dusk: barns, cottages, silos, tractors, fences, hay rolls and hills. `scenery: 'farm'`
- Touch the grass and you go back to the start. Grass is a piece (`grass`), so you can move it or put it in a city level.
- The trampolines are cows. Land on her back and she bounces you. Flip off her and she falls over, like a trampoline.
- Crumbling platforms are hay bales here.
- They get harder: 6 sections, then 7, 8, 9, 10, 11, 12 and 13. Later levels have wider spikes, two lots of spikes in a row,
  two beams in a row, faster moving planks, and hay bales that fall after 0.3 seconds, not 0.5.
- Two new sections: a gap too wide for a normal jump (sprint, then jump), and a fan that throws you up
  before a big gap that you have to dive across.
- Level 8 has no sprint gaps or fan dives. Level 9 adds sprint gaps. Level 10 adds the fan dive. Level 15 has every piece in the game.
- Levels 8, 9 and 10 have hint words. The others have none.
- The menu now shows 5 levels at a time and slides as you move.

**Levels 16 to 20: the snowy mountains (you asked for a new place and harder combos; Claude picked the place)**
- 5 levels at night in the mountains: log cabins, icy cliffs, northern lights, falling snow. `scenery: 'snow'`
- Touch the icy water and you go back to the start. Water is a piece (`water`). It works just like grass.
- They have 8, 9, 10, 11 and 12 sections, with 3, 3, 4, 5 and 6 combos.
- A combo is two obstacles with no rest between them. There are six:
  - a beam with spikes right behind it: slide under, then jump straight out of the slide
  - a sprint gap with spikes where you land: sprint, jump, and jump again at once
  - crumbling ice, then a beam as soon as you land: jump, jump, jump, slide
  - a trampoline that throws you into a fan: hold right and ride it up to a very high ledge
  - a ramp into a huge gap: slide down for speed and jump out of the slide near the edge
  - a fan that drops you on spikes: dive at the top to fly over them
- The trampolines are hot tubs here. Land in the steaming water and it bounces you with a splash. Flip off it and it falls over, like a trampoline.
- Level 16 has hint words. The others have none.
- Combos are not worth extra points.

**New obstacles Claude invented**
- Spikes (red). Touch them and you go back to the start, the same as falling.
- Crumbling platforms (cracked slabs). They shake and fall half a second after you land. `seconds` on each one. They come back when you restart.
- Fans (a box on the roof with wind lines). Jump into the wind and it pushes you up. `power` on each one.
  It does nothing while you stand on the ground. A fan gives enough air to land a flip.
- None of these is worth points by itself.

**Menu and screens**
- W and S choose a row. A and D change it. Arrows work too. Enter plays.
- You can also click the arrows, the levels and PLAY with the mouse.
- Escape goes back to the menu while playing. That run's points are not saved.
- After a level you see your score, your time, your best of each, and anything new you unlocked.
- The clock starts when the level starts and goes back to zero if you fall or press R.
- Best time and best score are separate. They can come from different runs. Time does not change your score.

**Other**
- The key next to 1 (the ` key) shows boxes around everything solid. It helps you see why you hit something.
- No sound yet.
- No explosions, sparkles or screen shake yet. Polish is yours to design.

---

## A problem in the game right now: free points

A tester found ways to get as many points as you like without going anywhere:

- Jump, dive, land in a slide, jump, dive... The combo never ends.
- Stand in front of a blue wall and tap I over and over. 50 points each tap.
- Slide back and forth under the hanging wall. 30 points each time.

So you can unlock every piece of clothing on the first platform of Level 1.
You fixed this for trampolines (they fall after one flip) and for flips (a flat jump is too short).
The other tricks need a rule too.
Claude did not pick one, because this is a designer's decision. Some ideas:

- Each wall, blue wall and hanging wall only scores once per run.
- A dive only scores when it goes through a hole in a wall.
- Doing the same trick twice in a row is worth less each time.
- Something better that you think of.

Also on Level 2: if you flip off the trampoline and steer back onto roof 3, the trampoline is gone.
You can still get to roof 4 with a slide then a jump, but it is hard. Or press R. Is that OK?

---

## Questions to think about

These don't have right answers. They are what a game designer decides.

1. The game now shows your time and keeps your best time, but time does not change your score.
   Should it? Ideas: bonus points for beating a target time, points that tick away while the clock runs,
   a gold/silver/bronze time for each level, or clothes you can only unlock with a fast time.
   Careful: going fast and doing lots of tricks pull against each other. Which one is your game about?
2. Which trick deserves the most points, and why? Hardest? Riskiest? Coolest?
3. Right now the safest way to score is one flip per jump. Is there a reason to risk two?
4. What clothes do you really want, and what score should each one cost?
   Should the best one be nearly impossible to get?
5. What polish do you want? Sounds, dust when you land, a trail when you dive, a camera shake on a crash?
   Describe it and Claude will build it.
6. Levels 3 to 7 were shuffled by a computer. Play them. Which sections are fun and which are boring?
   A designer would now move things by hand: put spikes where you land, a fan before a billboard, a crumbling slab before a dive.
7. Should spikes, fans and crumbling slabs be worth points somehow? (A flip over spikes? A flip from a fan?)
8. Should a level be different every time you play it? Then best times would not be fair. Is that OK?
9. Sprint is 4 seconds on, 8 seconds to refill. Play Level 12. Is that too kind or too mean? When do you run out?
   You can skip a sprint gap by sliding and then jumping. Is that a clever trick or a cheat?
10. Farm levels 8 to 15 get harder by adding more of the same things. What else makes a level hard?
    Less room to land? Two things at once (spikes right after a fan)? No safe place to stop and think?
11. The snow levels have combos. Which combo is the most fun? Which one feels unfair?
    Invent a combo of your own from two pieces and say what the player has to do. Should a combo be worth bonus points?
12. Claude picked the snowy mountains. Where would YOU set the next world, and what is the thing you must not touch there?
7. The trampoline falls after a flip. Could other pieces do something like that?
   A platform that crumbles? A wall that only glows for a second?
