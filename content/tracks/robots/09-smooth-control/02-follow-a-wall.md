---
id: robots.smooth-control.follow-a-wall
title: "Follow a wall"
summary: "Steer with the error: hold a set distance from a wall, through a step in the wall, and tune the gain from the chart."
level: 3
tags: [robots, python, control, sensors]
track: robots
unit: smooth-control
prerequisites: [robots.smooth-control.bigger-error-bigger-move, physics.pushes-and-pulls.force-mass-acceleration, robots.driving.never-quite-square, math.negative-numbers.multiplying-and-dividing-negatives]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - turn a side sensor's error into a steering command
> - explain which way the robot must turn for a positive and a negative error
> - tune a wall follower and say what it still cannot handle

## From earlier lessons

- From [Bigger error, bigger move](./01-bigger-error-bigger-move.md), unit 9: the smaller the distance left to go, the smaller the move.
- From [Force, mass and acceleration](../../physics/02-pushes-and-pulls/03-force-mass-acceleration.md), unit 3 of Physics: net force = mass × acceleration, so a mass can't change its motion at once.
- From [Why the square never comes out square](../02-driving/03-never-quite-square.md), unit 2: code says what to ask of the motors, not what they did.
- From [Multiplying and dividing negatives](../../math/04-negative-numbers/04-multiplying-and-dividing-negatives.md), unit 5 of Math: when you multiply, same signs give plus and different signs give minus.

What is -3 times 2?

<details><summary>Answer</summary>

-6.

</details>

## Start here

First, one from daily life. You are walking beside a wall and drift too close to it. Do you step toward the wall or away from it?

<details><summary>Answer</summary>

Away from it. You already know this one.

</details>

Walk down a clear hallway with one hand held out toward the wall, not touching it. How do you keep the same gap? You do not walk in a zigzag of sharp turns. When the wall drifts a little closer you lean a little away, and when it drifts a lot closer you lean a lot.

## The common wrong idea

"To drive beside a wall, point the robot along it and drive straight." It feels right because a straight line beside a straight wall never touches it. But no robot drives perfectly straight, as [Never quite square](../02-driving/03-never-quite-square.md) showed, and walls have steps and corners. A robot that only drives straight has no way to notice it is drifting. The robot has to keep measuring and keep correcting.

## The idea

The last lesson controlled speed. This one controls **steering** with the same three lines.

The robot drives with the wall on its right. Its right obstacle sensor reads bigger when the wall is closer. Pick a target reading and take the error the other way around from last time, so that a positive error means "too close".

```python
error = getObstacle("right") - target
turn = error * gain
move(0.5, turn)
```

`move(forward, turn)` drives and turns at once. A positive turn swings the robot to its **left**, and a negative turn swings it to its right.

Check the directions, because a sign mistake here sends the robot into the wall.

| The robot is | Reading | Error | Turn | It swings |
|---|---|---|---|---|
| too close to the wall on its right | above the target | positive | positive | left, away from the wall |
| too far from the wall | below the target | negative | negative | right, back toward the wall |
| at the right distance | equal to the target | zero | zero | nowhere: it drives straight |

A bigger error gives a sharper turn. Near the target the turn fades to nothing, so the robot settles into a straight line instead of weaving.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=wallfollow)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=wallfollow)

The wall runs along the bottom of the yard, and partway along it steps back by 18 cm. The side sensors on this robot point 70 degrees out from straight ahead, so they look well to the side. **Heavy robot** is ticked.

Try this:
1. Press **Run**. The robot starts too close. Watch it swing out, settle, and then find the wall again after the step.
2. Read the chart. How many seconds until the error stays small? Where on the chart is the step?
3. Let the run finish. At the far wall the robot turns the corner, and it bumps on the way. Keep that in mind. The next unit fixes it.

## Worked example

The program in the yard is this.

```python
target = 3000
gain = 0.0005

while timeRemaining(25):
    error = getObstacle("right") - target
    move(0.5, max(-0.5, min(0.5, error * gain)))
    log("error", error)
stop()
```

Follow it through the first seconds.

1. At the start the right sensor reads 5319. The error is $5319 - 3000 = 2319$: far too close.
2. The turn would be 2319 times 0.0005, which is about 1.16. The limit cuts it to 0.5, so the robot swings left as hard as the program allows.
3. The robot is heavy, so it swings too far. Within a second the wall is out of the sensor's sight, the reading is 0, and the error is −3000. The turn changes sign and brings the robot back. Each swing is smaller than the one before, and from about 4 seconds on the error stays within 300 of zero.
4. At the step the wall is suddenly further away. The reading drops, the error goes negative, and the robot swings right to close the gap. About 9 seconds later it is steady again.

Nobody told the program about the step. A loop that measures and corrects handles surprises it was never told about.

Now tune it. These are three runs in the yard.

| Gain | What happens |
|---|---|
| 0.00001 | The corrections are so weak that the robot wanders off and loses the wall. The reading falls to 0. |
| 0.00003 | It holds the wall, but slowly: the error is still over 300 after 8 seconds. |
| 0.0005 | The error is inside 300 by about 4 seconds, and after the step it is steady again in about 9. |

A much bigger gain, such as 0.01, does not crash here, because the limit of 0.5 caps every turn. Look at its chart, though: the line jitters back and forth across zero. The robot is twitching left and right instead of holding a line. On a real robot that wastes battery and wears the gears.

**With a real robot:** use a long, plain wall such as a hallway. Find your target by placing the robot at the gap you want and reading the side sensor. Start with a small gain.

## Your turn (faded example)

A wall follower has the wall on its right, `target = 3000` and `gain = 0.0005`. The right sensor reads 2400.

```text
error = ____ - 3000 = ____
turn  = ____ x 0.0005 = ____
the robot swings to its ____, ____ the wall
```

<details><summary>Answer</summary>

The error is $2400 - 3000 = -600$. The turn is $-600 \times 0.0005 = -0.3$. The robot swings to its right, toward the wall, because it was too far away.

</details>

## Say why

Why steer in proportion to the error? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Near the right gap the turn is gentle, so it doesn't overshoot much.
- Far off it is hard, so it gets back quickly.

</details>

## Practice

1. With `target = 3000` and `gain = 0.0005`, the right sensor reads 3800. What is the turn, and which way does the robot swing?

<details><summary>Answer</summary>

The error is 800 and the turn is $800 \times 0.0005 = 0.4$. Positive means left, away from the wall.

</details>

2. Your friend writes `error = target - getObstacle("right")` and keeps the rest. What does the robot do when it starts too close?

<details><summary>Answer</summary>

The error is now negative when the robot is too close, so the turn is negative and the robot swings right, into the wall. The sign of the error has to match the direction that fixes it.

</details>

3. You want the wall on the robot's **left** instead. Which two things change?

<details><summary>Answer</summary>

Read `getObstacle("left")`, and flip the sign of the turn: too close on the left needs a swing to the right, which is a negative turn. One way is `move(0.5, -error * gain)`.

</details>

4. In the yard, change the target to 4500 and run. Does the robot drive closer to the wall or further from it? Why?

<details><summary>Answer</summary>

Closer. A bigger reading means a nearer wall, so a bigger target asks for a smaller gap.

</details>

5. The reading is 0 when the wall is out of the sensor's range. With `target = 3000`, what error does the program see, and what does it do? Is that a good reaction?

<details><summary>Answer</summary>

The error is $-3000$, so the robot turns right as hard as the limit allows, looking for the wall. That works when the wall is just out of range. If there is no wall at all, the robot drives in circles, so a real program also needs a rule for "no wall found".

</details>

## Check yourself

1. Which way does a positive turn in `move()` swing the robot?
2. Why does the wall follower cope with a step it was never told about?
3. What on the chart tells you the gain is too small?

<details><summary>Answer</summary>

1. To its left.
2. It measures the gap again on every pass and corrects whatever error it finds.
3. The error takes a long time to shrink, or never gets small.

</details>

## Try it outside the lesson

**One thing to do today:** run one finger along a table next to its edge, keeping the same small gap, and notice which way you correct each time you drift.

**Worth keeping:** measure, correct, and measure again, with a bigger correction for a bigger error.

## Where this goes next

- The next lesson, [Follow a line](./03-follow-a-line.md), steers with the same three lines along a painted line, and shows what a bend asks of the gain.
- The robot bumped at the corner because a wall straight ahead is not the side sensor's job. Unit 10 gives the robot several behaviors and a rule for which one wins.

## Sources and credits

The programs, numbers and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. `log()` and the heavy robot belong to the yard. See [Credits](../../../credits.md).
