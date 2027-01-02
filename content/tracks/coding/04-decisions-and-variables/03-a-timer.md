---
id: coding.decisions-and-variables.a-timer
title: "A timer"
summary: "Count down with a variable and a loop, end a game at zero, and measure time with the built-in timer."
level: 2
tags: [coding, scratch, variables, time]
track: coding
unit: decisions-and-variables
prerequisites: [coding.decisions-and-variables.keeping-score, coding.decisions-and-variables.if-and-else, coding.loops-and-patterns.repeat-blocks]
sims: []
sources:
  - { title: "Scratch Wiki, Timer", url: "https://en.scratch-wiki.info/wiki/Timer", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 3–6"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - build a countdown with a variable
> - stop a game when time runs out
> - use `timer` to measure how long something takes

## From earlier lessons

- From [Keeping score](./02-keeping-score.md), unit 4: set replaces the value, and change adds to it.
- From [If and else](./01-if-and-else.md), unit 4: a condition is a question that is true or false.
- From [Repeat blocks](../02-loops-and-patterns/01-repeat-blocks.md), unit 2: what is inside the repeat happens on every pass.

Time is 10. You "change time by -1" three times. What is it?

<details><summary>Answer</summary>

7.

</details>

## Start here

Count down from 3 out loud. What comes after 1? You already know this one: 0, and then you stop.

A program can count down the same way, once you tell it how to count and when to stop.

## The common wrong idea

"`repeat until` stops the moment its question turns true, even halfway through a pass."

It feels right because "until" sounds like something that watches all the time. The loop only checks **before** each pass. Put a `play sound` block in the loop, after `change [time left] by -1`. On the last pass `time left` becomes 0, and the sound still plays.

## The idea

```text
when green flag clicked
    set [time left] to 30
    repeat until time left = 0:
        wait 1 seconds
        change [time left] by -1
    say "Time!" for 2 seconds
    stop [all]
```

`repeat until` checks its question **before** each pass. It stops looping once the answer is true. Each pass takes a little over a second, which is close enough for a game.

Scratch also has a `timer` block that counts seconds by itself. `reset timer` sets it to 0. `round` gives the nearest whole number, so `round (timer)` turns 3.02 into 3.

## Play with it

Add the countdown to the Cat in your catch game.

Try this:
1. Set `time left` to 5 and count along with a watch.
2. Move `say "Time!"` inside the loop. Predict what changes.
3. Click the `timer` checkbox, then click `reset timer`. Stop watching the screen and guess when 10 seconds have passed.

## Worked example

Trace a countdown from 3.

| Check | time left = 0? | What the pass does |
|---|---|---|
| 1 | no, it is 3 | wait, change to 2 |
| 2 | no, it is 2 | wait, change to 1 |
| 3 | no, it is 1 | wait, change to 0 |
| 4 | yes | leave the loop, say "Time!" |

Three passes and four checks. About 3 seconds go by.

## Your turn (faded example)

**Part 1.** Trace a countdown from 4 that drops by 2 each pass. The first row is done.

| Check | time left = 0? | What the pass does |
|---|---|---|
| 1 | no, it is 4 | wait, change to 2 |
| 2 | ______ | ______ |
| 3 | ______ | ______ |

**Part 2.** Make a stopwatch that reports how long it takes to press space.

```text
when green flag clicked
    reset timer
    wait until key [space] pressed?
    say ______
```

<details><summary>Answer</summary>

Part 1: check 2 says no, it is 2, so wait and change to 0. Check 3 says yes, so leave the loop. That is two passes and three checks.

Part 2:

```text
    say timer
```

The `timer` block holds the seconds since `reset timer`. To keep the number, use `set [result] to timer` first.

</details>

## Say why

Why can a "repeat until" loop finish a pass after its answer has turned true? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- It asks its question only before a pass.
- A pass that has started runs to the end.

</details>

## Practice

1. A countdown starts at 10, waits 1 second each pass, and changes by −1. How many passes?
2. It starts at 20 and changes by −2 after waiting 2 seconds. How many passes, and about how long?
3. The loop says `change time left by -2` with `repeat until time left = 0`, starting at 15. What goes wrong?
4. Fix problem 3 by changing only the condition.
5. Design: give a bonus of 5 seconds whenever a special star is caught. What one script do you add? Why does the countdown still work?

<details><summary>Answer</summary>

1. 10 passes. Each pass takes 1 away, and 10 ones take the count from 10 to 0.
2. 20 ÷ 2 = 10 passes. 10 × 2 = about 20 seconds.
3. The values are 15, 13, 11, 9, 7, 5, 3, 1, −1 and so on. It skips 0, so the loop never ends.
4. `repeat until time left < 1`.
5. `when I receive [star]` with `change [time left] by 5`. The loop reads the current value at every check, so more time means more passes.

</details>

## Check yourself

1. When does `repeat until` test its question?
2. Why wait one second at a time?
3. What does `reset timer` do?

<details><summary>Answer</summary>

1. Before each pass.
2. So the number on screen can change and the player sees the time left.
3. It sets the built-in timer back to zero.

</details>

## Try it outside the lesson

Today, count down a short job, such as 20 seconds of tidying, and say what tells you to stop.

**Worth keeping:** a repeat until loop checks its question before each pass.

## Where this goes next

- [Random numbers](./04-random-numbers.md)

## Sources and credits

The scripts and traces are original. Listed in the front matter and in [Credits](../../../credits.md).
