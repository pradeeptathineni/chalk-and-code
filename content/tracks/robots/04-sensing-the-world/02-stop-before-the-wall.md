---
id: robots.sensing-the-world.stop-before-the-wall
title: "Stop before the wall"
summary: "Use a while loop and the infrared sensors to drive until something is in the way."
level: 2
tags: [robots, python, sensors, infrared]
track: robots
unit: sensing-the-world
prerequisites: [robots.sensing-the-world.light-numbers, invisible-world.light-we-cant-see.infrared, coding.from-blocks-to-python.for-and-while, robots.driving.forward-and-stop]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
  - { title: "Python tutorial, control flow", url: "https://docs.python.org/3/tutorial/controlflow.html", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - explain how an infrared sensor notices an object
> - use `while` to keep going until a reading changes
> - tell `getIR` and `getObstacle` apart

## From earlier lessons

- From [Light as numbers](./01-light-numbers.md), unit 4: measure the two cases, then choose a number between them.
- From [Infrared all around you: remotes, warm bodies and robot eyes](../../invisible-world/04-light-we-cant-see/03-infrared.md), unit 12 of Electromagnetism: infrared is a light just past red that our eyes can't see.
- From [for and while](../../coding/05-from-blocks-to-python/04-for-and-while.md), unit 5 of Coding: use `while` when you only know when to stop.
- From [Forward, backward and stop](../02-driving/01-forward-and-stop.md), unit 2: at a steady speed, distance is speed times time.

At 10 cm each second, how far does the robot go in half a second?

<details><summary>Answer</summary>

5 cm.

</details>

## Start here

First, one from daily life. You are walking toward a closed door with a full cup. Do you stop before you reach it, or after you bump it?

<details><summary>Answer</summary>

Before you reach it. You already know this one.

</details>

In a dark room you can find a wall by holding your hand out. Could a robot "reach" without touching anything?

## The common wrong idea

"The sensor tells the robot how far away the wall is in centimeters." It feels right because the number changes as the wall gets closer. It does not. It reports how much of its own infrared light bounces back, or only whether something is there. A dark or slanted surface returns less, so the same distance can give a different reading.

## The idea

The robot looks, then drives a little before it looks again. In that gap it keeps moving, by its speed × the time between looks, so it has to decide to stop before it reaches the spot where it wants to be.

The robot sends out **infrared** light, which you can't see, and checks for it bouncing back. [The invisible world](../../invisible-world/index.md) has more on this light.

The Scribbler has two kinds of obstacle sensing:

| Command | Sensors | Values |
|---|---|---|
| `getIR()` | 2, on the robot's front | 1 means clear, **0** means something is close |
| `getObstacle()` | 3, on the camera add-on (the Fluke) | 0 means nothing seen, up to about 7000, **bigger** is closer |

A **while** loop checks its test before each pass, including the first, and repeats as long as the test is true:

```python
forward(0.5)
while getObstacle("center") < 4500:
    wait(0.1)
stop()
```

Drive. Keep checking. When the reading reaches 4500, the test turns false, the loop ends and `stop()` runs.

The number 4500 is a threshold. Find yours by holding the robot where you want it to stop and reading the sensor.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=wall)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=wall)

The white block is a wall.

Try this:
1. Change 4500 to 1000 and then to 6000. Where does the robot stop each time?
2. Drag the robot close to the wall and watch `getIR()` and `getObstacle()` change.
3. Set the speed to 1 and `wait(1)` in the loop. Why does it stop closer, or even bump?

## Worked example

The same job with `getIR`.

```python
forward(0.5)
while getIR("left") == 1 and getIR("right") == 1:
    wait(0.1)
stop()
beep(0.5, 880)
```

1. `1` means clear, so the loop continues while **both** sides are clear. `and` is true only when both tests are true. `or` is true when at least one test is true.
2. As soon as either reads `0`, the test is false.
3. The robot stops and beeps.

`==` asks "are these equal?". A single `=` stores a value.

**With a real robot:** use a cardboard box as the wall and start at low speed, with a hand ready.

## Your turn (faded example)

Make the robot back away from a hand held in front, until the path reads clear enough.

```text
backward(0.5)
while getObstacle("center") ____ 2000:
    wait(0.1)
____()
```

<details><summary>Answer</summary>

`>` and `stop`. While the reading is big the hand is close, so keep backing. When it drops to 2000 or less, the loop ends.

</details>

## Say why

Why must the robot stop while the wall still seems some way off? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- It only knows what it last read.
- Between checks it keeps moving, speed times the delay.

</details>

## Practice

1. `getIR()` returns `[0, 1]`. What is going on?

<details><summary>Answer</summary>

Something is close on the left side. The right side is clear.

</details>

2. In the loop `while getObstacle("center") < 4500:`, does the robot keep driving when the reading is 0?

<details><summary>Answer</summary>

Yes. 0 is less than 4500, and it means nothing is seen.

</details>

3. A robot moves 10 cm each second and checks every 0.5 seconds. How far can it travel between two checks?

<details><summary>Answer</summary>

$10 \times 0.5 = 5$ cm. A longer wait means it may notice the wall late.

</details>

4. Why might a robot stop farther from a white box than from a black one, with the same program?

<details><summary>Answer</summary>

A white surface sends back more infrared light, so the reading reaches the threshold from farther away. The sensor measures returned light, not distance.

</details>

## Check yourself

1. What kind of light do the obstacle sensors use?
2. With `getIR`, what does 0 mean?
3. When does a `while` loop stop?

<details><summary>Answer</summary>

1. Infrared.
2. Something is close.
3. When its test is false at the start of a pass.

</details>

## Try it outside the lesson

**One thing to do today:** walk slowly toward a wall with your hand out and say your own rule aloud: while there is space, take a step.

**Worth keeping:** a while loop checks its test before every pass, and stops when the test is false.

## Where this goes next

- [Follow the light](./03-follow-the-light.md)

## Sources and credits

The programs, activities and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. The robot yard is a simplified model with round numbers, so a real robot will differ. See [Credits](../../../credits.md).
