---
id: logic-and-circuits.choosing.decoder
title: "The decoder: one line out of many"
summary: "Turn a binary number into exactly one live wire, and build each output line from one AND gate and some NOT gates."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: choosing
prerequisites: [logic-and-circuits.choosing.multiplexer, logic-and-circuits.counting-in-binary.converting-numbers, logic-and-circuits.logic-gates.a-circuit-from-any-table, logic-and-circuits.logic-gates.and-or-not]
sims: [logic-parts]
sources:
  - { title: "Wikipedia, Binary decoder", url: "https://en.wikipedia.org/wiki/Binary_decoder", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 15
---

> **After this lesson you can:**
> - say what a decoder does with the number it is given
> - say which line is on for any four input bits
> - write the AND gate that makes any one output line

## From earlier lessons

- From [The multiplexer: picking one input](./01-the-multiplexer.md), unit 9: a multiplexer chooses and never changes what it chooses.
- From [Converting numbers](../04-counting-in-binary/02-converting-numbers.md), unit 4: each place is worth twice the one to its right.
- From [A circuit from any table](../02-logic-gates/04-a-circuit-from-any-table.md), unit 2: one AND picks out one row.
- From [AND, OR, and NOT gates](../02-logic-gates/01-and-or-not.md), unit 2: AND needs every input, and NOT flips.

What number is binary 10?

<details><summary>Answer</summary>

2.

</details>

## Start here

A hotel has sixteen rooms, numbered 0 to 15. Each room has a bell, and each bell has its own wire from the front desk. The desk wants to wake the guest in room 5. How many bells should ring?

One. A room number names a single bell, and all the others stay quiet.

A circuit that holds the number 5 as four bits has four wires. How does it ring one bell out of sixteen?

## The common wrong idea

"Four wires can only switch four things."

One wire, one lamp is how every switch at home works.

But four wires carry sixteen different patterns, 0000 to 1111. If a circuit can tell the patterns apart, four wires can single out any one of sixteen things. The part that tells them apart is what this lesson builds.

## The idea

**A decoder reads its input bits as a number and turns on the one output line that has that number.**

A **decoder** with two input bits has four output lines, numbered 0 to 3. With four input bits it has sixteen lines, 0 to 15. Whatever the input, exactly one line is 1 and the rest are 0.

Each line is one AND gate that looks for its own pattern. Take two input bits, the 2s bit and the 1s bit:

| Line | Its pattern | Its AND gate |
|---|---|---|
| 0 | 00 | NOT the 2s bit AND NOT the 1s bit |
| 1 | 01 | NOT the 2s bit AND the 1s bit |
| 2 | 10 | the 2s bit AND NOT the 1s bit |
| 3 | 11 | the 2s bit AND the 1s bit |

The recipe is the same for every line. Write the line's number in binary. Where it has a 1, use the input bit as it is. Where it has a 0, send the input bit through a NOT gate first. AND them together. That gate gives 1 for one pattern only.

Line 5 of the sixteen-line decoder has the pattern 0101, so its gate is: NOT the 8s bit AND the 4s bit AND NOT the 2s bit AND the 1s bit.

No two lines can be on together, because no input matches two patterns at once.

A multiplexer and a decoder are near relatives. The four-input multiplexer from the last lesson has a small decoder inside it: its select bits turn on one of four doors.

## Play with it

[![Parts of a computer simulation](../../../sims/logic-parts/preview.png)](../../../sims/logic-parts/index.html?mode=decoder)

Open the sim: [The decoder](../../../sims/logic-parts/index.html?mode=decoder)

Four input bits sit at the top and sixteen lines below. Tap an input bit to flip it, or use the buttons. The line under "What is happening" spells out the AND gate for the line that is on.

Try this:
1. The input is 0101. Which line is on? How many are off?
2. Flip the **1s bit**. Which line turns on, and what happened to the old one?
3. Press **Up one** until the input reads 1000. Watch the lit line step along.
4. Set the input to 1111. Read the AND gate for line 15. How many NOT gates does it use?
5. Set the input to 0000. How many NOT gates does line 0 use?
6. Press **Use two input bits**. Step through all four patterns and check each against the table above.

## Worked example

The input bits are 1010. Which line is on, and what is its gate?

| Step | What you do | Result |
|---|---|---|
| 1 | Read 1010 as a number | 8 + 2 = 10 |
| 2 | Name the line | line 10 |
| 3 | Where the pattern has a 1, use the bit as it is | the 8s bit, the 2s bit |
| 4 | Where the pattern has a 0, put a NOT first | NOT the 4s bit, NOT the 1s bit |
| 5 | AND all four | the 8s bit AND NOT the 4s bit AND the 2s bit AND NOT the 1s bit |

Check it: with the input 1010 the four things going into the AND gate are 1, 1, 1 and 1, so line 10 is on. Change any input bit and one of them becomes 0, so line 10 goes off.

## Your turn (faded example)

The input bits are 0110.

1. As a number, 0110 is ___.
2. So line ___ is on.
3. Its gate uses the ___ bit and the ___ bit as they are.
4. It uses NOT on the ___ bit and the ___ bit.
5. If the 1s bit flips to 1, line ___ turns on in its place.

<details><summary>Answer</summary>

1. 6, which is 4 + 2.
2. Line 6.
3. The 4s bit and the 2s bit.
4. The 8s bit and the 1s bit.
5. Line 7. The input is then 0111.

</details>

## Say why

Why is exactly one line of a decoder on? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each line has an AND that fits one pattern only.
- The input is one pattern at a time.

</details>

## Practice

1. A sixteen-line decoder has the input 1100. Which line is on?

<details><summary>Answer</summary>

Line 12. 1100 is 8 + 4.

</details>

2. How many output lines does a decoder with three input bits have?

<details><summary>Answer</summary>

Eight. Three bits make eight patterns, 000 to 111, and each pattern has its own line.

</details>

3. Which line of a sixteen-line decoder is built with four NOT gates?

<details><summary>Answer</summary>

Line 0. Its pattern is 0000, so every input bit goes through a NOT before the AND gate.

</details>

4. Someone says lines 3 and 4 of a decoder were both on at once. Why can't that be?

<details><summary>Answer</summary>

Line 3 needs the input 0011 and line 4 needs 0100. The input is one pattern at a time, so it can't match both. If two lines are lit, the decoder is broken.

</details>

5. Stretch. The machine at the end of this course keeps sixteen bytes of memory and is told to use the one at address 9. Which part picks out row 9, and what goes into it?

<details><summary>Answer</summary>

A sixteen-line decoder. The four bits 1001 go in, and line 9 turns on. That line is wired to row 9 only, so row 9 is the one that answers.

</details>

## Check yourself

1. How many lines of a decoder are on at one time?
2. Input 0011 goes into a sixteen-line decoder. Which line is on?
3. In the gate for a line, which input bits pass through a NOT?

<details><summary>Answer</summary>

1. Exactly one.
2. Line 3.
3. The ones where the line's number has a 0.

</details>

## Try it outside the lesson

**One thing to do today:** write the AND gate for line 9 on paper, then set 1001 in the simulation and compare.

**Worth keeping:** a decoder turns a number into one live wire.

## Where this goes next

You can now choose an input with a multiplexer and choose an output with a decoder. The next lesson, [The ALU](./03-the-alu.md), uses one control wire to choose what the adder does.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
