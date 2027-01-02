---
id: robots.driving.turning-and-squares
title: "Turning, and drawing a square"
summary: "Turn by timing the motors and combine drives and turns into shapes."
level: 2
tags: [robots, python]
track: robots
unit: driving
prerequisites: [robots.driving.forward-and-stop, math.geometry.circles-and-pi, coding.loops-and-patterns.drawing-shapes]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - turn left or right by choosing a time
> - find the turn needed at each corner of a shape
> - drive a square and name every move

## From earlier lessons

- From [Forward, backward and stop](./01-forward-and-stop.md), unit 2: at a steady speed, distance is speed times time.
- From [Circles and pi](../../math/07-geometry/05-circles-and-pi.md), unit 9 of Math: the distance around a circle is a little more than three times the distance across.
- From [Drawing shapes with loops](../../coding/02-loops-and-patterns/03-drawing-shapes.md), unit 2 of Coding: a turn is measured from the way you already face.

Before you go on: a wheel rolls at 20 cm each second. How far does it roll in 0.3 seconds?

<details><summary>Answer</summary>

6 cm, because distance is speed × time. If that was new, open the first lesson above, then come back.

</details>

## Start here

First, one from daily life. You are facing a door, and you turn until your back is to it. Was that a whole turn or half of one?

<details><summary>Answer</summary>

Half of one. You already know this one.

</details>

Walk a square on the floor. At each corner, how much do you turn? Is it the same every time? Now try a triangle and notice how your turn changes.

## The common wrong idea

"`turnLeft(1, 90)` turns 90 degrees." It feels right because 90 is the number of degrees in a square's corner. The second number is **seconds**, not degrees. That command asks for 90 seconds of spinning, a minute and a half (the yard stops at 60 seconds). The robot has no command for an angle, only a speed and a time.

## The idea

`turnLeft(speed, seconds)` runs the wheels in opposite directions, so the robot spins in place. `turnRight` spins the other way.

### Why a turn takes the time it does

In a spin, one wheel rolls forward and the other rolls back at the same speed. The robot's middle stays put, and each wheel rolls around a circle. That circle's distance across is the distance between the two wheels.

The robot yard turns as if its wheels were 7.6 cm apart, whatever the drawing shows, and at speed 1 each rolls 20 cm a second.

Predict: the circle is 7.6 cm across. How far does each wheel roll in a quarter turn, and how long does that take?

<details><summary>Answer</summary>

All the way around is about 3.14 × 7.6 ≈ 24 cm. A quarter is 6 cm. At 20 cm a second that takes 6 ÷ 20 = 0.3 seconds.

</details>

So in the yard, speed 1 turns 300 degrees each second, and a quarter turn takes

$$90 \div 300 = 0.3 \thinspace \text{seconds}$$

which is `turnLeft(1, 0.3)`. A real robot gives its own time: measure between its wheels and how fast they roll, work it out the same way, then test. Expect to adjust, because wheels slip.

A square is four sides and four quarter turns:

```python
forward(1, 2)
turnLeft(1, 0.3)
forward(1, 2)
turnLeft(1, 0.3)
forward(1, 2)
turnLeft(1, 0.3)
forward(1, 2)
turnLeft(1, 0.3)
```

Walk the corners of a square: after one turn you face down the next side, and after the fourth you face the way you started. That is one whole turn, 360 degrees, shared among the corners. It is so for any closed shape that does not cross itself, counting a turn the other way as taking some back. So for a shape with equal sides and equal corners (a **regular** shape), each corner turn is $360 \div \text{number of sides}$. [Loops that dance](../03-loops-that-dance/index.md) shows how to stop typing the same two lines.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=square)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=square)

Press **Run** and watch the pink line.

Try this:
1. The yard program uses a loop, written the robot's way, which the next unit teaches. Replace it with the eight lines above and press **Run**.
2. Change every `0.3` to `0.2`. Predict the shape first.
3. Draw a triangle with three sides and three turns. What time gives a 120 degree turn?
4. Go back to the eight-line square and delete the last turn. Is the square still a square? Where does the robot face?

## Worked example

Make each side of the square 30 cm, using speed 0.5 for the turns (yard values).

1. Side: at speed 1 the robot covers 20 cm per second, so 30 cm takes $30 \div 20 = 1.5$ seconds.
2. Turn: speed 0.5 turns $0.5 \times 300 = 150$ degrees per second.
3. You turn 360 degrees around the whole square, so each corner is $360 \div 4 = 90$ degrees. It takes $90 \div 150 = 0.6$ seconds.
4. So each corner is `forward(1, 1.5)` then `turnLeft(0.5, 0.6)`, written four times.

## Your turn (faded example)

An equilateral triangle (all three sides the same length). Fill in the turn, at speed 1 in the yard.

```text
forward(1, 2)
turnLeft(1, ____)
forward(1, 2)
turnLeft(1, ____)
forward(1, 2)
turnLeft(1, ____)
```

<details><summary>Answer</summary>

Each corner turns $360 \div 3 = 120$ degrees, so $120 \div 300 = 0.4$ seconds: `turnLeft(1, 0.4)`. The inside angle of the triangle is 60 degrees, but the robot turns the **outside** angle.

</details>

A case you haven't seen: another robot has its wheels twice as far apart, 15.2 cm, and the same wheel speed. How long is its quarter turn at speed 1?

<details><summary>Answer</summary>

0.6 seconds. The circle is twice as far around, so each wheel has 12 cm to roll at 20 cm a second.

</details>

## Say why

Why does a quarter turn take 0.3 seconds in the yard, and what decides it on any robot? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- In a spin each wheel rolls around a circle whose distance across is the gap between the wheels.
- A quarter turn is a quarter of the way around that circle.
- The time is that distance divided by the wheel's speed. A wider robot takes longer; faster wheels take less.

</details>

## Practice

1. How long does a half turn take at speed 1 in the yard?

<details><summary>Answer</summary>

$180 \div 300 = 0.6$ seconds.

</details>

2. What is the total distance driven in a square with sides `forward(1, 2)`?

<details><summary>Answer</summary>

Each side is 40 cm, so $4 \times 40 = 160$ cm. Turning in place adds no distance.

</details>

3. What turn time draws a regular hexagon (6 equal sides and corners) at speed 1?

<details><summary>Answer</summary>

$360 \div 6 = 60$ degrees, and $60 \div 300 = 0.2$ seconds.

</details>

4. Plan a letter L: 60 cm down the screen, then 40 cm to the right. The robot starts facing right. Write the moves at speed 1. (In the yard, drag the robot near the top first, so it has room.)

<details><summary>Answer</summary>

Turn right a quarter turn to face down: `turnRight(1, 0.3)`. Drive 60 cm: `forward(1, 3)`. Turn left to face right: `turnLeft(1, 0.3)`. Drive 40 cm: `forward(1, 2)`.

</details>

## Check yourself

1. What does the second number in `turnLeft` mean?
2. How many degrees do you turn in total around a square?
3. What is each corner turn of a regular pentagon (5 equal sides and corners)?

<details><summary>Answer</summary>

1. Seconds.
2. 360 degrees, four turns of 90.
3. $360 \div 5 = 72$ degrees.

</details>

## Try it outside the lesson

**One thing to do today:** walk around a table or a rug and count your quarter turns until you face the way you started.

**Worth keeping:** the second number in a turn is seconds, not degrees.

## Where this goes next

- [Why the square never comes out square](./03-never-quite-square.md)

## Sources and credits

The programs, activities and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. The robot yard is a simplified model with round numbers, so a real robot will differ. See [Credits](../../../credits.md).
