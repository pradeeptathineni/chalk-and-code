---
id: robots.sensing-the-world.follow-the-light
title: "Follow the light"
summary: "Compare two sensors and steer toward the brighter side, over and over."
level: 3
tags: [robots, python, sensors]
track: robots
unit: sensing-the-world
prerequisites: [robots.sensing-the-world.stop-before-the-wall, coding.from-blocks-to-python.if, robots.driving.turning-and-squares, robots.sensing-the-world.light-numbers]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - steer by comparing left and right readings
> - explain the sense, decide, act loop
> - fix a robot that wobbles from side to side

## From earlier lessons

- From [Stop before the wall](./02-stop-before-the-wall.md), unit 4: a while loop checks its test before every pass.
- From [Decisions in Python](../../coding/05-from-blocks-to-python/03-if.md), unit 5 of Coding: Python runs the first branch that is true and skips the rest.
- From [Turning, and drawing a square](../02-driving/02-turning-and-squares.md), unit 2: the second number in a turn is seconds.
- From [Light as numbers](./01-light-numbers.md), unit 4: on the Scribbler's light sensors, a small number means bright.

Left reads 100 and right reads 400. Which side is brighter?

<details><summary>Answer</summary>

The left.

</details>

## Start here

First, one from daily life. You walk toward a porch light in the dark, and it is off to your right. Which way do you turn?

<details><summary>Answer</summary>

Right, toward the light. You already know this one.

</details>

A moth heads for a lamp without a map. What is the least it needs to know to get there?

## The common wrong idea

"The robot needs to know where the lamp is." It feels right because you would look for the lamp before walking to it. It never does. It only asks, many times a second, which side is brighter **now**, and takes a small step that way.

## The idea

Read, decide, move a little, and repeat. This is a **feedback loop**.

```python
while timeRemaining(40):
    L, C, R = getLight()
    if C < 300:
        stop()
    elif L < R - 200:
        turnLeft(0.3, 0.1)
    elif R < L - 200:
        turnRight(0.3, 0.1)
    else:
        forward(0.6, 0.2)
stop()
```

- `timeRemaining(40)` is true until 40 seconds have passed.
- `if` runs its lines when its test is true. `elif` means "otherwise, if", and `else` catches everything left over. On each pass only the first branch that fits runs.
- `C < 300` means very bright straight ahead: we have arrived. These numbers fit the yard.
- `L < R - 200` means the left is **clearly** brighter. Small means bright.
- The 200 is a **dead band**, a gap too small to act on. Without it, tiny differences make the robot twitch left and right and never go forward.

Because it keeps checking, the robot corrects its own drifting. The square in the driving unit had no way to do that.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=light)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=light)

Press **Run**, then drag the lamp while the robot is moving.

Try this:
1. Change both 200s to 0. What does the robot do when the lamp is nearly straight ahead?
2. Change the turn time from 0.1 to 0.6. What happens now?
3. Tick **Real-robot wobble**. Does it still arrive?

## Worked example

One pass of the loop with `L = 1500`, `C = 1300`, `R = 2100`.

1. Is `C < 300`? No, 1300 is bigger.
2. Is `L < R - 200`? $R - 200 = 1900$, and $1500 < 1900$, so yes.
3. The robot turns left for a tenth of a second. The other choices are skipped.

In the yard that turn is $0.3 \times 300 \times 0.1 = 9$ degrees.

**With a real robot:** dim the room a little, hold the flashlight low near the floor and measure your own numbers for 300 and 200 first.

## Your turn (faded example)

Which command runs for `L = 2000`, `C = 1400`, `R = 1900`?

```text
is C < 300?        ____
is L < R - 200?    ____
is R < L - 200?    ____
so the robot runs: ____
```

<details><summary>Answer</summary>

No. No, since $R - 200 = 1700$ and 2000 is not less. No, since $L - 200 = 1800$ and 1900 is not less. So the `else` runs: `forward(0.6, 0.2)`.

</details>

## Say why

Why take small moves and read again? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A wrong move is then only a small one.
- The next reading corrects it.

</details>

## Practice

1. Readings are `L = 800`, `C = 900`, `R = 1600`. Which way does it turn?

<details><summary>Answer</summary>

Left. $R - 200 = 1400$ and $800 < 1400$.

</details>

2. Change the program so the robot runs **away** from the light. What do you swap?

<details><summary>Answer</summary>

Swap `turnLeft` and `turnRight`, so it turns toward the darker side. Remove the arrival test, or change it to stop when it is dark.

</details>

3. What does the robot do if the room is dark and there is no light anywhere?

<details><summary>Answer</summary>

The three readings are about equal, so neither side wins and it drives forward. A search move, such as turning until one side changes, would be better.

</details>

4. Instead of turning then driving, write one line with `motors` that curves toward the light. Divide by 3000, the darkest reading in the yard.

<details><summary>Answer</summary>

`motors(L / 3000, R / 3000)`. The first value drives the left wheel. When the left is bright, `L` is small, so the left wheel slows and the robot curves left, toward the light.

</details>

## Check yourself

1. What three steps repeat in a feedback loop?
2. What is the dead band for?
3. What does `timeRemaining(40)` give after 50 seconds of looping?

<details><summary>Answer</summary>

1. Sense, decide, act.
2. It ignores tiny differences, so the robot does not twitch.
3. False, so the loop ends.

</details>

## Try it outside the lesson

**One thing to do today:** cross a room toward a lamp in small steps, saying left, right or straight before each one.

**Worth keeping:** sense, decide, move a little, and sense again.

## Where this goes next

- [The robot's eye](../05-the-robots-eye/index.md): from three numbers to a whole picture.

## Sources and credits

The programs, activities and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. The robot yard is a simplified model with round numbers, so a real robot will differ. See [Credits](../../../credits.md).
