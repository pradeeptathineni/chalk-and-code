---
id: coding.loops-and-patterns.repeat-blocks
title: "Repeat blocks"
summary: "Find the actions that repeat and count how many times a repeat block runs them."
level: 0
tags: [coding, loops, algorithms]
track: coding
unit: loops-and-patterns
prerequisites: [coding.telling-a-computer.instructions-in-order]
sims: [card-robot]
sources:
  - { title: "Blockly, loop blocks", url: "https://github.com/RaspberryPiFoundation/blockly/blob/master/blocks/loops.ts", license: "Apache-2.0", use: reference }
  - { title: "Scratch, repeat block", url: "https://scratch.mit.edu/help/studio/tips/blocks/repeat/", license: "free to use; see its terms", use: reference }
audience: ["grades 2–5"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - put a repeated action inside a repeat block
> - count the actions before and after the block
> - trace a loop that runs three times

## From earlier lessons

- From [Telling a computer: instructions in order](../01-telling-a-computer/01-instructions-in-order.md), unit 1: a computer follows the steps in the order they are given.

Does CLAP then JUMP give the same thing as JUMP then CLAP?

<details><summary>Answer</summary>

No. The order is different.

</details>

## Start here

Clap, tap the desk, clap, tap the desk, clap, tap the desk. Now write it down: clap tap clap tap clap tap. Draw a box around each pair. How many boxes are there? You already know this one: you counted repeats.

## The common wrong idea

A **repeat block** tells you to do some actions again. It can look like a shortcut for the next line only. It feels right because a repeat often has just one action inside it. Look at the actions tucked inside it. If both clap and tap are inside, both happen every time round. An action below the repeat happens after all the times round.

## The idea

A **loop** runs a group of instructions again. One trip through the group is a **pass**. A counted repeat tells us how many passes to make.

```text
repeat 3 times:
    clap
    tap
say "done"
```

The indentation, the space at the start of a line, shows what belongs inside the repeat. A line with that space is indented. A set of instructions like this is also called a **script**. Start at the top of the group after each pass. After the third pass, leave the loop and say "done" once.

With zero passes, skip the group. The instruction after it still runs. Count the passes before counting the actions inside them.

## Play with it

[![Card robot simulation, a repeat with two cards inside](../../../sims/card-robot/preview.png)](../../../sims/card-robot/index.html?mode=repeat)

Open the sim: [Card robot](../../../sims/card-robot/index.html?mode=repeat)

The sim's robot does a repeat too: FORWARD and RIGHT are inside it, and the count is 3.

Try this:
1. Before you step, say how many moves and how many turns three passes make. Step through and check the Moves and Turns counts.
2. Set **Add a card to** to "after the repeat" and add FORWARD. Predict how many times that card runs, then run it.
3. Set the count to 0. What runs? Then set it to 4. Where does the robot finish, and which way does it face?

Away from the screen: write CLAP and TAP on two cards and put them inside a rectangle drawn on paper. Write 3 at its top. A partner moves a finger over the cards three times, then points to a DONE card outside the rectangle. Working alone, make a tally mark each time you finish the pair and stop at three tallies.

In Scratch, the repeat block is under Control. Put two say blocks inside it and watch which word appears last on each pass.

## Worked example

Trace this program with one mark for each action.

```text
repeat 2 times:
    step
    turn right
stop
```

| Point | Action | Steps so far | Turns so far |
|---|---|---|---|
| Start | none | 0 | 0 |
| Pass 1 | step, turn right | 1 | 1 |
| Pass 2 | step, turn right | 2 | 2 |
| After loop | stop | 2 | 2 |

The group contains two actions. Two passes give four actions inside the loop. Stop happens once, so the whole program has five actions.

## Your turn (faded example)

```text
repeat 4 times:
    tap
    clap
wave
```

After two passes, how many taps and claps have happened? Finish the other two passes. How many waves happen?

<details><summary>Answer</summary>

After two passes there are two taps and two claps. Four passes give four taps and four claps. Wave is outside the loop, so it happens once.

</details>

## Say why

Why does it matter whether a step is inside the repeat or after it? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- What is inside happens on every pass.
- What is after it happens once, when the passes are done.

</details>

## Practice

1. Repeat "hop, turn" three times. Write the actions in order.
2. A loop repeats "tap" zero times, then says "stop". What happens?
3. A loop repeats "clap, clap, tap" twice. How many claps and taps happen?

<details><summary>Answer</summary>

1. Hop, turn, hop, turn, hop, turn. Each pass starts with hop.
2. No taps happen. The loop is skipped and "stop" is said once.
3. Each pass has two claps and one tap. Two passes give four claps and two taps.

</details>

## Check yourself

1. What is one pass?
2. Where does an action go if it should happen only after the repeat?
3. Does repeat 3 mean three extra passes after the first?

<details><summary>Answer</summary>

1. One pass runs every instruction inside the group once.
2. Put the action after the loop, outside its group.
3. No. Three is the total number of passes.

</details>

## Try it outside the lesson

Imagine packing three bags with a notebook and a pencil in each. Repeat “put in notebook, put in pencil” three times. Check that the loop gives three notebooks and three pencils.

**Worth keeping:** what is inside the repeat happens on every pass; what is after it happens once.

## Where this goes next

[Spotting the repeating pattern](./02-spotting-patterns.md) helps you find a group worth repeating in a longer sequence.

## Sources and credits

The card activities and traces are original lesson examples. The linked Blockly and Scratch references describe counted repeat blocks. See [Credits](../../../credits.md) for tool licenses.
