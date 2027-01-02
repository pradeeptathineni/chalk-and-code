---
id: coding.loops-and-patterns.your-own-block
title: "Make your own block"
summary: "Give a group of instructions a name, use the name as one instruction, and change every use by changing the block once."
level: 1
tags: [coding, functions, patterns]
track: coding
unit: loops-and-patterns
prerequisites: [coding.loops-and-patterns.repeat-inside-repeat, coding.loops-and-patterns.repeat-blocks, coding.loops-and-patterns.drawing-shapes]
sims: [card-robot]
sources:
  - { title: "Scratch VM, custom blocks", url: "https://github.com/scratchfoundation/scratch-vm/blob/develop/src/blocks/scratch3_procedures.js", license: "BSD-3-Clause", use: reference }
  - { title: "Blockly, procedure blocks", url: "https://github.com/RaspberryPiFoundation/blockly/tree/master/blocks", license: "Apache-2.0", use: reference }
audience: ["grades 2–5"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - make a block of your own from a group of instructions
> - trace a program that uses the block more than once
> - change the block and say which parts of the program change

## From earlier lessons

- From [A repeat inside a repeat](./04-a-repeat-inside-a-repeat.md), unit 2: the inside repeat does all its passes on every outside pass.
- From [Repeat blocks](./01-repeat-blocks.md), unit 2: what is inside the repeat happens on every pass.
- From [Drawing shapes with loops](./03-drawing-shapes.md), unit 2: a square is four passes of a move and a 90 degree turn.

Repeat 2 times: repeat 3 times: hop. How many hops?

<details><summary>Answer</summary>

6.

</details>

## Start here

Someone says "brush your teeth." You pick up the brush, add paste, brush, rinse, and put it away, without being told each one. You already know this: one name can stand for several steps.

## The common wrong idea

"Making the block does the steps."

It feels right because you have just written the steps out. Writing them under a name only teaches the computer what the name means. Nothing moves until the program uses the name.

## The idea

A **block of your own** is a group of instructions with a name that you choose. There are two separate jobs:

- **Define** it: say which steps the name stands for. This is done once.
- **Use** it: put the name in the program. The steps run each time the program reaches the name.

```text
define STAR-JUMP:
    crouch
    jump
    land

STAR-JUMP
clap
STAR-JUMP
```

The program does crouch, jump, land, clap, crouch, jump, land. Change "jump" to "spin" in the definition and both uses spin. You changed one line, in one place.

A block is different from a repeat. A repeat does its group several times in a row. A named block can be used anywhere, with other instructions in between, and inside a repeat too.

## Play with it

[![Card robot simulation, a block of your own](../../../sims/card-robot/preview.png)](../../../sims/card-robot/index.html?mode=block)

Open the sim: [Card robot](../../../sims/card-robot/index.html?mode=block)

The program has three STAIR cards and an empty STAIR block.

Try this:
1. Before you add anything, read the line under the board. What does it say about the empty block?
2. Add cards to the STAIR block so that one STAIR takes the robot one square forward and one square to the right, ending facing north. Then press **Run**.
3. Compare "Cards in your program" with "Cards followed". Why is one bigger?
4. Remove the last card of the block. Predict where the three stairs go now, then step through them.

Scratch, the block program that unit 3 starts properly, can do this too. Skip this part if you would rather wait. In Scratch, open **My Blocks** and press **Make a Block**. Type a name. Snap your steps under the **define** block that appears, then drag your new block into a script.

## Worked example

```text
define SQUARE:
    repeat 4 times:
        move 40
        turn right 90 degrees

repeat 2 times:
    SQUARE
    turn right 180 degrees
```

| Outside pass | What runs | Squares drawn so far |
|---|---|---|
| 1 | SQUARE, then turn 180 | 1 |
| 2 | SQUARE, then turn 180 | 2 |

The block holds a repeat, and the program's repeat holds the block. The sides drawn are 2 × 4 = 8.

## Your turn (faded example)

```text
define TAPS:
    tap
    tap

TAPS
clap
TAPS
TAPS
```

The first two lines of output are tap, tap. Write the rest, then count all the taps.

<details><summary>Answer</summary>

Tap, tap, clap, tap, tap, tap, tap. The block is used 3 times with 2 taps each: 6 taps.

</details>

## Say why

Why does changing the block's definition change every place that uses it? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A use doesn't hold its own copy of the steps.
- It runs whatever the name stands for.

</details>

## Practice

1. Define HI as wave, bow. What does HI, HI do?
2. A program defines HI and never uses it. What happens?
3. A program uses one block 4 times. You fix a wrong step inside the block. How many places did you edit?

<details><summary>Answer</summary>

1. Wave, bow, wave, bow.
2. Nothing from HI happens. The definition only says what the name means.
3. One. All four uses read the same definition.

</details>

## Check yourself

1. What is the difference between defining a block and using it?
2. Why might a name such as SQUARE be better than a name such as THING?
3. Can a block be used inside a repeat?

<details><summary>Answer</summary>

1. Defining says what the name stands for. Using makes those steps happen.
2. The name tells a reader what will happen without opening the block.
3. Yes. Each pass runs the block's steps.

</details>

## Try it outside the lesson

Pick a routine you do often, such as packing a bag. Give it a name, write its steps under the name, and hand both to someone. Ask them to follow just the name.

**Worth keeping:** define a block once, use it as often as you like.

## Where this goes next

Events and games comes next, where a block of steps can start when a player does something. Much later, [Naming steps](../06-functions-and-your-own-tools/01-naming-steps.md) writes your own blocks in Python.

## Sources and credits

The activities, robot board, and traces are original. The linked Scratch and Blockly sources describe blocks that a user defines. See [Credits](../../../credits.md) for tool licenses.
