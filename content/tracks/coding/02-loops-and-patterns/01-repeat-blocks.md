---
id: coding.loops-and-patterns.repeat-blocks
title: "Repeat blocks"
summary: "Find the actions that repeat and count how many times a repeat block runs them."
level: 0
tags: [coding, loops, algorithms]
track: coding
unit: loops-and-patterns
prerequisites: [coding.telling-a-computer.instructions-in-order]
sims: []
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

## Start here

Clap, tap the desk, clap, tap the desk, clap, tap the desk. How many pairs did you do? Draw a box around one pair. Write the number of boxes beside it.

## The common wrong idea

A repeat block can look like a shortcut for the next line only. It feels right because a repeat often has just one action inside it. Look at the blocks tucked inside it. If both clap and tap are inside, both happen on every pass. A block below the loop runs after all the passes.

## The idea

A **loop** runs a group of instructions again. One trip through the group is a **pass**. A counted repeat tells us how many passes to make.

```text
repeat 3 times:
    clap
    tap
say "done"
```

The indentation shows what belongs inside the repeat. Start at the top of the group after each pass. After the third pass, leave the loop and say "done" once.

With zero passes, skip the group. The instruction after it still runs. Count the passes before counting the actions inside them.

## Play with it

Write CLAP and TAP on two cards. Put them inside a rectangle drawn on paper. Write 3 at its top. Ask a partner to move a finger over the cards three times, then point to a DONE card outside the rectangle.

Working alone? Make a tally mark each time you finish the pair. Stop at three tallies.

In a Blockly workspace with a repeat block, put two available action blocks inside the repeat and set the count to 3. If your workspace has no sound actions, draw a mark on paper for each pass. In Scratch, use the repeat block in Control with two say blocks inside. Watch which word appears last on each pass. A short wait between say blocks can make the words easier to see.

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

## Where this goes next

[Spotting the repeating pattern](./02-spotting-patterns.md) helps you find a group worth repeating in a longer sequence.

## Sources and credits

The card activities and traces are original lesson examples. The linked Blockly and Scratch references describe counted repeat blocks. See [Credits](../../../credits.md) for tool licenses.
