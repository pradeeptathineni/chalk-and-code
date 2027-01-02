---
id: robots.smooth-control.three-terms
title: "Three terms: P, I and D"
summary: "Add the two missing terms of smooth control: one that removes an error that will not go away, and one that calms a robot that swings."
level: 4
tags: [robots, python, control]
track: robots
unit: smooth-control
prerequisites: [robots.smooth-control.follow-a-line, physics.pushes-and-pulls.force-mass-acceleration, physics.motion.how-fast, robots.measure.noisy-numbers]
sims: [line-track]
sources:
  - { title: "Wikipedia, Proportional–integral–derivative controller", url: "https://en.wikipedia.org/wiki/Proportional%E2%80%93integral%E2%80%93derivative_controller", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - say what each of the three terms looks at: the error now, the error added up, and how fast the error is changing
> - explain why the first term alone leaves a steady error when something keeps pushing
> - tune the three gains in a sensible order, and name what too much of each one does

## From earlier lessons

- From [Follow a line](./03-follow-a-line.md), unit 9: steer by how far off the line you are, and expect to need more gain at more speed.
- From [Force, mass and acceleration](../../physics/02-pushes-and-pulls/03-force-mass-acceleration.md), unit 3 of Physics: a mass takes time to change its motion.
- From [How fast? Speed, velocity and the slope of a position graph](../../physics/01-motion/02-how-fast.md), unit 2 of Physics: a rate is the change divided by the time it took.
- From [Noisy numbers](../07-measure/01-noisy-numbers.md), unit 7: a single reading can be wild.

An error goes from 10 to 4 in 2 seconds. How fast is it changing?

<details><summary>Answer</summary>

Down by 3 each second.

</details>

## Start here

First, one from daily life. A glass is nearly full and you are still pouring. Do you pour faster or slower as the water nears the top?

<details><summary>Answer</summary>

Slower. You already know this one.

</details>

You are filling a bath and want it at a comfortable warmth. If it is far too cold you open the hot tap a lot. That is the rule you know: bigger error, bigger move.

Now two things you also do without thinking. If the bath has been a little too cool for a long time, you get impatient and open the tap further, even though the error is small. And if the water is warming up fast, you start closing the tap **before** it is right, because you can tell it is about to overshoot.

Those three habits are the three terms of the most widely used control rule in engineering.

## The common wrong idea

"If the robot is not on target, the gain is too small. Turn it up." It feels right because raising the gain did shrink the error in the last two lessons. But some errors never reach zero at any gain, and a heavy robot goes on swinging however big the gain is. A bigger number on the one term you have is not the cure for either. Each problem has its own term.

## The idea

So far the turn came from one term. The letter P stands for proportional: the turn is in proportion to the error.

```python
turn = P * error
```

**The problem P cannot fix.** Suppose the left motor is a little weak, so the robot always drags to its left by 25 degrees a second. To drive straight, the rule has to command a steady 25 degrees a second to the right. But P commands a turn only when there is an error. With P at 20 it commands 25 only when the error is $25 \div 20 = 1.25$ cm. So the robot settles 1.25 cm off the line and stays there. A bigger P shrinks the gap and never closes it. The bends in the last lesson were the same problem: a steady push answered by a steady error.

**I, the term with a memory.** Keep a running total of the error, and steer by the total as well.

```python
total = total + error * dt
turn = P * error + I * total
```

`dt` is the time one pass of the loop takes. While any error remains, the total keeps growing, and the turn grows with it, until the error is gone. Then the total stops changing and holds the turn that was needed. The I stands for integral, the mathematician's word for a running total. The cost: the total takes time to build and time to unwind, so too much I makes the robot swing, and far too much throws it off the line.

**D, the term that looks ahead.** A heavy robot keeps turning after the command changes, so it sails through the line and has to come back. Measure how fast the error is changing, and steer against the change.

```python
change = (error - last) / dt
turn = P * error + I * total + D * change
last = error
```

When the error is shrinking fast, `change` is negative, and the D term takes some turn away early. It works as a brake. D stands for derivative, the word for a rate of change. D does nothing about a steady error, because a steady error is not changing. Too much D makes the robot sluggish. On a real robot it also magnifies sensor noise. You will not see that here, because the simulation's sensor has no noise.

All three together are called a **PID controller**.

## Play with it

[![Line track simulation](../../../sims/line-track/preview.png)](../../../sims/line-track/index.html?mode=pid)

Open the sim: [Line track](../../../sims/line-track/index.html?mode=pid)

It is the track from the last lesson with a harder robot: **Heavy robot** and **One weak motor** are ticked. The readout "Off-center before the first bend" says where the robot had settled on the long first straight.

Try this:
1. Press **Run** with **Gain P** at 20 and the other two at 0. Read the off-center distance and the swings.
2. Set **Gain P** to 40 and run. The gap shrinks. Does it close? Set it back to 20.
3. Set **Gain I** to 10 and run. What happened to the off-center distance? What happened to the swings?
4. Set **Gain D** to 4 and run. Look at the swings and the biggest error now.
5. Set **Gain D** back to 0 and **Gain I** to 30, and run. That is too much of a good thing. Now set **Gain D** to 4 again. Does it save the robot? Count the swings.

## Worked example

One pass of the loop, by hand. The gains are P 20, I 10 and D 4. Right now the error is 1.5 cm, the running total is 0.8, and the error is shrinking by 2 cm a second.

| Term | What it looks at | Arithmetic | Turn |
|---|---|---|---|
| P | the error now | $20 \times 1.5$ | 30 |
| I | the total so far | $10 \times 0.8$ | 8 |
| D | the change, which is −2 | $4 \times (-2)$ | −8 |
| All three | | $30 + 8 - 8$ | 30 degrees a second |

The D term is negative because the error is already shrinking. It holds the turn back, so the robot does not overshoot.

Now the whole track, with the heavy robot and the weak motor. Each row differs from an earlier one in one gain.

| P | I | D | Result | Off-center before the first bend | Swings | Biggest error |
|---|---|---|---|---|---|---|
| 20 | 0 | 0 | follows | 1.08 cm | 6 | 6.4 cm |
| 40 | 0 | 0 | follows | 0.59 cm | 6 | 3.0 cm |
| 20 | 10 | 0 | follows | 0.26 cm | 12 | 4.7 cm |
| 20 | 10 | 4 | follows | 0.14 cm | 4 | 3.8 cm |
| 20 | 0 | 4 | follows | 1.25 cm | 4 | 5.3 cm |
| 20 | 30 | 0 | loses the line in the first bend | | | |

Read it row by row.

1. P alone leaves the robot riding to one side. The first row reads 1.08 cm and not 1.25 because the robot is still swinging gently when the straight ends.
2. Doubling P roughly halves the gap. It would take an endless gain to close it.
3. I shrinks the gap to 0.26 cm, and now it is on the other side of the line: the robot is still swinging across. On a longer straight the swings would die out and the gap would close. But I doubles the swings, from 6 to 12, because the memory makes the robot overshoot.
4. D calms the swings to 4 and brings the biggest error down from 4.7 to 3.8 cm. This row is the tuned robot.
5. Take I away and keep D, and the robot is calm and 1.25 cm off the line. D cannot see a steady error.
6. Three times the I, and the total builds so fast that the robot swings wider each time and leaves the track on the first bend. A D of 4 would keep it on, but with 10 swings.

More D is not better either. With P 20 and I 10, the biggest error is 3.7 cm at a D of 6 and climbs back to 4.3 cm at a D of 8.

**A tuning order that works.** Set I and D to zero. Raise P until the robot follows the line with a little swinging. Raise D until the swinging calms. Add I last, and only if the robot rides to one side, starting small. Change one gain at a time and note the readouts from each run. In the table that is the first row, then the fifth, then the fourth.

With P 40, I 20 and D 4, this heavy robot with its weak motor holds the line at 30 cm a second and finishes in 12.5 seconds. With P 20 alone at that speed it is lost in the hairpin.

**With a real robot:** real sensors are noisy, and D multiplies noise, because noise changes fast. Keep D small, or average a few readings first, as in [Noisy numbers](../07-measure/01-noisy-numbers.md). Also stop the running total from growing while the robot is held or lifted off the floor, or it will lurch when you put it down.

## Your turn (faded example)

The gains are P 10, I 5 and D 2. The error is −2 cm, the running total is −1.2, and the error is growing more negative by 3 cm a second, so the change is −3.

```text
P term: 10 x ____ = ____
I term:  5 x ____ = ____
D term:  2 x ____ = ____
turn = ____ degrees a second, a swing to the ____
```

<details><summary>Answer</summary>

P: $10 \times (-2) = -20$. I: $5 \times (-1.2) = -6$. D: $2 \times (-3) = -6$. The turn is −32 degrees a second, a swing to the right. All three agree here: the line is to the right, it has been for a while, and it is getting further away.

</details>

## Say why

Why does each of the three terms exist? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- P answers the error now.
- I builds up the push that a steady disturbance needs.
- D eases off while the error is closing fast.

</details>

## Practice

1. A weak motor drags a robot left by 30 degrees a second. With P at 15 and no other term, how far off the line does the robot settle?

<details><summary>Answer</summary>

$30 \div 15 = 2$ cm. That is the error at which P commands exactly the 30 degrees a second needed to cancel the drag.

</details>

2. In question 1 the gain is raised to 60. How far off now? What gain would make it zero?

<details><summary>Answer</summary>

$30 \div 60 = 0.5$ cm. No gain makes it zero: the gap is the drag divided by the gain, and that is never zero. That is the job of the I term.

</details>

3. A robot is sitting exactly on the line and not moving sideways, yet its controller is commanding a steady turn. Which term is that turn coming from, and why is it right?

<details><summary>Answer</summary>

The I term. The error is zero, so P gives nothing, and it is not changing, so D gives nothing. The running total holds the turn that cancels a steady push, such as a weak motor or a long bend.

</details>

4. The error goes from 3.0 cm to 2.6 cm in one pass of a loop that takes 0.1 seconds. What is the change, and what does a D of 4 add to the turn?

<details><summary>Answer</summary>

The change is $(2.6 - 3.0) \div 0.1 = -4$ cm a second. The D term adds $4 \times (-4) = -16$ degrees a second: it takes turn away, because the error is already closing.

</details>

5. On the track, untick **Heavy robot** and **One weak motor**, set P to 20 and the others to 0, and run. Then add I 10 and D 4. Did the two extra terms help this easy robot much? What does that tell you?

<details><summary>Answer</summary>

A little: the biggest error goes from 4.1 to 3.2 cm, and the swings from 2 to 3. The extra terms earn their place when something is wrong: weight, a steady push, a long bend. Add a term when the chart shows the problem that term fixes.

</details>

## Check yourself

1. What does each term look at?
2. Which term removes an error that stays?
3. Which term calms swinging, and what does too much of it do?

<details><summary>Answer</summary>

1. P looks at the error now, I at the error added up over time, and D at how fast the error is changing.
2. I.
3. D. Too much makes the robot sluggish, and on a real robot it magnifies sensor noise.

</details>

## Try it outside the lesson

**One thing to do today:** the next time you adjust a tap, notice whether you are reacting to how far off the water is, how long it has been off, or how fast it is changing.

**Worth keeping:** P looks at the error now, I at the error added up, and D at how fast it is changing.

## Where this goes next

- The same three terms hold a drone level, keep an oven at its temperature, and keep a car at its cruising speed. Only the sensor and the motor change.
- A line follower still needs to know what to do when the line ends or a wall is in the way. [Behaviors](../10-behaviors/index.md) is next: several rules, and which one wins.

## Sources and credits

The track, the numbers and the problems are original. The line track is a simplified model: its sensor has no noise and its wheels never slip, so a real robot will differ. See [Credits](../../../credits.md).
