---
id: coding.loops-and-patterns.repeat-inside-repeat
title: "A repeat inside a repeat"
summary: "Put one repeat inside another, follow the order the actions happen, and count them."
level: 1
tags: [coding, loops, patterns]
track: coding
unit: loops-and-patterns
prerequisites: [coding.loops-and-patterns.drawing-shapes, coding.loops-and-patterns.repeat-blocks]
sims: [card-robot]
sources:
  - { title: "Scratch, repeat block", url: "https://scratch.mit.edu/help/studio/tips/blocks/repeat/", license: "free to use; see its terms", use: reference }
audience: ["grades 2–5"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - follow a repeat that has another repeat inside it
> - say how many times the inside action happens in all
> - draw a pattern of shapes with two repeats

## From earlier lessons

- From [Drawing shapes with loops](./03-drawing-shapes.md), unit 2: a turn is measured from the way you already face, and the equal turns around a closed shape add up to 360 degrees.
- From [Repeat blocks](./01-repeat-blocks.md), unit 2: what is inside the repeat happens on every pass.

How far do you turn at each corner of a square?

<details><summary>Answer</summary>

90 degrees.

</details>

## Start here

A box holds 3 bags. Each bag holds 2 apples. How many apples are in the box? You already know this one: two in each bag, three bags, six apples.

A program can be packed the same way, with a repeat inside a repeat.

## The common wrong idea

"Repeat 3 around repeat 4 means 7 times."

It feels right because there are two numbers and adding puts them together. But the whole inside repeat happens again on each outside pass. Three outside passes of four are four, and four, and four: twelve.

## The idea

When one repeat sits inside another, **the inside repeat does all of its passes every time the outside repeat does one**.

```text
repeat 3 times:
    repeat 2 times:
        clap
    stomp
```

The outside repeat is the one around everything. Its group holds two things: the inside repeat, then a stomp. The inside repeat holds the clap. The clap is indented twice, so it belongs to both.

Follow one outside pass: clap, clap, stomp. There are three outside passes, so the whole program does:

clap, clap, stomp, clap, clap, stomp, clap, clap, stomp.

That is 3 × 2 = 6 claps and 3 stomps. The stomp is outside the inside repeat, so it happens once for each outside pass.

## Play with it

[![Card robot simulation, a repeat inside a repeat](../../../sims/card-robot/preview.png)](../../../sims/card-robot/index.html?mode=nest)

Open the sim: [Card robot](../../../sims/card-robot/index.html?mode=nest)

The inside repeat draws a square: move and turn, 4 times. The outside repeat draws a square, turns 120 degrees, and does that again, 3 times.

Try this:
1. Before you run it, say how many squares and how many sides get drawn. Press Step and watch the two pass columns: which one counts up faster?
2. Set the outside passes to 4 and the outside turn to 90. Predict the picture, then run it.
3. Make six squares that go all the way around and end facing the way the pen started. Which outside turn works?
4. Change the inside passes to 3 and the inside turn to 120. What shape does each outside pass draw now?

Away from the screen: lay out three cups. At each cup, drop in two beans, then tap the table once. Count the beans and the taps at the end.

## Worked example

```text
repeat 2 times:
    repeat 3 times:
        hop
    turn around
```

| Outside pass | Inside passes | Hops so far | Turns so far |
|---|---|---|---|
| 1 | hop, hop, hop | 3 | 1 |
| 2 | hop, hop, hop | 6 | 2 |

The inside count starts again from 1 on the second outside pass. There are 2 × 3 = 6 hops and 2 turns around.

## Your turn (faded example)

```text
repeat 4 times:
    repeat 2 times:
        tap
    wave
```

After the first outside pass there are 2 taps and 1 wave. After all four outside passes, how many taps and how many waves?

<details><summary>Answer</summary>

Each outside pass gives 2 taps and 1 wave. Four passes give 8 taps and 4 waves.

</details>

## Say why

Why does a repeat of 3 inside a repeat of 4 run its action 12 times? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The whole inner repeat starts again on every outer pass.
- So it does 3, four times over.

</details>

## Practice

1. Write every action for: repeat 2 times: (repeat 2 times: clap), then stomp.
2. Repeat 5 times: (repeat 3 times: jump). How many jumps?
3. In Your turn, the wave line is moved to below both repeats, with no indent. How does the number of waves change?

<details><summary>Answer</summary>

1. Clap, clap, stomp, clap, clap, stomp.
2. Five outside passes of 3 jumps each: 15 jumps.
3. It happens once, after all the passes, and no longer once on every outside pass.

</details>

## Check yourself

1. Which repeat finishes all its passes first, the inside one or the outside one?
2. An action is indented once. Which repeat does it belong to?
3. The outside count is 0. How many times does the inside action happen?

<details><summary>Answer</summary>

1. The inside one. It finishes every time the outside repeat does one pass.
2. Only the outside repeat.
3. Zero times. The inside repeat is never reached.

</details>

## Try it outside the lesson

Find something in rows: an egg carton, window panes, tiles. Say it as two repeats, "for each row, for each place in the row," and check the total by counting.

**Worth keeping:** the inside repeat does all its passes on every outside pass.

## Where this goes next

[Make your own block](./05-your-own-block.md) gives a group of cards a name, so one card can stand for all of them.

## Sources and credits

The activities and traces are original lesson examples. The linked Scratch page describes the repeat block. See [Credits](../../../credits.md) for tool licenses.
