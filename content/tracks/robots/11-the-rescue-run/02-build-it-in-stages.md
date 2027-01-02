---
id: robots.rescue-run.build-it-in-stages
title: "Build it in stages"
summary: "Write the rescue robot one state at a time, test each stage before the next, and see what each added rule fixes."
level: 3
tags: [robots, python, engineering, states]
track: robots
unit: rescue-run
prerequisites: [robots.rescue-run.design-it, robots.behaviors.which-behavior-wins, robots.robots-eye.find-a-color, robots.behaviors.safe-stops]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 60
---

> **After this lesson you can:**
> - split a long job into stages, each with one task and one way out
> - hold a place for an unwritten stage so the rest can be tested
> - add one rule at a time and say, from a test, what that rule fixed

## From earlier lessons

- From [Design it](./01-design-it.md), unit 11: write down what must be true before you choose a design.
- From [Which behavior wins](../10-behaviors/02-which-behavior-wins.md), unit 10: the order of the rules is the design.
- From [Find a color](../05-the-robots-eye/03-find-a-color.md), unit 5: count the matching pixels to learn if it is there, and average their x to learn where.
- From [Safe stops](../10-behaviors/03-safe-stops.md), unit 10: every waiting loop needs another way to end.

The pixel count is 0. Is the color in view?

<details><summary>Answer</summary>

No.

</details>

## Start here

First, one from daily life. You add one new ingredient to a soup you have made before, and now it tastes odd. What do you suspect first?

<details><summary>Answer</summary>

The new ingredient. You already know this one.

</details>

You type seventy lines for the whole rescue, press Run, and the robot spins in a circle by the start. Which of the seventy lines is wrong? Now suppose you had typed ten lines, tested them, and then added ten more before the spinning began. Where would you look?

## The common wrong idea

"Write the whole program first, then fix what's broken." It feels faster because testing takes time and the typing is the fun part. But a mistake in new code hides among every line you have not tested, and two mistakes can cover for each other. People who build software for a living add a small piece, test it, and only then add the next. The testing is how they go fast.

## The idea

### Stages

The rescue has four jobs in a row. Each becomes a **state**, as in [States](../10-behaviors/01-states.md), and each state needs two things written down before any code: its one task, and the event that ends it.

| State | Its one task | It ends when | Next |
|---|---|---|---|
| cross | drive to the far room and face up it | something is close ahead and the turn is done | search |
| search | turn until the camera sees red | more than 3 red pixels | approach |
| approach | steer at the red plate | the red fills the picture: beep | home |
| approach | | the red is lost | search |
| home | get back to the lamp | the center light reading is under 150 | done |

Five arrows, so five lines in the program set `state`.

### A placeholder for what isn't written yet

The program you open below has `cross`, `search` and `approach` written. Its `home` looks like this:

```python
    elif state == "home":
        # your homing behavior goes here
        stop()
        break
```

This is a **stub**: the smallest piece of code that stands where the real one will go. It does nothing useful, and it does it safely. The wheels stop and the loop ends. Because the stub is there, the first three stages can be run and tested today. Without it the robot would reach `home`, find no code for that state, and what happens next would depend on luck.

### Hand-offs

Where one stage ends is where the next begins, so they have to agree. `cross` ends with the robot facing up the far room, because `search` begins by turning right and looking for red, and the plates are on the wall to its right. `approach` ends with the robot nose-on to the east wall, facing away from home. So `home` cannot begin by driving forward. Its first job is to turn until it can see the lamp at all.

Most bugs in a staged program live at the hand-offs. When a stage that worked alone fails after the one before it, look at where the robot was standing and which way it faced at the change.

### How the search and approach work

`redAt()` takes a picture and answers with two numbers: how many pixels are red, and the middle column of the red ones. The picture is 32 columns wide, so column 16 is straight ahead.

```python
    elif state == "approach":
        seen = redAt()
        if seen[0] > 200:
            stop()
            beep(0.5, 880)
            state = "home"
        elif getObstacle("center") > 6000 or getStall():
            backward(0.5, 0.5)
        elif seen[0] == 0:
            stop()
            state = "search"
        else:
            move(0.6, (16 - seen[1]) * 0.02)
```

The last line is the steering from [Bigger error, bigger move](../09-smooth-control/01-bigger-error-bigger-move.md). The error is how far the red is from column 16, and the turn grows with it. The count is the robot's ruler: a plate far away is a few red pixels, and a plate close up is hundreds. More than 200 means close enough to signal. The beep is inside this state, right after the check, so the robot never beeps unless red is filling its eye. That one placement is what keeps requirement R3, no false alarms.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=rescue&step=2)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=rescue&step=2)

If you kept a robot in [Design it](./01-design-it.md), its gearing and its `quarter` are already set here.

Try this:
1. Press **Run** and name each state out loud as the robot enters it. It should stop after the beep.
2. Press **Test 10 runs**. The Signal column should say yes ten times and the Home column no ten times. Three stages are now tested.
3. Replace the stub with the first homing version from the worked example below. Run it a few times, then test ten runs.
4. Add the second rule, test, then the third rule, test. Press **Keep my robot** each time a version does better than the last.

## Worked example

Homing is built in three versions. Each adds one rule, and each was tested before the next was written. The numbers are from the balanced robot with wobble and noise on.

**Version 1: seek the light.** Turn until some sensor sees the lamp, then steer at it. Stop when the center reading is under 150.

```python
    elif state == "home":
        light = getLight()
        if light[1] < 150:
            stop()
            state = "done"
        elif min(light) > 2900:
            turnLeft(0.4, quarter / 3)
        else:
            turn = (light[2] - light[0]) * 0.0008
            move(0.7, max(-0.5, min(0.5, turn)))
```

Test: home in 7 of 20 runs, about one in three. Every one of the 7 was a run where the red plate hung at the bottom of the wall, with a straight line back to the lamp. From the other two places the tall wall is in the way. The robot drives into it and stays there, pushing, until the time runs out.

**Version 2: add an escape.** A stall check goes above the seeking, because it is more urgent. This is the order from [Which behavior wins](../10-behaviors/02-which-behavior-wins.md).

```python
        elif getStall():
            backward(0.6, 0.5)
            turnLeft(0.5, quarter / 2)
```

Test: home in 20 of 20 runs. Requirement R4 is met. But the robot gets home by hitting the wall, backing off, and hitting it again a little further along. The count depends on where the red plate hangs: none from the bottom, about 5 from the middle, and close to 30 from the top, which is about 11 a run on average. It passes the "must" and does badly on the "should".

**Version 3: add a wall rule.** See the wall before touching it. If something is close ahead, turn left until the way is clear, then drive on for a while before looking for the lamp again.

```python
        elif getObstacle("center") > 4500:
            while getObstacle("center") > 2500:
                turnLeft(0.5, quarter / 3)
            steps = 0
            while steps < 20 and getObstacle("center") < 4500:
                forward(0.8)
                steps += 1
            stop()
```

This goes below the stall check and above the seeking. Test: home in 40 of 40 runs, in about 42 seconds, with about 4 bumps a run on average.

| Version | Home | Bumps in a run | What the test showed |
|---|---|---|---|
| 1: seek | 7 of 20 | under 1 | trapped behind the tall wall |
| 2: seek and escape | 20 of 20 | about 11 on average | gets home by bumping along the wall |
| 3: seek, escape, wall rule | 40 of 40 | about 4 on average | goes around the wall, clips its end |

Two things in version 3 are worth a second look.

The inner loop counts. `while steps < 20` gives the drive past the wall a limit, so a robot facing open floor cannot drive forever. A loop that waits on a sensor should have a second way out, as in [Safe stops](../10-behaviors/03-safe-stops.md). The turning loop above it has none: a failed sensor would leave the robot turning, so give it a count too when you build your own.

"Turn left" is a choice made from the map. A robot facing the lamp meets the tall wall with the gap on its left. In another building the gap could be on the right, and this rule would lead the robot away from it. The program fits this yard. A program that had to work in any building would need to remember more.

The bumps that are left all happen in one place: the end of the tall wall, which the robot clips as it turns for home. No sensor in this program looks there. That is next lesson's problem, and it is where your side sensors come in.

**With a real robot:** keep a copy of every version that works, with a number in its name. When version 4 turns out worse than version 3, you want version 3 back in one step.

## Your turn (faded example)

A delivery robot has the states `load`, `drive`, `unload`. Only `load` is written. Write stubs for the other two so the program can be tested now, and say what the test can and cannot show.

```text
    elif state == "drive":
        ____
        ____
    elif state == "unload":
        ____
        ____
The test can show: ____
The test cannot show: ____
```

<details><summary>Answer</summary>

Each stub is `stop()` then `break`. The test can show that `load` does its task and hands over to `drive`. It cannot show anything about driving or unloading, because those are not written.

</details>

## Say why

Why add only one piece before testing? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A new failure then belongs to that piece.
- You can also see what it fixed.

</details>

## Practice

1. Version 1 came home in 7 of 20 runs. A classmate says the homing code "works about a third of the time, so it has a random bug". What is the real reason?

<details><summary>Answer</summary>

Nothing in the code is random. The plates change places, and the code only works from the bottom place, where no wall is between the robot and the lamp. The plate hangs there in about one run in three.

</details>

2. In `approach`, the line `elif seen[0] == 0:` sends the robot back to `search`. What would happen without it if a missed reading made the robot swing away from the plate?

<details><summary>Answer</summary>

`redAt()` answers column 16 when it sees no red, so the error is 0 and the robot drives straight ahead at whatever is in front of it, with no way back to looking.

</details>

3. Why is the stall check above the wall rule, and the wall rule above the seeking?

<details><summary>Answer</summary>

Most urgent first. A stalled motor needs dealing with at once. A wall ahead matters more than the lamp, because steering at the lamp is what drives the robot into the wall.

</details>

4. You add the wall rule and the stall check to the stub at the same time, and the robot now spins in place. Why is that harder to fix than it needed to be?

<details><summary>Answer</summary>

Two new rules arrived together, so the fault could be in either one or in how they meet. Added one at a time, the spinning would have started right after the rule that caused it.

</details>

5. The robot's center light reading falls to 140 while it is still in `approach`, far from the lamp, because a window is behind the plate. Does the robot think it is home?

<details><summary>Answer</summary>

No. The check `light[1] < 150` is only read in the state `home`. A state decides which readings matter right now, which is why the same reading can mean two things at two times.

</details>

## Check yourself

1. What two things do you write down for a state before coding it?
2. What is a stub for?
3. After adding a rule, what do you do before adding another?

<details><summary>Answer</summary>

1. Its one task, and the event that ends it.
2. It holds the place of code that isn't written, safely, so everything before it can be tested.
3. Test, and keep the version if it is better.

</details>

## Try it outside the lesson

**One thing to do today:** split one job, such as making a sandwich, into stages, and name the event that ends each one.

**Worth keeping:** add one piece, test it, and only then add the next.

## Where this goes next

- [Test it like an engineer](./03-test-it-like-an-engineer.md): ten runs, a table, and one change at a time.

## Sources and credits

The yard, the job, the programs, the numbers and the problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. See [Credits](../../../credits.md).
