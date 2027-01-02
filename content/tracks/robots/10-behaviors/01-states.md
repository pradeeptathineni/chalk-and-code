---
id: robots.behaviors.states
title: "States"
summary: "Give a robot a few named states, draw how it moves between them, and turn the drawing into a loop."
level: 3
tags: [robots, python, decisions, states]
track: robots
unit: behaviors
prerequisites: [robots.decide.maze-runner, robots.decide.if-and-else]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - name the states a robot's job needs
> - draw a state diagram with an arrow for each change
> - write the diagram as one loop with a `state` variable

## From earlier lessons

- From [A maze runner](../06-robots-that-decide/03-maze-runner.md), unit 6: a rule decides only from what the robot senses now.
- From [If, elif and else](../06-robots-that-decide/01-if-and-else.md), unit 6: in one chain, only the first true branch runs.

In one if and elif chain, can two branches run in a pass?

<details><summary>Answer</summary>

No.

</details>

## Start here

First, one from daily life. A traffic light is showing red. Which color does it show when it is time to go?

<details><summary>Answer</summary>

Green. You already know this one.

</details>

A set of traffic lights is never confused about what it is doing. It is green, or yellow, or red, and it knows what makes it change. Now think of your maze runner halfway through a run. Is it looking for a wall, or in the middle of a turn, or finished? Where in the program is that written down?

## The common wrong idea

"A robot's program is a list of steps, so a bigger job is a longer list." It feels right because every program so far ran from top to bottom. But a job like "search the room until you find the lamp" has no fixed order. The robot may turn six times or sixty before it finds the light. A list of steps cannot say that. The robot needs to know what it is doing right now, and what would make it do something else.

## The idea

A **state** is a name for what the robot is doing right now. A robot hunting for a lamp needs four.

| State | What the robot does | What makes it change |
|---|---|---|
| search | drives forward | bright light ahead: go to **found**. A wall ahead: go to **turn** |
| turn | turns left a fixed amount | finished turning: go back to **search** |
| found | stops and beeps | done beeping: go to **done** |
| done | nothing | nothing: the program ends |

A **state diagram** is that table as a drawing. Each state is a circle. Each change is an arrow from one circle to another, with the reason written on it.

```text
             wall ahead
          +-------------> (turn)
          |                  |
       (search) <------------+
          |      turn finished
          | bright light
          v
       (found) -----------> (done)
                 beeped
```

Draw the diagram before you write any code. If you cannot say what moves the robot out of a state, the robot will be stuck in it.

In code, the state is a variable that holds a name. One loop looks at it on every pass and does that state's small job.

```python
state = "search"
while timeRemaining(60):
    if state == "search":
        ...
    elif state == "turn":
        ...
```

Changing the state is one line: `state = "turn"`. On the next pass the loop does the new state's job.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=states)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=states)

The lamp is in the far part of a room, behind a long wall.

Try this:
1. Before you press **Run**, put a finger on **search** in the diagram above. Run the program and move your finger each time the robot changes state.
2. Count the turns the robot makes before it finds the lamp.
3. Drag the lamp somewhere else and run again. The same four states still do the job.

## Worked example

The program in the yard is the diagram, one branch for each circle.

```python
state = "search"
while timeRemaining(60):
    if state == "search":
        forward(0.6)
        if getLight("center") < 500:
            state = "found"
        elif getObstacle("center") > 4500:
            state = "turn"
    elif state == "turn":
        turnLeft(0.5, 0.5)
        state = "search"
    elif state == "found":
        stop()
        beep(0.4, 880)
        state = "done"
    else:
        break
stop()
```

Follow the first few seconds.

1. The state is "search". The robot drives. The light is dim and nothing is close, so the state stays "search" and the loop comes around again.
2. After about 2.5 seconds the long wall is close. The second test is true, so the state becomes "turn".
3. On the next pass the "turn" branch runs: a left turn of 75 degrees. Then the state goes straight back to "search".
4. This repeats. In the yard the robot turns 6 times, and after about 28 seconds the center light reading drops below 500. The state becomes "found", the robot beeps, and "done" ends the loop.

Each arrow in the diagram is one line that sets `state`. Count them: four arrows, four lines. If your code has a line that sets a state and your diagram has no arrow for it, one of the two is wrong.

**With a real robot:** print the state each time it changes. When the robot does something odd, the last line printed tells you which branch to read.

## Your turn (faded example)

Add a state so the robot backs away from a wall before it turns. Fill in the blanks.

```text
new state: "back"
arrow into it:   from ____, when ____
what it does:    backward(0.5, 0.4)
arrow out of it: to ____
```

<details><summary>Answer</summary>

The arrow into "back" comes from "search", when a wall is ahead. It replaces the old arrow from "search" to "turn". The arrow out goes to "turn", and "turn" still goes back to "search". In code, "search" sets `state = "back"`, and a new branch runs `backward(0.5, 0.4)` and then sets `state = "turn"`.

</details>

## Say why

Why does a robot need to remember a state? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The same reading can call for different moves at different times.
- The state says what it is in the middle of doing.

</details>

## Practice

1. In the program above, which state is the robot in for most of a run?

<details><summary>Answer</summary>

"search". The turn takes half a second each time and the beep takes less, so nearly all of the 28 seconds is spent driving and checking.

</details>

2. A friend deletes the line `state = "search"` from the "turn" branch. What does the robot do?

<details><summary>Answer</summary>

Once it reaches a wall it turns left forever. Nothing moves it out of "turn", so the loop runs that branch on every pass. In the diagram, that is a circle with no arrow leaving it.

</details>

3. In "search", the light test comes before the wall test. The lamp stands close to a wall. Why does that order matter?

<details><summary>Answer</summary>

Near the lamp both tests can be true at once. With the light test first, the robot goes to "found". With the wall test first, it would turn away from the lamp it had just reached.

</details>

4. Draw the state diagram for a robot that waits for a clap, drives forward for 3 seconds, then waits again.

<details><summary>Answer</summary>

Two circles: "wait" and "drive". An arrow from "wait" to "drive" labeled "clap heard", and an arrow from "drive" back to "wait" labeled "3 seconds passed".

</details>

5. Why does the loop use `while timeRemaining(60)` when the "done" state already ends it?

<details><summary>Answer</summary>

If the lamp is never found, "done" is never reached. The time limit ends the run anyway, so the robot does not search forever.

</details>

## Check yourself

1. What is a state?
2. What does an arrow in a state diagram stand for?
3. How many places in the code should change the state for a diagram with five arrows?

<details><summary>Answer</summary>

1. A name for what the robot is doing right now.
2. A change from one state to another, with the reason for it.
3. Five, one for each arrow.

</details>

## Try it outside the lesson

**One thing to do today:** pick a daily routine, such as getting ready for bed, and draw three of its states as circles, with an arrow and a reason for each change.

**Worth keeping:** for every state, know what will move you out of it.

## Where this goes next

- [Which behavior wins](./02-which-behavior-wins.md): what to do when two rules want the wheels at once.

## Sources and credits

The programs, numbers and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. See [Credits](../../../credits.md).
