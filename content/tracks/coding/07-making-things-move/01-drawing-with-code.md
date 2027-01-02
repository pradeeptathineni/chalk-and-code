---
id: coding.making-things-move.drawing-with-code
title: "Drawing with code"
summary: "Place shapes on a p5.js canvas using x and y, color them, and draw a row with a loop."
level: 2
tags: [coding, javascript, p5js, coordinates]
track: coding
unit: making-things-move
prerequisites: [coding.functions-and-tools.inputs-and-outputs, coding.from-blocks-to-python.for-and-while, coding.functions-and-tools.naming-steps, math.graphs-and-functions.the-coordinate-plane]
sims: [canvas-shapes]
sources:
  - { title: "p5.js reference, circle()", url: "https://p5js.org/reference/p5/circle/", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "p5.js reference, createCanvas()", url: "https://p5js.org/reference/p5/createCanvas/", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - find a point on the canvas (the drawing area on the screen) from its x and y
> - draw circles and rectangles and choose their color
> - use a loop to draw a row of shapes

## From earlier lessons

- From [Inputs and outputs](../06-functions-and-your-own-tools/02-inputs-and-outputs.md), unit 6: a function gets values through its parameters.
- From [for and while](../05-from-blocks-to-python/04-for-and-while.md), unit 5: `for i in range(n)` counts i from 0.
- From [Naming a set of steps](../06-functions-and-your-own-tools/01-naming-steps.md), unit 6: `def` saves the steps, and a call runs them.
- From [The coordinate plane](../../math/08-graphs-and-functions/01-the-coordinate-plane.md), unit 8 of Math: a point is named across first, then up.

What values does i take in range(3)?

<details><summary>Answer</summary>

0, 1, and 2.

</details>

## Start here

Your seat is in row 3, and it is the fourth one from the left. How many numbers do you need to find it? You already know this one: two, one for the row and one for the place in the row.

A computer screen finds a spot with two numbers too.

On a math graph, which way do you move as y gets bigger? Guess whether a computer screen agrees, then test it below.

## The common wrong idea

"A bigger y is higher up."

It feels right because on a math graph, a bigger y is higher.

On the canvas, `(0, 0)` is the **top left** corner. x grows to the right and y grows **downward**. This is also unlike Scratch, where 0, 0 is the middle and y grows up.

## The idea

This unit is written in **JavaScript**, the language every web page runs, with a drawing library called p5.js. The ideas are the ones you used in Python. The writing differs in four places.

| Python | JavaScript |
|---|---|
| `def draw():` starts a function | `function draw() {` starts one, and `}` ends it |
| indentation marks the inside of a block | curly brackets `{ }` mark it, and the indentation is only for the reader |
| an instruction ends where the line ends | an instruction ends with `;` |
| `x = 20` makes a name | `let x = 20;` makes it the first time, and `x = 21;` changes it later |

```javascript
function setup() {
  createCanvas(400, 300);
}

function draw() {
  background(220);
  fill(255, 204, 0);
  circle(200, 100, 80);
  fill(40, 110, 200);
  rect(50, 200, 300, 40);
}
```

- `setup` runs once. It makes a canvas 400 wide and 300 tall, counted in **pixels**, the tiny dots that make up the screen.
- `background(220)` paints the whole canvas light gray.
- `draw` runs over and over. The next lesson uses that.
- `circle(x, y, d)`: center and **diameter**, the distance straight across. The **radius** is half of that, from the center to the edge.
- `rect(x, y, w, h)`: **top left** corner, width, and height.
- `fill(red, green, blue)`: each from 0 to 255. It stays until you change it.

Later shapes cover earlier ones, like paint.

## Play with it

[![Shapes on the canvas simulation](../../../sims/canvas-shapes/preview.png)](../../../sims/canvas-shapes/index.html)

Open the sim: [Shapes on the canvas](../../../sims/canvas-shapes/index.html)

Move the shapes and watch the code follow.

1. Drag the circle to the bottom. Which number grew?
2. Drag the rectangle so its first two numbers read 0, 0. Where is it?
3. Overlap the shapes, then swap the order of the lines.

[![Shapes on the canvas simulation](../../../sims/canvas-shapes/preview.png)](../../../sims/canvas-shapes/index.html)

Open the sim: [Shapes on the canvas](../../../sims/canvas-shapes/index.html)

Move the shapes and watch the code follow.

1. Drag the circle to the bottom. Which number grew?
2. Drag the rectangle so its first two numbers read 0, 0. Where is it?
3. Overlap the shapes, then swap the order of the lines.

This code is JavaScript with the p5.js library. Open the [p5.js editor](https://editor.p5js.org), replace the code there with the sketch above, and press the play button.

Try this:
1. Change the circle to `circle(200, 250, 80)`. Predict first. Why is part of it hidden or on top?
2. Keep `circle(200, 250, 80)`. Move the yellow fill line and the circle line together below the rect line. What is in front now?
3. Add `print(mouseX, mouseY);` inside `draw`. Point at each corner and read the numbers.

On paper: on squared paper, put 0, 0 at the top left and number both ways. Draw `rect(2, 1, 4, 3)` in squares.

## Worked example

Draw five dots in a row, 60 apart, starting at x 80.

`for (let i = 0; i < 5; i++)` is the JavaScript way to write Python's `for i in range(5):`. It repeats the lines inside `{ }` with `i` equal to 0, 1, 2, 3, and 4.

```javascript
function setup() {
  createCanvas(400, 300);
}

function draw() {
  background(220);
  for (let i = 0; i < 5; i++) {
    circle(80 + 60 * i, 150, 40);
  }
}
```

| i | x = 80 + 60 × i |
|---|---|
| 0 | 80 |
| 1 | 140 |
| 2 | 200 |
| 3 | 260 |
| 4 | 320 |

The counter picks the place. Dots are 40 wide and 60 apart, so there is a gap of 20.

## Your turn (faded example)

Draw four squares 50 wide, going **down** from y 20, with a gap of 10, at x 30. Finish the line.

```text
for (let i = 0; i < 4; i++) {
  rect(30, ______, 50, 50);
}
```

<details><summary>Answer</summary>

```text
  rect(30, 20 + 60 * i, 50, 50);
```

Each step is one square plus one gap, 50 + 10 = 60. The tops are 20, 80, 140, and 200.

</details>

## Say why

Why does a bigger y put a shape lower on this screen? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- y is counted down from the top left corner.
- This is the other way up from a math graph.

</details>

## Practice

1. On a 400 by 300 canvas, where is the bottom right corner?
2. Write the line for a circle of diameter 100 in the exact middle of a 400 by 300 canvas.
3. A circle has center (50, 50) and diameter 40. What is its right-most x?
4. `rect(100, 80, 60, 40)`: give its center.
5. Draw a house: a square, a roof with `triangle(x1, y1, x2, y2, x3, y3)`, and a door. Give the numbers.

<details><summary>Answer</summary>

1. (400, 300).
2. `circle(200, 150, 100);`
3. The radius is 20, so 50 + 20 = 70.
4. Half the width and height from the corner: (130, 100).
5. One answer: `rect(150, 150, 100, 100);` for the walls, `triangle(150, 150, 250, 150, 200, 90);` for the roof, and `rect(185, 200, 30, 50);` for the door. The roof's top has a smaller y than its base because up means less y.

</details>

## Check yourself

1. Where is (0, 0)?
2. What is the third number in `circle`?
3. Which function runs only once?

<details><summary>Answer</summary>

1. The top left corner.
2. The diameter.
3. `setup`.

</details>

## Try it outside the lesson

Today, on squared paper, put 0, 0 at the top left and mark three points, counting across first and then down.

**Worth keeping:** x counts to the right and y counts down, both from the top left corner.

## Where this goes next

- [Animation](./02-animation.md)

## Sources and credits

The sketches and exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
