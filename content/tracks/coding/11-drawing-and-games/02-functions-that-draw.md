---
id: coding.drawing-and-games.functions-that-draw
title: "Functions that draw"
summary: "Wrap a shape in a function with inputs, place shapes anywhere with goto, and build pictures and patterns out of your own commands."
level: 2
tags: [coding, python, turtle, functions, coordinates]
track: coding
unit: drawing-and-games
prerequisites: [coding.drawing-and-games.draw-with-the-turtle, coding.functions-and-tools.inputs-and-outputs, coding.loops-and-patterns.drawing-shapes]
sims: [code-pad]
sources:
  - { title: "Python Standard Library, turtle", url: "https://docs.python.org/3/library/turtle.html", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - write a function that draws a shape of any size
> - move the pen to a point with `goto(x, y)`
> - build a picture from functions that call other functions

## From earlier lessons

- From [Draw with the turtle](./01-draw-with-the-turtle.md), unit 11: once round a shape, the turns add up to 360.
- From [Inputs and outputs](../06-functions-and-your-own-tools/02-inputs-and-outputs.md), unit 6: a function gets values through its parameters.
- From [Drawing shapes with loops](../02-loops-and-patterns/03-drawing-shapes.md), unit 2: x counts across and y counts up on the stage.

How far do you turn at each corner of a six sided shape?

<details><summary>Answer</summary>

60 degrees.

</details>

## Start here

You draw a small square and then a large one. What changed, the number of sides or their length? You already know this one: the length.

You can draw a square, a triangle, and a hexagon. Each took its own loop with its own numbers. Look at the three loops side by side: only two numbers change, how many sides and how long. When only the numbers change, the loop wants to be a function, and the numbers want to be its inputs.

## The common wrong idea

"A function is for working out an answer, so a drawing function has nothing to return."

It feels right because the functions you have written mostly ended in `return`. A function is a named set of steps. Some work out a value and return it. Others **do** something: print, draw, move. A drawing function is one of those. `polygon(6, 50)` returns nothing, and that is fine, because the hexagon on the board is the point.

## The idea

One function, two inputs, every regular shape:

```python
import turtle

pen = turtle.Turtle()

def polygon(sides, size):
    for side in range(sides):
        pen.forward(size)
        pen.left(360 / sides)

polygon(3, 80)
polygon(4, 80)
polygon(6, 80)
```

The turn is `360 / sides`, the rule from the last lesson written once, where it can't be mistyped again.

**Placing shapes.** The board is a grid. The middle is (0, 0). x runs from about -200 on the left to 200 on the right, and y from about -200 at the bottom to 200 at the top. `pen.goto(x, y)` moves straight to a point, drawing if the tip is down.

```python
import turtle

pen = turtle.Turtle()

def jump(x, y):
    pen.penup()
    pen.goto(x, y)
    pen.pendown()

def square(size):
    for side in range(4):
        pen.forward(size)
        pen.left(90)

jump(-150, 100)
square(40)
jump(50, -80)
square(90)
```

`jump` is a function you will write in every drawing program: lift, move, lower.

**Functions built from functions.** Once `square` and `jump` exist they are commands in your own language, and bigger commands can be made from them. A row of windows is a loop of squares. A street is a loop of houses, and a house is a square, a triangle, and a door. Each level only has to think about the level just below it.

Useful extras: `pen.speed(0)` draws as fast as it can, `pen.hideturtle()` hides the arrow, `pen.setheading(0)` points the pen right again whatever it was doing, and `pen.dot(size, "color")` leaves a round dot.

## Play with it

[![Code pad simulation, one function for every shape](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=shapes)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=shapes)

Try this:
1. Run it. The triangle doesn't close. Why not? Read `turn_for`.
2. Fix `turn_for` so it works for any number of sides.
3. Draw a triangle, a square, and a hexagon with `polygon`, each in its own color. Press **Check my work**.
4. Try `polygon(60, 6)`. What shape is that, nearly?

## Worked example

A flower: one petal function, called in a loop while the pen turns.

```python
import turtle

pen = turtle.Turtle()
pen.speed(0)

def petal(size):
    for half in range(2):
        pen.circle(size, 60)
        pen.left(120)

def flower(petals, size):
    for n in range(petals):
        petal(size)
        pen.left(360 / petals)

pen.color("purple")
flower(12, 100)
pen.hideturtle()
```

1. `pen.circle(size, 60)` draws part of a circle: an arc that turns through 60. Two arcs with a turn of 120 after each make a leaf shape and leave the pen where it started, facing the same way.
2. That last fact matters. A drawing function that **ends where it began** can be repeated and combined without surprises.
3. `flower` knows nothing about arcs. It draws a petal, turns a little, and repeats. Change `12` to `5` or `30` and the same code makes a different flower.

## Your turn (faded example)

Finish `row_of_squares` so it draws `count` squares in a row with a gap between them.

```text
import turtle

pen = turtle.Turtle()

def square(size):
    for side in range(4):
        pen.forward(size)
        pen.left(90)

def row_of_squares(count, size):
    for n in range(______):
        square(______)
        pen.penup()
        pen.forward(size + 10)
        pen.______()

row_of_squares(4, 30)
```

<details><summary>Answer</summary>

```python
import turtle

pen = turtle.Turtle()

def square(size):
    for side in range(4):
        pen.forward(size)
        pen.left(90)

def row_of_squares(count, size):
    for n in range(count):
        square(size)
        pen.penup()
        pen.forward(size + 10)
        pen.pendown()

row_of_squares(4, 30)
```

`square` ends where it began, so moving on by `size + 10` leaves a gap of 10 every time.

</details>

## Say why

Why should a drawing function end where it began? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The next call then starts from a known place and heading.
- So it can be used again safely.

</details>

## Practice

1. Write `star(size)` using the 144 turn from the last lesson. Draw three stars of different sizes at different places with `jump`.
2. Add a third input to `polygon`: a color. Draw a red triangle and a blue octagon.
3. Write `house(size)`: a square with a triangle roof. Make it end where it began. Then draw a street of four houses.
4. What does this draw? Predict, then run it. Change 91 to 89, then to 121.

```python
import turtle

pen = turtle.Turtle()
pen.speed(0)
for n in range(60):
    pen.forward(n * 3)
    pen.left(91)
```

5. Use `random.randint` to scatter twenty dots of random size over the board.

<details><summary>Answer</summary>

1 to 3 are yours. Check each drawing function by calling it twice in a row: if the second copy lands exactly on the first, the function ends where it began.

4. A square spiral that slowly twists, because each side is longer than the last and each turn is one degree more than a quarter turn. 89 twists the other way. 121 makes a spiral of triangles.

5. One way:

```python
import random
import turtle

pen = turtle.Turtle()
pen.hideturtle()
pen.penup()
for n in range(20):
    pen.goto(random.randint(-180, 180), random.randint(-180, 180))
    pen.dot(random.randint(5, 30), "teal")
```

</details>

## Check yourself

1. Where is (0, 0) on the board?
2. What does `jump(x, y)` do that `goto(x, y)` alone does not?
3. Why is it useful for a drawing function to end where it began?

<details><summary>Answer</summary>

1. In the middle.
2. It lifts the pen first, so no line is drawn on the way, and lowers it after.
3. It can then be repeated and combined with other functions, and each copy lands where you expect.

</details>

## Try it outside the lesson

Today, write the steps for drawing a house on paper, with its size left as a blank, and follow them twice with two sizes.

**Worth keeping:** a drawing function that ends where it began is safe to use again.

## Where this goes next

- [Make it move](./03-make-it-move.md)

## Sources and credits

The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
