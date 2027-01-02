---
id: coding.making-things-move.bouncing-ball
title: "A bouncing ball"
summary: "Add gravity to a velocity each frame, bounce off the floor, and lose some speed at every bounce."
level: 3
tags: [coding, javascript, p5js, physics, simulation]
track: coding
unit: making-things-move
prerequisites: [coding.making-things-move.animation, physics.motion.speeding-up]
sims: [bouncing-ball]
sources:
  - { title: "p5.js reference, draw()", url: "https://p5js.org/reference/p5/draw/", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "OpenStax College Physics 2e, 2.7 Falling Objects", url: "https://openstax.org/books/college-physics-2e/pages/2-7-falling-objects", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - update a velocity (speed with a direction) with gravity, then a position with the velocity
> - bounce a ball and make each bounce lower
> - turn real gravity, in meters and seconds, into pixels and frames

## From earlier lessons

- From [Animation](./02-animation.md), unit 7: an animation is a row of still pictures, each drawn a little differently.
- From [Speeding up: acceleration and the constant-acceleration equations](../../physics/01-motion/03-speeding-up.md), unit 2 of Physics: acceleration is how fast velocity changes, not how fast something is going.

Before you go on: a cart starts at rest and gains 3 m/s every second. How fast is it after 2 seconds?

<details><summary>Answer</summary>

6 m/s. Its velocity changes by 3 m/s in each second. If that was new, open the second lesson above, then come back.

</details>

## Start here

You hold a ball out and let go. Which way does it go? You already know this one: down.

Drop a ball from shoulder height. Is it moving at the same speed near your shoulder and near the floor? Does it come back to your hand?

## The common wrong idea

"Gravity gives a falling ball a speed."

It feels right because a falling ball is moving, so it seems gravity just hands it one speed.

Gravity **changes** the speed, by the same amount every moment. The ball starts at zero and gets faster and faster. So the code needs two updates, not one.

## The idea

A falling ball's velocity keeps changing, by the same amount in each equal step of time. That change of velocity is its **acceleration**. Near the ground, when air resistance is small, it is the same for every ball: gravity's acceleration.

So the program keeps two numbers: where the ball is (`y`) and its velocity (`vy`). A **frame** is one still picture, and `draw` runs once for each.

Predict: `vy` starts at 0 and grows by 0.5 each frame. What is `vy` after 4 frames? Does the ball move the same distance in each of them?

<details><summary>Answer</summary>

`vy` is 2. No: it moves 0.5, then 1, then 1.5, then 2, because it moves by the velocity it has in that frame.

</details>

```javascript
let y = 50;
let vy = 0;
const gravity = 0.5;
const bounce = 0.8;
const r = 20;

function setup() {
  createCanvas(400, 400);
}

function draw() {
  background(220);
  vy = vy + gravity;
  y = y + vy;
  if (y > height - r) {
    y = height - r;
    vy = -vy * bounce;
  }
  circle(200, y, 2 * r);
}
```

`const` makes a name whose value never changes, and `height` is the height of the canvas, 400 here. On the canvas `y` grows downward, so a positive `vy` means moving down and a positive `gravity` means the acceleration points down.

Each frame:

1. Acceleration changes the velocity: `vy = vy + gravity`.
2. Velocity changes the position: `y = y + vy`.
3. Below the floor? Put the ball back on it, flip the velocity, and keep 80 percent of the speed.

Why lose speed at a bounce? The ball and floor squash and spring back. Part of the motion's energy ends up as heat and sound, so the ball leaves slower than it came. `bounce` says how much speed is left.

A ball that also moves sideways has a second velocity, `vx`, added to `x` each frame. At a side wall the code flips it with `vx = -vx;`. Gravity leaves `vx` alone.

### Real gravity, in pixels and frames

Near the ground, gravity's acceleration is about 9.8 meters per second, every second. Say 100 pixels stand for 1 meter and there are 60 frames a second. Change one unit at a time.

1. Meters to pixels: 9.8 m/s every second × 100 = 980 pixels per second, every second.
2. How much does the velocity change in one frame? A frame is 1/60 of a second, so 980 ÷ 60 ≈ 16.3 pixels per second.
3. The program counts velocity in pixels per **frame**, so divide by 60 again: 16.3 ÷ 60 ≈ 0.272.

We divide by 60 twice because time appears twice: once in "velocity" and once in "every second".

$$9.8 \times 100 / (60 \times 60) \approx 0.272$$

So `const gravity = 0.272;` is Earth at that scale.

## Play with it

[![Bouncing ball simulation](../../../sims/bouncing-ball/preview.png)](../../../sims/bouncing-ball/index.html)

Open the sim: [Bouncing ball](../../../sims/bouncing-ball/index.html)

The sim measures height from the floor, so there gravity subtracts from the velocity.

Try this:
1. Press "One frame" several times. How much does the velocity change each frame?
2. Compare Moon and Earth gravity from the same height. Predict which ball lands first.
3. Set bounciness to 1. A perfect ball would return to the same height. Does this one? It doesn't quite. Moving one frame at a time only comes close to real motion. Try 10 and then 120 frames a second. Which comes closer?

## Worked example

Trace the first frames with `gravity = 0.5`, starting at y 100 with `vy = 0`.

| Frame | vy | y |
|---|---|---|
| start | 0 | 100 |
| 1 | 0.5 | 100.5 |
| 2 | 1 | 101.5 |
| 3 | 1.5 | 103 |
| 4 | 2 | 105 |

The velocity grows by the same 0.5. The gaps between positions grow: 0.5, 1, 1.5, 2.

Now a bounce. The floor for the center is `height - r`, which is 380. The ball is at y 375 with `vy = 9.5` and `bounce = 0.8`.

1. Gravity first: `vy` = 9.5 + 0.5 = 10.
2. Then position: y = 375 + 10 = 385. That is below the floor.
3. Put the ball back on the floor: y = 380.
4. Flip the velocity and keep 80 percent: `vy` = −10 × 0.8 = −8.
5. Next frame: `vy` = −8 + 0.5 = −7.5 and y = 372.5. The ball is going up.

## Your turn (faded example)

The ball hits the floor moving at `vy = 18` with `bounce = 0.8`. What is `vy` right after? What is it one frame later with `gravity = 0.5`, and which way is the ball going?

<details><summary>Answer</summary>

After the bounce, `vy = -18 * 0.8 = -14.4`. One frame later, −14.4 + 0.5 = −13.9. It is negative, so the ball goes up, slowing by 0.5 each frame until it turns.

</details>

A case you haven't seen: your picture uses 200 pixels for a meter and runs at 30 frames a second. What `gravity` is Earth?

<details><summary>Answer</summary>

9.8 × 200 = 1960, then 1960 ÷ (30 × 30) ≈ 2.18. Each frame lasts twice as long as at 60 frames, and that counts twice.

</details>

## Say why

Why does the program need two updates each frame, and why is the gap between the ball's positions not the same every time? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Gravity is an acceleration: it changes the velocity, not the position.
- `vy = vy + gravity` makes that change, and `y = y + vy` moves the ball by the velocity it now has.
- The velocity is different in each frame, so the distance moved in each frame is different too.

</details>

## Practice

1. With gravity 0.5 and a start from rest, what is `vy` after 10 frames?
2. From rest at y 100, what are y on frames 5 and 6?
3. A ball hits at speed 20 with `bounce = 0.5`. What speed does it leave with? What about after the next landing, if it lands at the speed it left with?
4. At 50 pixels per meter and 60 frames a second, what `gravity` matches 9.8 meters per second each second?
5. Add sideways motion so the ball also bounces off both side walls. Which lines do you add?

<details><summary>Answer</summary>

1. 10 × 0.5 = 5.
2. Frame 5 adds 2.5 to 105, giving 107.5. Frame 6 adds 3, giving 110.5.
3. 10, then 5.
4. 9.8 × 50 = 490 pixels per second each second. 490 / 3600 is about 0.136.
5. Add `let x = 200;` and `let vx = 3;` at the top. In `draw`, replace the old `circle` line with:

```text
  x = x + vx;
  if (x > width - r || x < r) {
    vx = -vx;
  }
  circle(x, y, 2 * r);
```

Gravity does not touch `vx`. It pulls only down.

</details>

## Check yourself

1. What does gravity change in this program?
2. Why set `y = height - r` at a bounce?
3. What does a `bounce` of 0.8 mean?

<details><summary>Answer</summary>

1. The velocity, which then changes the position.
2. So the ball doesn't sink into the floor and get stuck flipping back and forth.
3. The ball leaves with 80 percent of the speed it arrived with.

</details>

## Try it outside the lesson

Today, drop a ball and watch how high it comes after each bounce.

**Worth keeping:** gravity changes the speed, and the speed changes the position.

## Where this goes next

- [Lists](../08-lists-and-text/01-lists.md): back in Python, one name that holds many values.
- [Physics](../../physics/index.md): the same two updates describe motion with any acceleration.
- [Speeding up: acceleration](../../physics/01-motion/03-speeding-up.md)

## Sources and credits

The sketches, traces, and simulation are original. Listed in the front matter and in [Credits](../../../credits.md).
