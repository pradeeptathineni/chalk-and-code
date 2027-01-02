---
id: coding.drawing-and-games.draw-with-the-turtle
title: "Draw with the turtle"
summary: "Steer a pen with forward and left, repeat with a loop to make shapes, and add color and fill."
level: 2
tags: [coding, python, turtle, drawing, loops]
track: coding
unit: drawing-and-games
prerequisites: [coding.loops-and-patterns.drawing-shapes, coding.from-blocks-to-python.for-and-while, coding.when-things-go-wrong.hunting-bugs]
sims: [code-pad]
sources:
  - { title: "Python Standard Library, turtle", url: "https://docs.python.org/3/library/turtle.html", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - draw lines and turns with `forward`, `left`, and `right`
> - draw a closed shape with a loop
> - set pen color and width, and fill a shape

## From earlier lessons

- From [Drawing shapes with loops](../02-loops-and-patterns/03-drawing-shapes.md), unit 2: a turn is measured from the way you already face.
- From [for and while](../05-from-blocks-to-python/04-for-and-while.md), unit 5: `for i in range(n)` runs n times.
- From [Hunting bugs](../10-when-things-go-wrong/03-hunting-bugs.md), unit 10: say what should happen, then look for the first place where it does not.

To draw a square, how many degrees do you turn at each corner?

<details><summary>Answer</summary>

90.

</details>

## Start here

You face a door and turn all the way around, one full turn. What are you facing now? You already know this one: the door.

Now try it on your feet, or picture it. Walk forward three steps. Turn left a quarter turn. Do that four times.

You are back where you started, facing the way you began, and you have walked a square. You didn't need to know where the corners were. You only needed two instructions and a count. That is how the turtle draws.

## The common wrong idea

"To draw a triangle, turn by the angle inside the corner: 60."

It feels right because a triangle with equal sides has 60 in each corner. The turtle turns by how far it **swings away from straight ahead**, which is the outside angle: 120 for the triangle. Walk it: at each corner of a triangle you turn well past a quarter turn. Going once round a shape whose sides don't cross, the turns add up to one full turn, 360, because you end up facing the way you started.

## The idea

```python
import turtle

pen = turtle.Turtle()
pen.forward(100)
pen.left(90)
pen.forward(100)
```

`import turtle` brings in the drawing tool. `turtle.Turtle()` makes a pen, and `pen =` gives it a name. The pen starts in the middle of the board, facing right, with its tip down. `forward(100)` moves it 100 steps and leaves a line. `left(90)` turns it a quarter turn to its own left. It does not move.

| Command | What it does |
|---|---|
| `pen.forward(n)`, `pen.backward(n)` | move n steps |
| `pen.left(a)`, `pen.right(a)` | turn by a degrees |
| `pen.penup()`, `pen.pendown()` | lift the tip to move without drawing; put it back |
| `pen.pensize(n)` | line width |
| `pen.color("red")` | pen color; many color names work, such as `"navy"`, `"gold"`, `"tomato"` |
| `pen.begin_fill()` … `pen.end_fill()` | fill the shape drawn between them |
| `pen.circle(r)` | a circle of radius r |

A square is the same two commands four times, so use a loop:

```python
import turtle

pen = turtle.Turtle()
pen.color("navy", "gold")
pen.begin_fill()
for side in range(4):
    pen.forward(100)
    pen.left(90)
pen.end_fill()
```

`color` with two names sets the line color and the fill color. Everything drawn between `begin_fill` and `end_fill` is filled when the shape is done.

On a computer, add `turtle.done()` as the last line. It keeps the drawing's window open until you close it. The code pad accepts that line too.

## Play with it

[![Code pad simulation, first drawing](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=turtle)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=turtle)

Try this:
1. Run it. Two sides of a square appear on the drawing board.
2. Replace the four movement lines with a loop that draws all four sides.
3. Press **Step** and watch the pen take each instruction.
4. Give it a color and fill it. Press **Check my work**. Then press **Save picture** to keep your drawing.

## Worked example

A five-pointed star. At each point the pen turns 144.

```python
import turtle

pen = turtle.Turtle()
pen.pensize(2)
pen.color("darkorange", "gold")
pen.begin_fill()
for point in range(5):
    pen.forward(150)
    pen.right(144)
pen.end_fill()
```

1. Five lines and five turns, so `range(5)`.
2. Why 144? The pen goes round **twice** on its way back to the start: 2 × 360 ÷ 5 is 144. Try 5 turns of 72 and you get a pentagon, once round.
3. The fill goes between `begin_fill` and `end_fill`, wrapped round the whole loop.

## Your turn (faded example)

Finish the program so it draws a triangle with equal sides.

```text
import turtle

pen = turtle.Turtle()
for side in range(______):
    pen.forward(120)
    pen.left(______)
```

<details><summary>Answer</summary>

```python
import turtle

pen = turtle.Turtle()
for side in range(3):
    pen.forward(120)
    pen.left(120)
```

Three sides, and three turns of 120 make 360.

</details>

## Say why

Why does the turtle turn 120 degrees, not 60, to draw a triangle? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- It turns by how far it swings from straight ahead, the outside angle.
- Three equal turns must add to 360.

</details>

## Practice

1. How far does the pen turn at each corner of a shape with six equal sides? With eight?
2. Draw a hexagon. Then change two numbers to make it an octagon.
3. Draw two squares side by side with a gap between them. You will need `penup` and `pendown`.
4. What does this draw? Predict first, then run it.

```python
import turtle

pen = turtle.Turtle()
for step in range(36):
    pen.forward(15)
    pen.left(10)
```

5. Draw a house: a square with a triangle on top, in two colors.

<details><summary>Answer</summary>

1. 360 ÷ 6 is 60. 360 ÷ 8 is 45.
2. Six sides of 60, then eight sides of 45:

```python
import turtle

pen = turtle.Turtle()
for side in range(6):
    pen.forward(80)
    pen.left(60)
```

3. Lift the pen to cross the gap:

```python
import turtle

pen = turtle.Turtle()
for square in range(2):
    for side in range(4):
        pen.forward(60)
        pen.left(90)
    pen.penup()
    pen.forward(90)
    pen.pendown()
```

4. Something very close to a circle: 36 short lines with 36 turns of 10, which is 360. A circle on a screen is a shape with so many sides you can't see them.
5. One way. The pen finishes the square at the bottom left facing right, so it climbs the left side first:

```python
import turtle

pen = turtle.Turtle()
pen.color("brown")
for side in range(4):
    pen.forward(100)
    pen.left(90)
pen.left(90)
pen.forward(100)
pen.right(90)
pen.color("red")
for side in range(3):
    pen.forward(100)
    pen.left(120)
```

</details>

## Check yourself

1. What do the turns of any closed shape drawn once round add up to?
2. Which command moves the pen without drawing?
3. Where do `begin_fill` and `end_fill` go?

<details><summary>Answer</summary>

1. 360.
2. `penup()`, then move, then `pendown()`.
3. Before and after the commands that draw the shape.

</details>

## Try it outside the lesson

Today, trace a triangle on a table with your finger and notice how far you swing round at each corner.

**Worth keeping:** the turtle turns by how far it swings from straight ahead, and once round a shape adds up to 360.

## Where this goes next

- [Functions that draw](./02-functions-that-draw.md)

## Sources and credits

The programs and the exercises are original. Turtle drawing comes from the Logo language, made for children in the 1960s. Listed in the front matter and in [Credits](../../../credits.md).
