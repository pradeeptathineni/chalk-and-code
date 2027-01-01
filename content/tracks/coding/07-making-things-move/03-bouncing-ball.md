---
id: coding.making-things-move.bouncing-ball
title: "A bouncing ball"
summary: "Add gravity to a velocity each frame, bounce off the floor, and lose some speed at every bounce."
level: 3
tags: [coding, javascript, p5js, physics, simulation]
track: coding
unit: making-things-move
prerequisites: [coding.making-things-move.animation]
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

## Start here

You hold a ball out and let go. Which way does it go? You already know this one: down.

Drop a ball from shoulder height. Is it moving at the same speed near your shoulder and near the floor? Does it come back to your hand?

## The common wrong idea

"Gravity gives a falling ball a speed."

It feels right because a falling ball is moving, so it seems gravity just hands it one speed.

Gravity **changes** the speed, by the same amount every moment. The ball starts at zero and gets faster and faster. So the code needs two updates, not one.

## The idea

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

`const` makes a name whose value never changes, and `height` is the height of the canvas, 400 here. `vy` is the up-and-down velocity. A ball that also moves sideways has a second one, `vx`, added to `x` each frame. At a side wall the code flips it with `vx = -vx;`.

Each frame:

1. Gravity changes the velocity `vy`. Positive means downward here.
2. The velocity changes the position `y`.
3. Below the floor? Put the ball back on it, flip the velocity, and keep 80 percent of the speed.

### Real gravity

Near the ground, gravity adds about 9.8 meters per second to the speed every second, when air resistance is small. Say 100 pixels stand for 1 meter and there are 60 frames a second. Then:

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
