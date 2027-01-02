---
id: robots.loops-that-dance.build-your-moves
title: "Build your own moves"
summary: "Define a function for a move, call it, and give it a number to change how it behaves."
level: 2
tags: [robots, python, loops]
track: robots
unit: loops-that-dance
prerequisites: [robots.loops-that-dance.say-it-once, coding.functions-and-tools.naming-steps, coding.functions-and-tools.inputs-and-outputs]
sims: [robot-yard]
sources:
  - { title: "Python tutorial, control flow", url: "https://docs.python.org/3/tutorial/controlflow.html", license: "PSF-2.0", use: reference }
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - define a function with `def` and call it
> - give a function a parameter
> - break a routine into named moves

## From earlier lessons

- From [Say it once with a loop](./01-say-it-once.md), unit 3: indented lines repeat; the first line back at the left edge runs once, after the loop.
- From [Naming a set of steps](../../coding/06-functions-and-your-own-tools/01-naming-steps.md), unit 6 of Coding: `def` saves the steps, and a call runs them.
- From [Inputs and outputs](../../coding/06-functions-and-your-own-tools/02-inputs-and-outputs.md), unit 6 of Coding: a function gets values through its parameters.

Where does a loop's body end?

<details><summary>Answer</summary>

At the first line back at the left edge.

</details>

## Start here

First, one from daily life. A coach says "warm up" and the team knows to jog, stretch and jump. Does the coach need to list all three every time?

<details><summary>Answer</summary>

No. You already know this one. Here you'll give a robot a name for a set of moves.

</details>

A dance teacher says "spin" and everyone knows the whole movement behind that one word. How could you teach your robot a new word?

## The common wrong idea

"Writing `def wiggle():` makes the robot wiggle." It feels right because the moves are written right there, like any other commands. `def` only **teaches** the word. Nothing moves until you **call** it with `wiggle()`.

## The idea

```python
def wiggle():
    turnLeft(0.5, 0.3)
    turnRight(0.5, 0.3)

wiggle()
wiggle()
```

The indented lines are the function's body. Define it first, then call it as often as you like.

A **parameter** is a gap you fill in at each call:

```python
def square(side):
    for i in range(4):
        forward(1, side)
        turnLeft(1, 0.3)

square(1)
square(2)
```

Inside the function, `side` is 1 the first time and 2 the second. You get a small square and a big one from one set of instructions.

Good names make a program read like a plan: `spin()`, `wiggle()`, `bow()`.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=dance)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=dance)

Run the dance. Find where `wiggle` is defined and where it is called.

Try this:
1. Delete the line that calls `wiggle()`. Run it. What is missing?
2. Write your own move, `def bow():`, using `forward`, `wait` and `backward`.
3. Give `wiggle` a parameter `t` for the turn time. Call `wiggle(0.1)` and `wiggle(0.6)`.

## Worked example

A `bow` that steps forward, holds still and steps back.

```python
def bow(hold):
    forward(0.5, 1)
    wait(hold)
    backward(0.5, 1)

bow(1)
bow(2)
```

1. The `def` lines store the move.
2. `bow(1)` takes $1 + 1 + 1 = 3$ seconds.
3. `bow(2)` takes $1 + 2 + 1 = 4$ seconds.
4. The robot ends where it began, because it goes 10 cm forward and 10 cm back each time (yard values, on flat ground with no wobble).

## Your turn (faded example)

Finish a function that spins one full turn and beeps at the pitch you give it.

```text
def spin(pitch):
    turnLeft(1, ____)
    beep(0.3, ____)

spin(500)
```

<details><summary>Answer</summary>

`turnLeft(1, 1.2)`, since $360 \div 300 = 1.2$ seconds in the yard, and `beep(0.3, pitch)`.

</details>

## Say why

Why can one def make moves of different sizes? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The parameter is filled in afresh at each call.
- The same steps then use the new number.

</details>

## Practice

1. What happens if a program only defines a function and never calls it?

<details><summary>Answer</summary>

Nothing moves or sounds. The robot has learned a word that nobody said.

</details>

2. `def hop():` holds one `forward` and one `backward`. A loop with `range(3)` calls `hop()` twice each pass. How many times does `forward` run?

<details><summary>Answer</summary>

$3 \times 2 = 6$ times.

</details>

3. Using `square(side)` from above, how far does the robot drive in `square(1)` then `square(2)` in the yard?

<details><summary>Answer</summary>

`square(1)`: four sides of 20 cm, 80 cm. `square(2)`: four sides of 40 cm, 160 cm. Total 240 cm.

</details>

4. Write `polygon(n)` that draws a regular shape (equal sides and corners) with `n` sides of 1 second each, in the yard at speed 1.

<details><summary>Answer</summary>

`def polygon(n):` with `for i in range(n):` then `forward(1, 1)` and `turnLeft(1, 1.2 / n)`. `1.2 / n` is the time for a turn of $360 / n$ degrees.

</details>

## Check yourself

1. A program has `def spin():` and its steps, but no line `spin()`. When you run it, does the robot spin?
2. What is the difference between defining and calling?
3. What is a parameter?

<details><summary>Answer</summary>

1. No. `def` only stores the steps, and nothing calls them.
2. Defining stores the steps. Calling runs them.
3. A name in the brackets that takes a value at each call.

</details>

## Try it outside the lesson

**One thing to do today:** give one routine of yours a short name, and list the steps that name stands for.

**Worth keeping:** def teaches the word; calling it does the moves.

## Where this goes next

- [A robot dance set to beeps](./03-robot-dance.md)

## Sources and credits

The programs, activities and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. The robot yard is a simplified model with round numbers, so a real robot will differ. See [Credits](../../../credits.md).
