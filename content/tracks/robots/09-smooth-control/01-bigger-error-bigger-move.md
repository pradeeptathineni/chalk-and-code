---
id: robots.smooth-control.bigger-error-bigger-move
title: "Bigger error, bigger move"
summary: "Stop a heavy robot exactly where you want by making its speed depend on how far it still has to go."
level: 3
tags: [robots, python, control, sensors]
track: robots
unit: smooth-control
prerequisites: [robots.sensing-the-world.stop-before-the-wall, robots.measure.keep-a-log, physics.pushes-and-pulls.force-mass-acceleration]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - say what error and gain mean in a control loop
> - write a loop where the speed shrinks as the robot nears its target
> - read a chart of the error and tell a gain that is too small from one that is too big

## From earlier lessons

- From [Force, mass and acceleration](../../physics/02-pushes-and-pulls/03-force-mass-acceleration.md), unit 3 of Physics: net force = mass × acceleration, so more mass needs more force to change speed just as quickly.
- From [Stop before the wall](../04-sensing-the-world/02-stop-before-the-wall.md), unit 4: a while loop checks its test before every pass, and stops when the test is false.
- From [Keep a log](../07-measure/02-keep-a-log.md), unit 7: on the yard's front sensor, each centimeter closer to the wall adds about 116 to the reading.

Before you go on: two carts roll at the same speed and get the same braking force. One has twice the mass. Which stops sooner?

<details><summary>Answer</summary>

The lighter one. With the same force, twice the mass slows half as quickly. If that was new, open the first lesson above, then come back.

</details>

## Start here

You carry a full bowl of soup to the table. Do you walk at full speed and stop dead at the chair? Or do you slow down over the last few steps? Now think about a robot with real weight. When its program says `stop()`, what do its wheels do for the next half second?

## The common wrong idea

"To stop at the right place, check the sensor often enough and call `stop()` at the right moment." It feels right because that is how [Stop before the wall](../04-sensing-the-world/02-stop-before-the-wall.md) worked. That robot was light. A heavy robot keeps rolling after `stop()`, so the moment the sensor says "here" is already too late. Checking more often does not help. Calling `stop()` early by just the right amount would work for one speed and one load. Arriving slowly works without knowing either.

## The idea

### Why a heavy robot keeps rolling

Calling `stop()` does not stop anything by itself. A force has to slow the robot, and force = mass × acceleration. A motor's push is limited, so the more mass, the slower the speed changes, and the farther the robot travels meanwhile.

The yard uses a simple model of this, and its heavy robot rolls on by about **speed × 0.6 seconds** after `stop()`.

Predict: it drives at speed 0.5, which is 10 cm each second, and stops right at the target. How far past does it end up?

<details><summary>Answer</summary>

About 10 × 0.6 = 6 cm.

</details>

Give the robot a **target**: the sensor reading it should end on. The **error** is how far the reading is from the target.

```text
error = target - reading
```

A big error means the robot is far away. A small error means it is nearly there. Zero means it has arrived.

The old loop used the error for one yes-or-no question: is it above zero? Go at full speed if yes, stop if no. Here is the new idea. Let the speed be the error times a small number.

```python
error = target - getObstacle("center")
speed = error * gain
translate(speed)
```

Far away, the error is big and so is the speed. Close in, the error is small and the robot creeps. At the target the error is zero, so the speed is zero. Nobody has to call `stop()` at the right moment, because the speed fades out by itself.

The small number is the **gain**. It says how hard the robot reacts to each unit of error. This way of steering a machine is called **proportional control**, because the move is in proportion to the error. A thermostat that only switches a heater on and off is the yes-or-no kind. A driver easing off the pedal as a red light gets near is the proportional kind.

`translate(speed)` drives forward at a speed from $-1$ to $1$. A negative speed means backward. That matters here: if the robot rolls past the target, the error turns negative and the robot backs up without being told.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=onoff)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=onoff)

**Heavy robot** is ticked, so the wheels take time to speed up and slow down. The target reading is 6000, which in the yard is about 9 cm from the wall. The program writes the error down with `log("error", ...)`, and the yard draws it as a chart under the robot.

Try this:
1. Press **Run**. The program is the old kind: full speed, then stop. Watch the robot turn pink. That is a bump.
2. Change `forward(1)` to `forward(0.5)` and run again. No bump this time. Look at the `getObstacle()` readout when it has stopped. The middle number should be 6000. It is about 6750: the robot rolled on and stopped 2 cm from the wall.
3. Now pick **Bigger error, bigger move** from the Program list and run it. Watch the chart: the error slides down to zero and stays there.

## Worked example

The second program in the yard is this.

```python
target = 6000
gain = 0.0003

while timeRemaining(15):
    error = target - getObstacle("center")
    speed = error * gain
    translate(max(-1, min(1, speed)))
    log("error", error)
stop()
```

Follow three moments in one run.

1. At the start the wall is out of range, so the reading is 0. The error is $6000 - 0 = 6000$, and the speed would be $6000 \times 0.0003 = 1.8$. A wheel cannot go faster than 1, so `max(-1, min(1, speed))` cuts it to 1: full speed.
2. Later the reading is 5000. The error is 1000 and the speed is $1000 \times 0.0003 = 0.3$. The robot is at less than a third of full speed and still slowing.
3. At a reading of 5900 the error is 100 and the speed is $0.03$. The robot is barely moving. It settles on 6000 a few seconds later.

The line `max(-1, min(1, speed))` is a **limit**. `min(1, speed)` keeps the speed from going above 1, and `max(-1, ...)` keeps it from going below $-1$.

### What a gain asks for, in cm

The sensor adds about 116 for each centimeter, and speed 1 is 20 cm each second. So with a gain of 0.0003, each centimeter left asks for 116 × 0.0003 × 20 ≈ 0.7 cm each second. With 10 cm to go, about 7 cm each second.

Predict from that before you run: which gain overshoots badly, 0.0001 or 0.003? How far from the target is the robot when a gain of 0.003 first eases off full speed?

<details><summary>Answer</summary>

0.003. Full speed lasts until the error times 0.003 drops below 1, an error of about 333, which is under 3 cm. A heavy robot doing 20 cm each second cannot stop in that. A gain of 0.0001 asks for only 2.3 cm each second at 10 cm out, so it crawls.

</details>

Now check the prediction. In the yard, three gains give three different runs.

| Gain | What happens | The chart |
|---|---|---|
| 0.0001 | It crawls. After 15 seconds it is still about 3 cm short. | A long, slow slope that never reaches zero |
| 0.0003 | It glides in, passes the target by about 1 cm, and settles on it in about 9 seconds. | A smooth slide down that just touches below zero |
| 0.003 | It arrives fast, rolls about 4 cm too far, backs up, rolls forward again. | The line dips below zero and swings across it several times before it settles |

Too small a gain is safe and slow. Too big a gain overshoots, because the robot is still moving fast when it gets close. Finding the gain between them is called **tuning**, and you tune by running, reading the chart and changing one number.

**With a real robot:** start with a small gain and a soft wall, such as a cushion. Double the gain each run until you see the first overshoot, then go back one step.

## Your turn (faded example)

A robot uses `target = 4000` and `gain = 0.0005`. The reading is 3200.

```text
error = ____ - ____ = ____
speed = ____ x 0.0005 = ____
```

<details><summary>Answer</summary>

The error is $4000 - 3200 = 800$. The speed is $800 \times 0.0005 = 0.4$, forward.

</details>

A case you haven't seen: you load the robot until it rolls on by speed × 1.2 seconds. With the same gain, what changes, and which way would you move the gain?

<details><summary>Answer</summary>

It rolls twice as far from any speed, so it overshoots more. Lower the gain, so it is going more slowly when it gets close.

</details>

## Say why

Why does slowing down near the target work for a heavy robot when calling `stop()` at the target does not? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Stopping takes a force, and with more mass the same force changes the speed more slowly, so the robot rolls on.
- It rolls farther the faster it is going.
- A speed in proportion to the error is already small near the target, so there is little rolling left to do. Too big a gain keeps the speed high until it is too late.

</details>

## Practice

1. With `target = 6000` and `gain = 0.0003`, what speed does a reading of 4000 give?

<details><summary>Answer</summary>

The error is 2000, so the speed is $2000 \times 0.0003 = 0.6$.

</details>

2. The robot has rolled past the target and the reading is 6400. With the same target and gain, what is the speed, and which way does the robot go?

<details><summary>Answer</summary>

The error is $6000 - 6400 = -400$. The speed is $-0.12$, so the robot backs up slowly.

</details>

3. In the yard, set the gain to 0.003 and run. Watch the chart swing back and forth across the zero line before it settles. Then try 0.001. Which swings fewer times?

<details><summary>Answer</summary>

0.001 swings across zero fewer times than 0.003. A smaller gain reacts less sharply near the target, so each overshoot is smaller and dies out sooner.

</details>

4. A friend says, "Use a gain of 1. Then the robot is as fast as it can be." What will the robot do?

<details><summary>Answer</summary>

With a gain of 1 any error above 1 gives full speed, so the robot is either flat out forward or flat out backward. That is the yes-or-no loop again. It overshoots, reverses, overshoots the other way and may never settle.

</details>

5. Tick **Sensor noise** and run the program with gain 0.0003. The robot never sits perfectly still. Why not?

<details><summary>Answer</summary>

Each reading is a little off, so the error is never exactly zero, and the robot keeps making tiny moves. A noisy reading in gives a twitchy move out. The lessons on measuring show how to calm the readings first.

</details>

## Check yourself

1. What is the error when the reading equals the target?
2. What does a bigger gain do to the speed for the same error?
3. On the chart, how can you tell that the gain is too big?

<details><summary>Answer</summary>

1. Zero.
2. It makes the speed bigger: the robot reacts harder.
3. The error line crosses zero and comes back, often several times, before it settles.

</details>

## Try it outside the lesson

**One thing to do today:** slide a cup across a table to a mark, and notice how you slow your hand as the cup gets close.

**Worth keeping:** the smaller the distance left to go, the smaller the move.

## Where this goes next

- [Follow a wall](./02-follow-a-wall.md) uses the same idea to steer.

## Sources and credits

The programs, numbers and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. `log()` and the heavy robot belong to the yard: a real robot would write its numbers to a file. See [Credits](../../../credits.md).
