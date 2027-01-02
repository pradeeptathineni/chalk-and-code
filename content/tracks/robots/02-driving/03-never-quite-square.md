---
id: robots.driving.never-quite-square
title: "Why the square never comes out square"
summary: "Explain where driving errors come from, measure your robot and correct your numbers."
level: 2
tags: [robots, python, physics, measurement]
track: robots
unit: driving
prerequisites: [robots.driving.turning-and-squares, math.data-and-chance.averages, physics.measuring.how-sure]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - name reasons two identical motors do not behave identically
> - measure speed and turning with repeated trials
> - show how small errors add up

## From earlier lessons

- From [Turning, and drawing a square](./02-turning-and-squares.md), unit 2: the second number in a turn is seconds, not degrees.
- From [Averages: mean, median and mode](../../math/09-data-and-chance/01-averages.md), unit 11 of Math: before you trust an average, ask which kind it is.
- From [How sure are you?](../../physics/06-measuring/03-how-sure.md), unit 1 of Physics: a measurement says how much when it also says how far off it could be.

Does turning for 2 seconds tell you how many degrees the robot turned?

<details><summary>Answer</summary>

No. You have to measure it.

</details>

## Start here

First, one from daily life. You walk across a room with your eyes shut, with someone watching out for you. Will you stop exactly where you aimed, or a bit off?

<details><summary>Answer</summary>

A bit off, most likely. You already know this one. A robot that can't sense where it is has the same trouble.

</details>

Close your eyes, walk four paces, turn, and repeat until you have walked a square. (Have someone watch so you don't bump into things.) Do you end where you started?

## The common wrong idea

"The code is right, so the square must be right. The robot is broken." It feels right because the code describes a perfect square. Code says what to ask of the motors. It does not measure what they actually did. Nothing in this program checks where the robot is.

## The idea

The program **assumes** that a command for 0.3 seconds always gives the same turn. In real life:

- the two motors are not exactly equal, so "straight" curves a little, and the longer the drive, the farther off it ends up pointing
- wheels slip, and carpet grips differently from a wood floor
- starting from still takes extra push, so short moves lose the most
- batteries run down and the robot gets slower
- the wheels do not stop instantly

Each error is small. They **add up**, because every move starts from where the last one really ended. If each corner is 5 degrees short, after four corners the robot faces 20 degrees away from where it began.

What helps is **calibration**: measure your robot, then use your own numbers. Measure several times and take the average, since single tries vary. Calibration makes errors smaller. It does not remove them. To do better, a robot has to **sense** where it is and correct itself, which is [Sensing the world](../04-sensing-the-world/index.md).

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=square)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=square)

Run the square, then tick **Real-robot wobble** and run it again.

Try this:
1. Run with wobble three times. Do you get the same shape twice?
2. Loop the square twice (copy the lines). Is the second lap on top of the first?
3. Which hurts the shape more, a short side or a long side? Try `forward(1, 1)` and `forward(1, 4)`.

## Worked example

Find your robot's speed. Mark a start line with tape. Run `forward(1, 2)` four times and measure how far it goes each time.

| Try | Distance |
|---|---|
| 1 | 31 cm |
| 2 | 34 cm |
| 3 | 33 cm |
| 4 | 30 cm |

1. Average: $(31 + 34 + 33 + 30) \div 4 = 32$ cm.
2. Speed: $32 \div 2 = 16$ cm per second.
3. For a 40 cm side: $40 \div 16 = 2.5$ seconds, so `forward(1, 2.5)`.

These numbers are an example. Yours will be different.

**Without a robot:** use a wind-up or pull-back toy and a ruler. Do the same four tries and average them.

## Your turn (faded example)

Your robot spins a full turn in 1.5 seconds with `turnLeft(1, 1.5)`. What time gives a quarter turn?

```text
degrees per second = 360 / 1.5 = ____
quarter turn time  = 90 / ____ = ____
```

<details><summary>Answer</summary>

$360 \div 1.5 = 240$ degrees per second, and $90 \div 240 = 0.375$ seconds. Short turns lose more to starting up, so test it and adjust.

</details>

## Say why

Why do small errors grow into a crooked square? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The code only commands the motors and never checks.
- Each move starts from where the last one really ended.

</details>

## Practice

1. A robot's three tries are 40, 44 and 42 cm. What is the average?

<details><summary>Answer</summary>

$(40 + 44 + 42) \div 3 = 126 \div 3 = 42$ cm.

</details>

2. Each corner of a square turns 93 degrees instead of 90. How far off is the robot's direction after the square?

<details><summary>Answer</summary>

Each corner adds 3 degrees, so $4 \times 3 = 12$ degrees too far.

</details>

3. A robot measured at 16 cm per second goes only 14 cm per second when its batteries are low. How short is a `forward(1, 2.5)` side?

<details><summary>Answer</summary>

Planned: $16 \times 2.5 = 40$ cm. Now: $14 \times 2.5 = 35$ cm. It is 5 cm short.

</details>

4. You calibrated on a wooden floor. Now the robot runs on a rug and the square is small and twisted. What should you do, and why?

<details><summary>Answer</summary>

Calibrate again on the rug. The wheels grip and slip differently there, so the old numbers describe a different surface.

</details>

## Check yourself

1. Give two reasons a real robot drifts.
2. Why measure more than once?
3. What would a robot need to correct itself while driving?

<details><summary>Answer</summary>

1. Any two: unequal motors, slipping wheels, starting up, low batteries, the floor, stopping late.
2. Single tries vary, so an average is closer to typical.
3. Sensors that tell it something about where it is.

</details>

## Try it outside the lesson

**One thing to do today:** take ten steps from the same mark three times, and see whether you finish in the same spot each time.

**Worth keeping:** code says what to ask of the motors, not what they did, so measure.

## Where this goes next

- [Loops that dance](../03-loops-that-dance/index.md): let the program repeat for you.

## Sources and credits

The programs, activities and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. The robot yard is a simplified model with round numbers, so a real robot will differ. See [Credits](../../../credits.md).
