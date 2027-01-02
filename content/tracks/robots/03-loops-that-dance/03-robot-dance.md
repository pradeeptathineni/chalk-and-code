---
id: robots.loops-that-dance.robot-dance
title: "A robot dance set to beeps"
summary: "Plan a routine on a timeline, loop through a list of notes and keep moves in time."
level: 2
tags: [robots, python, loops]
track: robots
unit: loops-that-dance
prerequisites: [robots.loops-that-dance.build-your-moves, coding.lists-and-text.lists, coding.lists-and-text.walking-through-a-list, robots.driving.forward-and-stop]
sims: [robot-yard]
sources:
  - { title: "Python tutorial, control flow", url: "https://docs.python.org/3/tutorial/controlflow.html", license: "PSF-2.0", use: reference }
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - loop over a list of notes
> - time moves and beeps so they fit a beat
> - plan a routine before coding it

## From earlier lessons

- From [Build your own moves](./02-build-your-moves.md), unit 3: def teaches the word; calling it does the moves.
- From [Lists: many values, one name](../../coding/08-lists-and-text/01-lists.md), unit 8 of Coding: the first item in a list is at position 0.
- From [Walking through a list](../../coding/08-lists-and-text/02-walking-through-a-list.md), unit 8 of Coding: a `for` loop can take a list's items one at a time.
- From [Forward, backward and stop](../02-driving/01-forward-and-stop.md), unit 2: wheels that are set turning keep turning until told otherwise.

What does a def do before it is called?

<details><summary>Answer</summary>

It only saves the steps.

</details>

## Start here

First, one from daily life. You clap on each beat of a song, and the song speeds up. Do your claps come closer together or farther apart?

<details><summary>Answer</summary>

Closer together. You already know this one.

</details>

Clap a steady beat: one clap every half second. Can you do one small move on each clap? What goes wrong if a move takes longer than the gap?

## The common wrong idea

"The beep and the move happen together if I write them next to each other." It feels right because in a real dance, music and steps go together. One line finishes before the next begins. `beep(1, 440)` then `forward(1, 1)` is one second of sound, **then** one second of driving.

## The idea

To move and beep at the same time, start the motors **without** a time, beep, then stop:

```python
forward(0.5)
beep(1, 440)
stop()
```

`forward(0.5)` sets the wheels and the program goes straight on to the beep. The robot drives for as long as the beep lasts.

A **list** holds several values in order. A loop can walk through it:

```python
for note in [440, 550, 660]:
    beep(0.3, note)
```

Music counts in **beats**. At 120 beats a minute there are 2 each second, so a beat lasts 0.5 seconds. Make each move fit a whole number of beats and your routine stays in time.

Plan on paper first:

| Part | Move | Beats | Seconds |
|---|---|---|---|
| Intro | three notes | 3 | 1.5 |
| Verse | wiggle | 4 | 2.0 |
| End | spin and long beep | 4 | 2.0 |

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=dance)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=dance)

Tick **Play sounds** and run the dance.

Try this:
1. Change the list of notes. Does the number of wiggles change when you add a fourth note?
2. Make the robot spin **while** the last long beep plays.
3. Add a third verse by changing one number.

## Worked example

A four beat wiggle that sings while it moves.

```python
def wiggle_song():
    for note in [440, 660]:
        turnLeft(0.5)
        beep(0.5, note)
        turnRight(0.5)
        beep(0.5, note)
    stop()

wiggle_song()
```

1. The list has two notes, so two passes.
2. Each pass turns left for half a second, then right for half a second.
3. Total: $2 \times (0.5 + 0.5) = 2$ seconds, which is 4 beats at 120 a minute.
4. `stop()` matters: without it the robot keeps turning right.

## Your turn (faded example)

Make the robot drive forward for 3 beats at 120 beats a minute while playing one note.

```text
forward(0.5)
beep(____, 550)
____()
```

<details><summary>Answer</summary>

Three beats are $3 \times 0.5 = 1.5$ seconds: `beep(1.5, 550)`, then `stop()`.

</details>

## Say why

Why start the motors with no time to beep while dancing? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- One line finishes before the next.
- Motors started without a time stay on, so the beep plays as the robot moves.

</details>

## Practice

1. At 120 beats a minute, how long is 8 beats?

<details><summary>Answer</summary>

$8 \times 0.5 = 4$ seconds.

</details>

2. How long does this take? `for note in [300, 400, 500, 600]:` then `beep(0.25, note)`.

<details><summary>Answer</summary>

Four notes of 0.25 seconds: 1 second.

</details>

3. At 60 beats a minute you want a full spin in yard values to last exactly 2 beats. What turn speed fills 2 seconds?

<details><summary>Answer</summary>

One beat is 1 second, so the spin must take 2 seconds: $360 \div 2 = 180$ degrees per second. That is speed $180 \div 300 = 0.6$: `turnLeft(0.6, 2)`.

</details>

4. Write a routine of exactly 6 seconds with at least two functions and one loop. Then time it in the yard with the **Time** readout.

<details><summary>Answer</summary>

Many answers work. For example, a 2 second move and a 1 second move inside a loop with `range(2)` gives $2 \times 3 = 6$ seconds. Check that every `beep`, `wait` and timed drive adds up to 6.

</details>

## Check yourself

1. How do you make the robot move during a beep?
2. What does `for note in [440, 550]` do?
3. How long is one beat at 120 beats a minute?

<details><summary>Answer</summary>

1. Start the motors with no time, beep, then `stop()`.
2. It runs the loop twice, with `note` as 440 and then 550.
3. It lasts 0.5 seconds, because $60 \div 120 = 0.5$.

</details>

## Try it outside the lesson

**One thing to do today:** clap a steady beat to a song and fit one small move into exactly two claps.

**Worth keeping:** one line finishes before the next, so start the motors with no time if you want sound and motion together.

## Where this goes next

- [Sensing the world](../04-sensing-the-world/index.md): a dance follows a plan. Next the robot reacts to what is around it.

## Sources and credits

The programs, activities and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. The robot yard is a simplified model with round numbers, so a real robot will differ. See [Credits](../../../credits.md).
