# STK PARCOR: the rules

This is every rule in the game.

The first part is what **you decided**. Nobody changes those without asking you.

The second part is what **Claude guessed** to fill the gaps. Those are yours to change.
Where a guess is a number, the name in `design/tuning.js` is shown `like this`.

---

## You decided

**Controls**
- A walks left. D walks right.
- W jumps.
- Space on the ground slides. You can slide down ramps.
- Space in the air dives forwards. (Jump first, then Space.)
- Shift near a wall that glows blue starts a wall ride.
- Right Arrow in the air is a front flip. Left Arrow is a back flip.
- R restarts the level.

**The game**
- You are trying to get as many points in a level as you can.
- If you fall, you go back to the start of the level.
- A higher score unlocks more clothes for the stick figure.
- You have to finish a level before the next one opens. Levels go in order.
- You dress the stick figure in the menu: head, body and legs.

**Wall rides**
- A blue wall is a flat panel behind you, like a billboard. Press Shift in front of it.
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

**Menu and screens**
- W and S choose a row. A and D change it. Enter or Space plays.
- You can also click the arrows, the levels and PLAY with the mouse.
- Escape goes back to the menu while playing. That run's points are not saved.
- After a level you see your score, your best, and anything new you unlocked.

**Other**
- The key next to 1 (the ` key) shows boxes around everything solid. It helps you see why you hit something.
- No sound yet.
- No explosions, sparkles or screen shake yet. Polish is yours to design.

---

## A problem in the game right now: free points

A tester found ways to get as many points as you like without going anywhere:

- Stand at the start. Jump, flip, land. Do it again. 100 points every time, forever.
- Jump, dive, land in a slide, jump, dive... The combo never ends.
- Stand in front of a blue wall and tap Shift over and over. 50 points each tap.
- Slide back and forth under the hanging wall. 30 points each time.

So you can unlock every piece of clothing on the first platform of Level 1.
You fixed this for trampolines (they fall after one flip). The other tricks need a rule too.
Claude did not pick one, because this is a designer's decision. Some ideas:

- Each wall, blue wall and hanging wall only scores once per run.
- A flip only scores off a trampoline, or only if the jump was long or high enough.
- A dive only scores when it goes through a hole in a wall.
- Doing the same trick twice in a row is worth less each time.
- Something better that you think of.

Also on Level 2: if you flip off the trampoline and steer back onto roof 3, the trampoline is gone.
You can still get to roof 4 with a slide then a jump, but it is hard. Or press R. Is that OK?

---

## Questions to think about

These don't have right answers. They are what a game designer decides.

1. Should finishing FAST be worth anything? Right now speed doesn't matter. Should it?
2. Which trick deserves the most points, and why? Hardest? Riskiest? Coolest?
3. Right now the safest way to score is one flip per jump. Is there a reason to risk two?
4. What clothes do you really want, and what score should each one cost?
   Should the best one be nearly impossible to get?
5. What polish do you want? Sounds, dust when you land, a trail when you dive, a camera shake on a crash?
   Describe it and Claude will build it.
6. What is the NEW idea in Level 3? Every good level teaches or tests something new.
7. The trampoline falls after a flip. Could other pieces do something like that?
   A platform that crumbles? A wall that only glows for a second?
