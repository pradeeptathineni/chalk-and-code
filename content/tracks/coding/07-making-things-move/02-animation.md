---
id: coding.making-things-move.animation
title: "Animation"
summary: "Move a shape by changing a variable each frame and turn it around at the edges."
level: 2
tags: [coding, javascript, p5js, animation]
track: coding
unit: making-things-move
prerequisites: [coding.making-things-move.drawing-with-code, coding.from-blocks-to-python.if, coding.from-blocks-to-python.variables]
sims: []
sources:
  - { title: "p5.js reference, draw()", url: "https://p5js.org/reference/p5/draw/", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - explain what a frame is
> - move a shape with a position and a speed
> - make it turn back at a wall

## From earlier lessons

- From [Drawing with code](./01-drawing-with-code.md), unit 7: x counts to the right and y counts down, both from the top left corner.
- From [Decisions in Python](../05-from-blocks-to-python/03-if.md), unit 5: an if runs its lines only when its condition is true.
- From [Variables and input](../05-from-blocks-to-python/02-variables.md), unit 5: a name keeps its value until you store another.

A ball is at y = 10. You add 5 to y. Does it move up or down?

<details><summary>Answer</summary>

Down.

</details>

## Start here

A flip book has a ball on each page, drawn a little higher than on the page before. You flip through it. Which way does the ball seem to go? You already know this one: up.

To make your own, draw a dot in the corner of each page of a small notepad, each a little farther along. Flip the pages. What moves?

## The common wrong idea

"The computer slides the circle across the screen."

It feels right because your eyes see one circle moving smoothly.

Nothing slides. `draw` paints a new picture about 60 times a second, each with the circle somewhere slightly different. Each picture is a **frame**.

## The idea

Keep the position in a variable **outside** `draw`, so it survives from one frame to the next.

```javascript
let x = 20;
let speed = 3;

function setup() {
  createCanvas(400, 200);
}

function draw() {
  background(220);
  x = x + speed;
  if (x > 380 || x < 20) {
    speed = -speed;
  }
  circle(x, 100, 40);
}
```

- `x = x + speed` moves it a bit each frame.
- `||` means "or", and `&&` means "and".
- `speed = -speed` turns 3 into −3, so it heads back. The radius is 20, so 20 and 380 are where the edge touches a wall.
- `background` paints over the last frame.

## Play with it

Run the sketch.

Try this:
1. Set `speed` to 10, then 1.
2. Delete the `background` line, or move it into `setup`. Predict the picture.
3. Move `let x = 20;` inside `draw`. Why does the circle stand still?

## Worked example

When does the circle first turn around?

1. After n frames, x = 20 + 3n.
2. It turns when x > 380. That needs 3n > 360, so n > 120.
3. Frame 121 gives x = 383, and speed becomes −3.
4. At about 60 frames a second, 121 frames take about 2 seconds.

It goes 3 past the line before turning. That is too small to see.

## Your turn (faded example)

Add up and down movement to make the circle drift like a screen saver. Fill the blanks for a 400 by 200 canvas.

```text
let y = 100;
let ySpeed = 2;

  // inside draw
  y = y + ______;
  if (y > ______ || y < ______) {
    ySpeed = ______;
  }
  circle(x, y, 40);
```

Then find when it first turns up or down. After n frames, y = ______. It turns on frame ______.

<details><summary>Answer</summary>

```text
  y = y + ySpeed;
  if (y > 180 || y < 20) {
    ySpeed = -ySpeed;
  }
```

The limits are one radius in from the top (20) and bottom (200 − 20 = 180).

After n frames, y = 100 + 2n. It turns when y > 180, so n > 40. That is frame 41, where y is 182.

</details>

## Say why

Why must the ball's position be made outside draw()? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- draw() runs again for every picture.
- A value made inside it would start over each time.

</details>

## Practice

1. x starts at 0 and speed is 5. Where is x after 60 frames?
2. About how long does a speed of 4 take to cross 480 pixels at 60 frames a second?
3. A circle of diameter 30 moves on a 600 wide canvas. Give the two turning limits.
4. Start at x 20 with speed 3 as above. Where is the circle on frame 130?
5. Make the circle change color each time it hits a wall. What do you add?

<details><summary>Answer</summary>

1. 5 × 60 = 300.
2. 480 ÷ 4 = 120 frames, about 2 seconds.
3. The radius is 15, so 15 and 585.
4. It reaches 383 on frame 121, then goes back 9 more frames: 383 − 27 = 356.
5. A variable such as `let shade = 0;` outside `draw`. Inside the `if`, add `shade = random(255);`. Before `circle`, add `fill(shade, 100, 200);`.

</details>

## Check yourself

1. What is a frame?
2. Why must `x` be declared outside `draw`?
3. What does changing the sign of the speed do?

<details><summary>Answer</summary>

1. One complete picture.
2. So it keeps its value between frames.
3. It reverses the direction.

</details>

## Try it outside the lesson

Today, draw a dot on five pages of a small notepad, moved by the same step each time, and flip them.

**Worth keeping:** an animation is a row of still pictures, each drawn a little differently.

## Where this goes next

- [A bouncing ball](./03-bouncing-ball.md)

## Sources and credits

The sketches and exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
