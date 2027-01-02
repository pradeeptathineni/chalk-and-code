---
id: coding.loops-and-patterns.spotting-patterns
title: "Spotting the repeating pattern"
summary: "Find a repeating group, count complete copies, and keep any leftover actions."
level: 1
tags: [coding, loops, patterns]
track: coding
unit: loops-and-patterns
prerequisites: [coding.loops-and-patterns.repeat-blocks]
sims: [card-robot]
sources:
  - { title: "Scratch, repeat block", url: "https://scratch.mit.edu/help/studio/tips/blocks/repeat/", license: "free to use; see its terms", use: reference }
  - { title: "Blockly, loop blocks", url: "https://github.com/RaspberryPiFoundation/blockly/blob/master/blocks/loops.ts", license: "Apache-2.0", use: reference }
audience: ["grades 2–5"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - mark the smallest group that repeats in an action sequence
> - count full groups and write the leftover actions separately
> - expand a repeat block to check the original order

## From earlier lessons

- From [Repeat blocks](./01-repeat-blocks.md), unit 2: what is inside the repeat happens on every pass; what is after it happens once.

Repeat 3 times: clap. Then jump. How many claps and jumps?

<details><summary>Answer</summary>

3 claps and 1 jump.

</details>

## Start here

Write these colors in a row:

```text
red blue red blue red blue red
```

Circle a group that repeats. Is the last red part of a whole pair? Predict the next color if the pattern continues. You've been spotting patterns like this for years.

## The common wrong idea

It is tempting to repeat the first card because it appears many times. A loop must preserve the order of all the cards. Repeating red alone loses the blue cards. Look for a group that starts in the same place each time.

## The idea

A **repeating group** is a piece of a sequence that appears again in the same order. Start with the shortest group that fits. Count complete copies. Put any remaining cards after the loop.

```text
repeat 3 times:
    red
    blue
red
```

This gives six cards inside the repeat and one after it. A longer group can also work if its count and leftover cards produce exactly the same sequence. The shorter group makes the pattern easier to see.

Check the boundary between passes. The last action of one pass is followed by the first action of the next pass.

## Play with it

[![Card robot simulation, say the repeating group once](../../../sims/card-robot/preview.png)](../../../sims/card-robot/index.html?mode=pattern)

Open the sim: [Card robot](../../../sims/card-robot/index.html?mode=pattern)

The outlined squares show a route that takes ten cards the long way.

Try this:
1. Read the ten cards in the task aloud. Where does the group start again? How many full groups are there, and which card is left over?
2. Build the same route with a repeat: set the count, add the group's cards inside the repeat, and add the leftover card after it. Press **Run**. The board tells you whether the route matches.
3. Change the count to 2 and run it. Which card of the long route is the first one missing?

With paper: use two colors of scrap paper. Lay out red, red, blue, red, red, blue, red. Slide a paper frame over the first three cards, move it three places, and compare the next three. Leave the last card outside the frame.

## Worked example

Write this sequence in a shorter way:

```text
step step turn | step step turn | step step turn | step
```

The vertical bars mark the groups. The group is step, step, turn. It appears three times, with one step left over.

| Pass | Actions | Total actions |
|---|---|---|
| 1 | step, step, turn | 3 |
| 2 | step, step, turn | 6 |
| 3 | step, step, turn | 9 |
| After loop | step | 10 |

Write repeat 3 around step, step, turn. Put one step after it. Then expand the loop, which means writing out every pass, and compare each action with the original. The last step is part of the program even though it does not finish another group.

## Your turn (faded example)

```text
tap clap tap clap tap clap tap
```

The first group is tap, clap. How many full groups fit? Fill in the count and the action after the loop.

```text
repeat __ times:
    tap
    clap
__
```

<details><summary>Answer</summary>

Three full pairs use six actions. Put 3 in the repeat count and tap after the loop. Expanding gives tap, clap, tap, clap, tap, clap, tap.

</details>

## Say why

Why should you write a loop out in full to check it? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- It shows every pass and the leftovers.
- The loop is right only if that gives the same actions in the same order.

</details>

## Practice

1. Write a repeat for up, up, down, up, up, down. Is anything left?
2. A student writes repeat 2 around red, blue for red, blue, red, blue, red, blue. What is missing?
3. Expand repeat 3 around turn, step. Which action comes immediately after the first step?

<details><summary>Answer</summary>

1. Repeat 2 around up, up, down. Both copies fit and nothing is left.
2. Two passes make four cards. Add one more pass to make six cards.
3. Turn, step, turn, step, turn, step. The next action is turn because the next pass starts at the top.

</details>

## Check yourself

1. Must the last card always finish a full group?
2. How can you check that a loop matches a sequence?
3. What is the difference between the group and the count?

<details><summary>Answer</summary>

1. No. A leftover card can go after the loop.
2. Expand each pass and compare the actions in order, including leftovers.
3. The group says what happens in one pass. The count says how many passes happen.

</details>

## Try it outside the lesson

Design a border with two light tiles followed by one dark tile. For a border of eight tiles, lay out two complete groups and then two light tiles. Check the order by reading it back.

**Worth keeping:** check a repeat by writing it all out again.

## Where this goes next

[Drawing shapes with loops](./03-drawing-shapes.md) uses a move and a turn as the repeating group.

## Sources and credits

The color cards and traces are original lesson activities. See the linked [Scratch repeat block](https://scratch.mit.edu/help/studio/tips/blocks/repeat/) and [Blockly loop blocks](https://github.com/RaspberryPiFoundation/blockly/blob/master/blocks/loops.ts) for the tool references. See [Credits](../../../credits.md) for licenses.
