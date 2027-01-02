---
id: robots.hello-robot.wake-it-up
title: "Wake the robot up"
summary: "Connect to the robot, give it commands in order and predict what it will do."
level: 0
tags: [robots, python]
track: robots
unit: hello-robot
prerequisites: []
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - say what a command is and write one correctly
> - connect to a robot, or open the on-screen one
> - predict what a short program will do, top to bottom

## Start here

First, one from daily life. You ask a friend to sit down and then stand up. Which do they do first?

<details><summary>Answer</summary>

Sit down, because you asked for that first. You already know this one. A robot takes its list in order too.

</details>

You want a friend across the room to clap twice. You say it, they do it. Now imagine a friend who only understands a handful of exact words, spelled exactly right. How would you talk to them?

That friend is the robot.

## The common wrong idea

"The robot knows what I mean." It feels right because people fill in gaps for you all the time. A computer does not. `beep(1, 880)` works. `Beep(1, 880)` or `beep(1 880)` is an error, because the capital letter and the missing comma change the message.

## The idea

A **command** is one instruction with a name and brackets. The values inside the brackets tell it how.

A **program** is a list of commands. The robot does them **one at a time, top to bottom**, and finishes one before it starts the next.

The robot in these lessons is a Scribbler, programmed in Python with a library called **Myro**. A library is a box of ready-made commands. Two lines start a session with a real robot:

```text
from myro import *
initialize("com3")
```

The first line opens the box. The second connects your computer to the robot. `com3` is only an example: use the port your own computer gives the robot. Some setups spell the library `Myro` with a capital M, so follow the one you have.

No robot? The on-screen robot yard is already connected. You can leave out `initialize`.

**With a real robot:** put it on the floor, not a table, so it can't drive off an edge. Ask an adult to fit the batteries, using a matching fresh set. Mixing old and new batteries, or different kinds, can make them leak or get hot.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=hello)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=hello)

Press **Run** on the hello program.

Try this:
1. Before you press Run, say out loud what will happen and in what order.
2. Swap the two `beep` lines. Predict, then run.
3. Break it on purpose: change `beep` to `Beep`. Read the message. Which line does it name?

## Worked example

Read this program the way the robot does.

```python
from myro import *

beep(0.5, 440)
wait(1)
beep(0.5, 880)
```

1. `from myro import *` loads the commands. Nothing moves or sounds yet.
2. `beep(0.5, 440)` makes a sound for half a second. 440 sets how high it is. It is how many times a second the speaker shakes back and forth, and more shakes make a higher sound.
3. `wait(1)` does nothing for one second. The robot is not broken, it is waiting.
4. `beep(0.5, 880)` makes a higher sound for half a second.

From the first sound to the end takes $0.5 + 1 + 0.5 = 2$ seconds.

## Your turn (faded example)

```python
beep(1, 500)
wait(0.5)
beep(1, 500)
wait(0.5)
beep(2, 700)
```

How many sounds do you hear? How long does the whole program take?

<details><summary>Answer</summary>

Three sounds. The times add: $1 + 0.5 + 1 + 0.5 + 2 = 5$ seconds. The two `wait` lines make silence, so they count toward the time but not the sounds.

</details>

## Say why

Why does swapping two lines change what the robot does? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The robot does one command at a time, from top to bottom.
- It finishes each one before the next, so the order of the lines is the order of the actions.

</details>

## Practice

1. Write a command that makes the robot wait three seconds.

<details><summary>Answer</summary>

`wait(3)`. The name is `wait` and the value in the brackets is the number of seconds.

</details>

2. Find the mistake: `beep(1, 880`

<details><summary>Answer</summary>

The closing bracket is missing. Every `(` needs a matching `)`.

</details>

3. A program is `beep(1, 300)` then `beep(1, 900)`. Do you hear both sounds together or one after the other?

<details><summary>Answer</summary>

One after the other: low for one second, then high for one second. A program runs top to bottom.

</details>

4. A friend plays the robot and knows only `step`, `turn left` and `clap`. Write a program that gets them to take two steps, turn and clap. Then say what happens if you write `jump`.

<details><summary>Answer</summary>

`step`, `step`, `turn left`, `clap`. `jump` is not one of the words your robot knows, so a fair robot stops and says it does not understand. A real program does the same with an error.

</details>

## Check yourself

1. What is a command?
2. In what order does a program run?
3. What does `initialize` do?

<details><summary>Answer</summary>

1. One instruction with a name and brackets, such as `wait(1)`.
2. One line at a time, from the top to the bottom.
3. It connects your computer to a real robot.

</details>

## Try it outside the lesson

**One thing to do today:** write three exact instructions for something you do often, such as washing your hands, and read them back in order from top to bottom.

**Worth keeping:** a program runs one command at a time, from top to bottom.

## Where this goes next

- [Beep: time and pitch](./02-beeps.md)

## Sources and credits

The programs, activities and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. The robot yard is a simplified model with round numbers, so a real robot will differ. See [Credits](../../../credits.md).
