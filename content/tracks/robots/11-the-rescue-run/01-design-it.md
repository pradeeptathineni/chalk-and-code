---
id: robots.rescue-run.design-it
title: "Design it"
summary: "Turn a rescue job into requirements you can measure, then choose the robot's gearing by predicting trip times and checking them."
level: 3
tags: [robots, python, engineering, design]
track: robots
unit: rescue-run
prerequisites: [robots.behaviors.safe-stops, robots.driving.never-quite-square, robots.motors-and-power.motors-and-gears, robots.driving.forward-and-stop]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 50
---

> **After this lesson you can:**
> - write requirements that a test can pass or fail
> - predict a trip time from speeds and distances before running anything
> - choose between designs with a table, and say what your choice costs

## From earlier lessons

- From [Safe stops](../10-behaviors/03-safe-stops.md), unit 10: every loop that waits for something needs another way to end.
- From [Why the square never comes out square](../02-driving/03-never-quite-square.md), unit 2: timed moves drift, so measure.
- From [Motors and gears](../08-motors-and-power/01-motors-and-gears.md), unit 8: gears trade speed for push.
- From [Forward, backward and stop](../02-driving/01-forward-and-stop.md), unit 2: at a steady speed, distance is speed times time.

120 cm at 20 cm each second takes how long?

<details><summary>Answer</summary>

6 seconds.

</details>

## Start here

First, one from daily life. You can go somewhere by a short muddy path or a longer dry one. Is the shorter path always the quicker one?

<details><summary>Answer</summary>

No, mud can slow you down. You already know this one.

</details>

A robot is sent into a building to find someone and come back out. Three people are arguing about how to build it. One wants the fastest motors. One wants the strongest. One says it doesn't matter, the program will sort it out. How could they settle it without building all three?

## The common wrong idea

"The robot with the highest top speed finishes first." It feels right because a race on an empty floor works that way. A job is not an empty floor. A trip time depends on how far the robot must go, what the floor is like on the way, and how long its turns take. A fast robot that has to go the long way around can lose to a slower one that goes straight.

## The idea

### The job

This is the rescue yard. One square is 20 cm.

- The robot starts at the bottom left, next to a lamp. The lamp marks home.
- Two walls split the yard into rooms. A strip of gravel lies across the short way east.
- Three colored plates hang on the far wall: red, green and blue. They change places on every run.
- The robot must reach the far room, signal with a beep at the red plate, and come home.

### Requirements

A wish says "the robot should be good at rescues". A **requirement** says something a referee can check with yes or no, or with a number. Engineers write the job down this way before they design anything, because a design can only be judged against something written.

| # | The robot must | How it is checked |
|---|---|---|
| R1 | reach the far room | the referee marks "Far room: yes" |
| R2 | beep or speak within 48 cm of the red plate | "Signal at the red card: yes" |
| R3 | never signal at a green or blue plate | "False alarms: 0" |
| R4 | come back within 45 cm of the lamp after signaling | "Home: yes" |
| R5 | finish inside 180 seconds | the time beside "Home" |
| R6 | do all of that in at least 8 runs out of 10, with wobble and sensor noise on | the **Test 10 runs** table |

One more line is a goal, not a pass or fail: as few bumps as it can manage. Requirements use "must". Goals use "should". Keep them apart, because a design that fails a "must" is out, however well it does on a "should".

R6 is the one beginners leave out. A robot that worked once has not met a requirement. It has had one good day.

### Two choices

You may change two things about the robot's body.

**Gearing.** The same motor can be geared for speed or for push, as you worked out in [Motors and gears](../08-motors-and-power/01-motors-and-gears.md).

| Gearing | Top speed | Full-speed turning | On gravel it keeps |
|---|---|---|---|
| Fast | 30 cm/s | 450° a second | 5% of its speed |
| Balanced | 20 cm/s | 300° a second | 25% of its speed |
| Strong | 12 cm/s | 180° a second | all of its speed |

Gravel drags hard on the wheels. Fast gearing has the least push, so the drag takes most of its speed.

**Where the side sensors point.** They can look 20°, 40° or 70° out from straight ahead. A narrow angle sees further forward. A wide angle sees what is beside the robot.

Every choice here has a cost. That is what makes it a design choice. If one option were best at everything, there would be nothing to decide.

### Predict before you build

You do not have to guess which gearing is quickest to the far room. You can work it out.

The short way east is 145 cm: 125 cm of plain floor and 20 cm of gravel. The program drives at speed 0.8, then makes one quarter turn at speed 0.5.

Time is distance divided by speed. Take the balanced robot. At speed 0.8 it moves at 0.8 of 20 cm/s, which is 16 cm/s. On gravel it keeps a quarter of that, 4 cm/s.

- Floor: 125 cm at 16 cm/s takes about 7.8 seconds.
- Gravel: 20 cm at 4 cm/s takes 5 seconds.
- The turn: at speed 0.5 it turns 150° a second, so 90° takes 0.6 seconds.

Add them: about 13.4 seconds.

That 0.6 is a number the program needs. It is stored in a variable called `quarter`, and every turn in the program is built from it. Change the gearing and `quarter` must change too, or every turn comes out wrong.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=rescue&step=1)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=rescue&step=1)

The program here is only the first stage. It drives east until something is close ahead, turns to face up the far room, and ends.

Try this:
1. Leave the gearing on **Balanced** and press **Run**. Read **Time** when the robot stops. Compare it with the prediction of about 13.4 seconds.
2. Before you change anything, predict the strong robot's time with the same three steps. Then choose **Strong**, change the second line to `quarter = 1.0`, and run it.
3. Do the same for **Fast** with `quarter = 0.4`. Watch the robot on the gravel, and watch `getStall()` under the yard while it is there.
4. Change **Side sensors point** and run again. The time stays within a few tenths of a second. Say why.
5. Choose the gearing you want to build with, set `quarter` to match it, and press **Keep my robot**. Your design and your quarter turn will be waiting in the next lesson.

## Worked example

Here are the three predictions side by side, with what the yard measured.

| Gearing | Speed on floor | Speed on gravel | Floor, 125 cm | Gravel, 20 cm | Turn | Predicted | Measured |
|---|---|---|---|---|---|---|---|
| Fast | 24 cm/s | 1.2 cm/s | 5.2 s | 16.7 s | 0.4 s | 22.3 s | 22.0 to 22.3 s |
| Balanced | 16 cm/s | 4 cm/s | 7.8 s | 5.0 s | 0.6 s | 13.4 s | 13.4 to 13.6 s |
| Strong | 9.6 cm/s | 9.6 cm/s | 13.0 s | 2.1 s | 1.0 s | 16.1 s | 16.0 to 16.2 s |

The fast robot is the slowest of the three. It wins on the floor by a wide margin and then crawls through 20 cm of gravel for almost 17 seconds. The measured times agree with the predictions to within a few tenths of a second, so the arithmetic can be trusted for the next question.

Could the fast robot skip the gravel? There is a long way around: up the first room, across the top of the short wall, down again, and through the gap under the tall wall. It is about 332 cm, with five quarter turns in place of one.

- Fast, the long way: 332 cm at 24 cm/s takes about 13.8 seconds, and five turns of 0.4 seconds add 2.0. About 15.8 seconds. The yard measured 15.5 to 16.2.
- Balanced, the short way: 13.4 seconds.

Even with its best route, the fast robot reaches the far room later than the balanced one. And the long way has five timed turns, each a little off when wobble is on. You met that in [Never quite square](../02-driving/03-never-quite-square.md).

Now the trip home, which the table above leaves out. The robot must come back across the same yard. A fast robot on gravel moves so slowly that its stall check reports it as stuck. So it either trusts the gravel and risks never arriving, or goes the long way twice.

This is a **decision table**. Each row is a design, each column is something the job cares about, and each cell holds evidence, not a feeling.

| Design | To the far room | Crosses gravel on the way home | Timed turns on the way out | What it costs |
|---|---|---|---|---|
| Fast, short way | 22.3 s | no, it reads as stalled | 1 | may never get home |
| Fast, long way | 15.8 s | not needed | 5 | more turns to go wrong, a harder program |
| Balanced, short way | 13.4 s | yes, slowly | 1 | 5 seconds spent on each gravel crossing |
| Strong, short way | 16.1 s | yes, at full speed | 1 | slow everywhere else |

On this evidence balanced by the short way is the first design to try, with strong as the safe second choice. That is a prediction too. Only R6, the ten runs, can confirm it, and that is the last lesson of this unit.

The side sensors got no column, because the first stage never reads them. A choice that the program does not use cannot matter yet. It will matter when the robot has to squeeze past the end of a wall on its way home.

**With a real robot:** measure the quarter turn. Tape a line on the floor, run `turnLeft(0.5, 0.6)`, and adjust the time until the robot ends square to the line. The number changes with the floor and the battery, so measure it on the day.

## Your turn (faded example)

A different yard has a short way of 200 cm, of which 40 cm is gravel. Predict the balanced robot's time to cross at speed 0.8, with no turn.

```text
floor: ____ cm at 16 cm/s takes ____ s
gravel: 40 cm at ____ cm/s takes ____ s
total: ____ s
```

<details><summary>Answer</summary>

Floor: 160 cm at 16 cm/s takes 10 s. Gravel: 40 cm at 4 cm/s takes 10 s. Total: 20 s. The gravel is a fifth of the distance and half of the time.

</details>

## Say why

Why can the fastest motor lose the run? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Speed depends on the floor as well as the motor.
- On gravel a motor with little push slows badly.

</details>

## Practice

1. Rewrite this wish as a requirement a referee could check: "The robot should not take too long."

<details><summary>Answer</summary>

"The robot must be home within 180 seconds." It names a number and a place, so one run can pass or fail it.

</details>

2. A strong robot drives 96 cm of plain floor at speed 0.8. How long does it take?

<details><summary>Answer</summary>

At speed 0.8 it moves at 9.6 cm/s. 96 cm at 9.6 cm/s takes 10 seconds.

</details>

3. You switch from Balanced to Strong and leave `quarter = 0.6`. The strong robot turns 90° a second at speed 0.5. How far does each "quarter turn" now go, and what will the robot do at the far wall?

<details><summary>Answer</summary>

0.6 seconds at 90° a second is 54°, a little over half of a quarter turn. The robot ends up facing the wrong way and its next stage starts from a bad heading.

</details>

4. A classmate says, "My fast robot crossed the gravel in the first stage, so gravel is fine for it." What did the first stage not test?

<details><summary>Answer</summary>

The trip home. The first stage has no stall check, so the robot just crawls through. The homing stage does check for a stall, and a fast robot on gravel reads as stalled.

</details>

5. Why does the decision table say "more turns to go wrong" for the long way, when each turn takes the fast robot only 0.4 seconds?

<details><summary>Answer</summary>

The cost is not the time. Each timed turn ends a few degrees off when the motors wobble, and the errors add up. Five turns leave the robot less sure of its heading than one.

</details>

## Check yourself

1. What is the difference between a requirement and a goal?
2. Which three numbers do you need to predict a trip time over mixed floor?
3. Why must `quarter` change when the gearing changes?

<details><summary>Answer</summary>

1. A requirement is a "must" that a test passes or fails. A goal is a "should" that you try to do well on.
2. The distance of each kind of floor, the robot's speed on each, and the time its turns take.
3. Gearing changes how fast the robot turns, so the same number of seconds turns it through a different angle.

</details>

## Try it outside the lesson

**One thing to do today:** turn one wish, such as being ready on time, into a requirement someone could check with a number or a yes or no.

**Worth keeping:** write down what must be true before you choose a design.

## Where this goes next

- [Build it in stages](./02-build-it-in-stages.md): write the search and the trip home, one stage at a time.

## Sources and credits

The yard, the job, the programs, the numbers and the problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. See [Credits](../../../credits.md).
