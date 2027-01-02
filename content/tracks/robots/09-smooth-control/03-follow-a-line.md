---
id: robots.smooth-control.follow-a-line
title: "Follow a line"
summary: "Steer along a dark line with a row of sensors: why on-off steering weaves, what a bend asks of the gain, and why a faster robot needs more."
level: 3
tags: [robots, python, control, sensors]
track: robots
unit: smooth-control
prerequisites: [robots.smooth-control.follow-a-wall, math.geometry.circles-and-pi, math.ratios-and-rates.unit-rates-and-speed]
sims: [line-track]
sources:
  - { title: "Wikipedia, Proportional control", url: "https://en.wikipedia.org/wiki/Proportional_control", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Bang-bang control", url: "https://en.wikipedia.org/wiki/Bang%E2%80%93bang_control", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - turn a line sensor's reading into an error and a steering command
> - explain why steering by "left or right" weaves and steering by "how far" does not
> - work out the turn a bend needs, and predict whether a gain can hold it

## From earlier lessons

- From [Follow a wall](./02-follow-a-wall.md), unit 9: measure, correct, and measure again, with a bigger correction for a bigger error.
- From [Circles and pi](../../math/07-geometry/05-circles-and-pi.md), unit 9 of Math: the distance around a circle is a little more than three times the distance across.
- From [Unit rates and speed](../../math/05-ratios-and-rates/02-unit-rates-and-speed.md), unit 6 of Math: speed is the distance for each second.

The error doubles. What does proportional steering do to the correction?

<details><summary>Answer</summary>

It doubles it.

</details>

## Start here

First, one from daily life. You are walking along a painted line and see that it is now to your left. Which way do you step to get back onto it?

<details><summary>Answer</summary>

To the left. You already know this one.

</details>

Ride a bike along a painted line in a parking lot. You do not yank the handlebars fully left, then fully right. You look at how far the wheel is from the paint and lean by about that much. On a bend you hold a steady lean the whole way around.

Factory carts, warehouse robots and most contest robots find their way the same way: a dark line on a light floor, and a row of small light sensors under the nose.

## The common wrong idea

"To follow a line, the robot only needs to know which side the line is on." Two sensors can tell it that, and the rule is short: line on the left, turn left; line on the right, turn right. It does work. But the robot is always turning one way or the other at full strength, so it weaves down a straight line, and it has only one size of turn for every bend. You will see it swing 43 times on a track that a better rule covers with 2.

## The idea

Each sensor in the row reads dark or light. From which sensors see dark, the robot works out one number: how far the line is from the middle of the row, in centimeters. That number is the **error**. Here a positive error means the line is to the robot's left.

The steering is the same three lines as the wall follower.

```python
error = linePosition()   # cm; positive when the line is to the left
turn = error * gain
move(speed, turn)
```

`linePosition()` stands for whatever your robot's line sensor reports. A positive turn swings the robot left, toward the line. On the line track the turn is in degrees a second, so a gain of 20 means "turn 20 degrees a second for each centimeter of error".

**What a bend asks for.** To stay on a bend the robot has to keep turning, and how fast depends on the bend and on the speed. Think of the bend as part of a full circle. The track's hairpin has a radius of 16 cm, so the full circle is $2 \times 3.14 \times 16$, about 100 cm around. At 20 cm a second the robot would take 5 seconds to go around, turning 360 degrees. That is 72 degrees a second.

| Bend | Radius | Turn it needs at 20 cm/s |
|---|---|---|
| The first bend | 30 cm | 38 degrees a second |
| The hairpin | 16 cm | 72 degrees a second |

**What the gain can give.** With this rule the robot turns only as hard as its error says. With a gain of 10 it turns 38 degrees a second only when the error is 3.8 cm. So on the first bend it must ride at least 3.8 cm wide of the line. That is how it holds the bend: a steady error pays for a steady turn.

The sensor row sees 7 cm to each side. The hairpin would need an error of $72 \div 10 = 7.2$ cm, which is off the end of the row. So a gain of 10 loses the line in the hairpin, and you can say so before running it.

## Play with it

[![Line track simulation](../../../sims/line-track/preview.png)](../../../sims/line-track/index.html?mode=line)

Open the sim: [Line track](../../../sims/line-track/index.html?mode=line)

You see the track from above: a straight, a gentle bend, a hairpin, and the way back. The chart shows the error. The run plays at twice real speed, and **Skip to the end** jumps to the result.

Try this:
1. Press **Run** with **Gain P** at 10. Where does the robot lose the line? Check it against the arithmetic above.
2. Set **Gain P** to 5 and run. It fails sooner. Work out why with the table.
3. Set **Gain P** to 20 and run. Read the biggest error and the number of swings. A swing is counted each time the line goes from clearly on one side of the row to clearly on the other. The track bends left, right, and left again, so its bends alone make 2.
4. Tick **On-off steering** and run. Compare the chart and the swings with step 3. Then untick it.
5. Set **Speed** to 35 with the gain still at 20. What happens in the hairpin? Find a gain that gets the faster robot around.

## Worked example

The same track, five runs.

| Rule | Speed | What happens | Biggest error | Swings | Time |
|---|---|---|---|---|---|
| Gain 5 | 20 cm/s | loses the line in the first bend | | | |
| Gain 10 | 20 cm/s | loses the line in the hairpin, at 10.5 s | | | |
| Gain 20 | 20 cm/s | follows the whole line | 4.1 cm | 2 | 18.9 s |
| Gain 40 | 20 cm/s | follows the whole line | 2.1 cm | 2 | 18.5 s |
| On-off | 20 cm/s | follows the whole line | 3.3 cm | 43 | 18.7 s |

Read the first two rows with the bend table. A gain of 5 would need $38 \div 5 = 7.6$ cm of error on the first bend, more than the row can see. A gain of 10 gets around the first bend and fails at the hairpin, as predicted.

A gain of 20 needs $72 \div 20 = 3.6$ cm in the hairpin. The run shows 4.1 cm, a little more, because the robot arrives going straight and takes a moment to start turning.

Doubling the gain to 40 halves the error. On this light robot more gain keeps helping. A heavy robot swings at every gain that holds the line, and the next lesson deals with that.

The on-off robot finishes in about the same time. Look at its chart, though: a zigzag along every straight. In most of those 43 swings the motors are only undoing the turn before. And its turn is one fixed size, so at 30 cm a second it cannot get around the hairpin at all.

**Now go faster.** At 35 cm a second the hairpin takes less time to go around, so it asks for a faster turn: 125 degrees a second. A gain of 20 would need 6.3 cm of steady error, and the swing on the way in takes it past 7. The line is lost. A gain of 40 needs 3.1 cm and gets around, with a biggest error of 3.8 cm, in 10.8 seconds instead of 18.9.

A faster robot needs a bigger gain. Speed and gain are tuned together.

**With a real robot:** black electrical tape on a light floor makes a good line. Keep bends wider than the robot is long. If your robot has only two line sensors, write the on-off rule first and count its swings, then see what a third sensor in the middle lets you do.

## Your turn (faded example)

The gain is 20. The line is 2.5 cm to the robot's **right**.

```text
error = ____ cm
turn  = ____ x 20 = ____ degrees a second
the robot swings to its ____
```

<details><summary>Answer</summary>

A line to the right is a negative error: −2.5 cm. The turn is $-2.5 \times 20 = -50$ degrees a second. Negative is a swing to the right, toward the line.

</details>

## Say why

Why does the robot ride a little off the line in a bend? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A bend needs a steady turn.
- Proportional steering gives a turn only when there is an error.

</details>

## Practice

1. A bend has a radius of 24 cm. About how many degrees a second must a robot turn to follow it at 20 cm a second? Use 3.14 for pi.

<details><summary>Answer</summary>

The full circle is $2 \times 3.14 \times 24$, about 151 cm. At 20 cm a second that takes about 7.5 seconds for 360 degrees, which is 48 degrees a second.

</details>

2. For the bend in question 1, what is the smallest steady error a gain of 12 can hold it with? Can the sensor row see that far?

<details><summary>Answer</summary>

$48 \div 12 = 4$ cm. Yes: the row sees 7 cm to each side.

</details>

3. The same robot doubles its speed. What happens to the turn each bend needs, and to the steady error at the same gain?

<details><summary>Answer</summary>

Both double. The robot goes around the same circle in half the time, so it must turn twice as fast, and with the same gain that takes twice the error.

</details>

4. On the track, find the smallest whole-number gain that follows the whole line at 20 cm a second. Then say what its chart looks like in the hairpin.

<details><summary>Answer</summary>

12. The error in the hairpin climbs to 6.8 cm, almost off the end of the row. It works, with nothing to spare.

</details>

5. Why does the on-off robot weave even on a perfectly straight line?

<details><summary>Answer</summary>

It has no "go straight" command. It is always turning left or right at full strength, so it crosses the line, notices, and turns back, over and over.

</details>

## Check yourself

1. What is the error in a line follower?
2. Why does a robot using this rule ride wide on a bend?
3. You raise the speed. What else must you raise?

<details><summary>Answer</summary>

1. How far the line is from the middle of the sensor row.
2. It turns only as hard as its error says, so holding a steady turn takes a steady error.
3. The gain.

</details>

## Try it outside the lesson

**One thing to do today:** draw a curvy line on paper, trace it slowly with a pencil and then quickly, and compare how far you stray.

**Worth keeping:** steer by how far off the line you are, and expect to need more gain at more speed.

## Where this goes next

- Riding wide on every bend is the price of this rule, and a heavy robot or a weak motor makes things worse. The next lesson, [Three terms: P, I and D](./04-three-terms.md), adds two more terms that fix both.

## Sources and credits

The track, the numbers and the problems are original. The line track is a simplified model: its sensor has no noise and its wheels never slip, so a real robot will differ. See [Credits](../../../credits.md).
