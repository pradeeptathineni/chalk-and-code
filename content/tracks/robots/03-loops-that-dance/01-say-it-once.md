---
id: robots.loops-that-dance.say-it-once
title: "Say it once with a loop"
summary: "Use a for loop to repeat moves and count how often each line runs."
level: 1
tags: [robots, python, loops]
track: robots
unit: loops-that-dance
prerequisites: [robots.driving.turning-and-squares, coding.from-blocks-to-python.for-and-while, coding.loops-and-patterns.repeat-blocks]
sims: [robot-yard]
sources:
  - { title: "Python tutorial, control flow", url: "https://docs.python.org/3/tutorial/controlflow.html", license: "PSF-2.0", use: reference }
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - write `for i in range(n):` with an indented body
> - count how many times each command runs
> - use the loop number to change each pass

## From earlier lessons

- From [Turning, and drawing a square](../02-driving/02-turning-and-squares.md), unit 2: to turn once round a shape, share 360 degrees among its corners.
- From [for and while](../../coding/05-from-blocks-to-python/04-for-and-while.md), unit 5 of Coding: use `for` when you know the number of passes.
- From [Repeat blocks](../../coding/02-loops-and-patterns/01-repeat-blocks.md), unit 2 of Coding: what is inside the repeat happens on every pass; what is after it happens once.

How far do you turn at each corner of a square?

<details><summary>Answer</summary>

90 degrees.

</details>

## Start here

First, one from daily life. A song sheet says "sing the chorus 3 times". How many times do you sing it?

<details><summary>Answer</summary>

Three. You already know this one. Here you'll write that kind of instruction for a robot.

</details>

Your square program has the same two lines four times. What would you change to draw a hexagon? What if you want a hundred sides?

## The common wrong idea

"The line after the loop repeats too, because it comes right after." Only the **indented** lines are inside the loop. The first line back at the left edge runs once, after the loop is done.

## The idea

```python
for side in range(4):
    forward(1, 2)
    turnLeft(1, 0.3)
beep(1, 880)
```

`range(4)` gives the numbers 0, 1, 2, 3. The loop runs its indented lines once for each, and `side` holds the current number. Python counts from zero.

Here `forward` runs 4 times, `turnLeft` 4 times and `beep` once.

The colon and the indent are part of the language. Use 4 spaces.

You can use the loop number. `beep(0.2, 400 + 100 * side)` plays 400, 500, 600, 700.

If you have used blocks, this is the repeat block from [Loops and patterns](../../coding/02-loops-and-patterns/index.md), written as text.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=square)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=square)

Try this:
1. Change `range(4)` to `range(8)` without changing anything else. What happens to the path?
2. Add `beep(0.2, 600)` inside the loop, then move it outside. Count the beeps each time.
3. Make a hexagon by changing two numbers.

## Worked example

A spiral: each side longer than the one before.

```python
for side in range(5):
    forward(1, 0.5 + 0.5 * side)
    turnLeft(1, 0.3)
```

| Pass | `side` | Drive time |
|---|---|---|
| 1 | 0 | 0.5 s |
| 2 | 1 | 1.0 s |
| 3 | 2 | 1.5 s |
| 4 | 3 | 2.0 s |
| 5 | 4 | 2.5 s |

The times add to 7.5 seconds, so in the yard the robot drives $20 \times 7.5 = 150$ cm.

## Your turn (faded example)

Make the robot beep three times, each beep higher: 300, 600, 900 Hz.

```text
for i in range(3):
    beep(0.3, ____)
```

<details><summary>Answer</summary>

`300 + 300 * i`, which gives 300, 600 and 900 for `i` = 0, 1, 2. `300 * (i + 1)` works too.

</details>

## Say why

Why is a line at the left edge after the loop run only once? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Only the indented lines belong to the loop.
- The loop finishes all its passes before going on.

</details>

## Practice

1. What numbers does `range(3)` give?

<details><summary>Answer</summary>

0, 1 and 2.

</details>

2. How many times does `beep` run? A loop with `range(5)` holds two `beep` lines, and one more `beep` sits after the loop.

<details><summary>Answer</summary>

$5 \times 2 + 1 = 11$ times.

</details>

3. Write a loop that draws a triangle with sides of 2 seconds at speed 1 in the yard.

<details><summary>Answer</summary>

`for side in range(3):` then, indented, `forward(1, 2)` and `turnLeft(1, 0.4)`.

</details>

4. For a shape with `n` equal sides and equal corners, write the turn time in terms of `n` for the yard at speed 1, then test `n = 12`.

<details><summary>Answer</summary>

Each corner is $360 / n$ degrees and the robot turns 300 degrees per second, so the time is `360 / n / 300`, which equals `1.2 / n`. For 12 sides it is 0.1 seconds.

</details>

## Check yourself

1. What marks the lines inside a loop?
2. How many passes does `range(10)` give?
3. What is `side` on the first pass?

<details><summary>Answer</summary>

1. They are indented under the `for` line.
2. Ten, the numbers 0 to 9.
3. It is 0, because `range` starts counting at 0.

</details>

## Try it outside the lesson

**One thing to do today:** find one thing you repeat, such as brushing strokes or stairs, and say it as one instruction with a number.

**Worth keeping:** indented lines repeat; the first line back at the left edge runs once, after the loop.

## Where this goes next

- [Build your own moves](./02-build-your-moves.md)

## Sources and credits

The programs, activities and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. The robot yard is a simplified model with round numbers, so a real robot will differ. See [Credits](../../../credits.md).
