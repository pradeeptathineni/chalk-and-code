---
id: logic-and-circuits.choosing.multiplexer
title: "The multiplexer: picking one input"
summary: "Build a circuit from AND, OR and NOT that lets one of its inputs through, chosen by a select bit, and widen it to four inputs."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: choosing
prerequisites: [logic-and-circuits.taking-away.two-flags-zero-and-carry, logic-and-circuits.logic-gates.and-or-not, logic-and-circuits.counting-in-binary.converting-numbers]
sims: [logic-parts]
sources:
  - { title: "Wikipedia, Multiplexer", url: "https://en.wikipedia.org/wiki/Multiplexer", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 15
---

> **After this lesson you can:**
> - say what a multiplexer does and what its select bits are for
> - build a two-input multiplexer from two AND gates, an OR gate and a NOT gate
> - say which input a four-input multiplexer passes for any two select bits

## From earlier lessons

- From [Two flags: zero and carry](../08-taking-away/03-two-flags-zero-and-carry.md), unit 8: after a subtraction, a carry of 1 means nothing was borrowed.
- From [AND, OR, and NOT gates](../02-logic-gates/01-and-or-not.md), unit 2: AND needs every input, OR needs at least one, and NOT flips.
- From [Converting numbers](../04-counting-in-binary/02-converting-numbers.md), unit 4: each place is worth twice the one to its right.

What is x AND 0?

<details><summary>Answer</summary>

0, whatever x is.

</details>

## Start here

Two railroad tracks join into one, and a switch where they meet lets one track through. Two trains wait, one on each track. The switch is set for the left track. Which train goes through?

The one on the left. The switch doesn't move a train or change it. It only decides which of the two gets the track ahead.

Circuits need that switch all the time. How do you make one out of gates?

## The common wrong idea

"A gate always mixes its inputs, so no circuit can let one input through and ignore the other."

Every gate you have met gives an answer that depends on both inputs. AND needs both. OR takes either.

But an AND gate with one input held at 1 passes its other input unchanged, and with one input held at 0 it blocks it. An AND gate can be a door. One wire opens it and the other wire walks through.

## The idea

**A multiplexer lets one of its inputs through to its output, and its select bits say which one.**

A **multiplexer** with two inputs, A and B, has one more wire called **select**. When select is 0 the output copies A. When select is 1 the output copies B.

It is built from four gates you know:

- One AND gate guards A. Its second input is NOT select, so the door is open when select is 0.
- One AND gate guards B. Its second input is select, so the door is open when select is 1.
- An OR gate joins the two doors. Only one door is ever open, so the OR passes whatever came through it.

| Select | A | B | Output |
|---|---|---|---|
| 0 | 0 | either | 0 |
| 0 | 1 | either | 1 |
| 1 | either | 0 | 0 |
| 1 | either | 1 | 1 |

"Either" is the point of the part. When select is 0, B can flip all day and the output never notices.

With two select bits there is room for four inputs, numbered 0 to 3. Read the two select bits as a binary number, and the input with that number gets through. Select bits 10 are the number 2, so input 2 passes. Three select bits would choose among eight inputs.

A multiplexer never changes a value. It chooses.

## Play with it

[![Parts of a computer simulation](../../../sims/logic-parts/preview.png)](../../../sims/logic-parts/index.html?mode=mux)

Open the sim: [The multiplexer](../../../sims/logic-parts/index.html?mode=mux)

This is the two-input multiplexer with its four gates. A lit wire carries a 1. Tap a bit to flip it, or use the buttons under the drawing.

Try this:
1. A is 1, B is 0 and select is 0. Follow the lit wires from A to the output.
2. Flip B a few times. Does the output change?
3. Press **Select**. Which AND gate passes its input now?
4. With select at 1, flip A. What happens at the output?
5. Press **Show four inputs**. The select bits read 10. Which input is getting through?
6. Change the select bits until input 1 gets through. What do the select bits read?

## Worked example

A is 0, B is 1 and select is 1. Find the output one gate at a time.

| Step | Gate | Inputs | Gives |
|---|---|---|---|
| 1 | NOT | select = 1 | 0 |
| 2 | Top AND | A = 0, NOT select = 0 | 0 |
| 3 | Bottom AND | B = 1, select = 1 | 1 |
| 4 | OR | 0 and 1 | 1 |

The output is 1, the value of B. The top door was shut by the 0 from the NOT gate, so A had no say.

## Your turn (faded example)

A is 1, B is 0 and select is 1.

1. NOT select is ___.
2. The top AND gate has A = 1 and ___, so it gives ___.
3. The bottom AND gate has B = 0 and select = 1, so it gives ___.
4. The OR gate gives ___.
5. The output copies ___.

<details><summary>Answer</summary>

1. 0.
2. NOT select = 0, so it gives 0. A is 1, but its door is shut.
3. 0. The door is open and B, a 0, comes through.
4. 0.
5. B. The output is 0 because B is 0.

</details>

## Say why

Why does only one input get through? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each input goes through an AND that the select lines open or shut.
- Only one AND is open at a time, and the OR passes it on.

</details>

## Practice

1. A two-input multiplexer has select at 0, A at 0 and B at 1. What is the output?

<details><summary>Answer</summary>

0. Select at 0 passes A, and A is 0. B is 1, but its AND gate has a 0 from select and blocks it.

</details>

2. A four-input multiplexer has inputs 0, 1, 2 and 3 holding 1, 0, 0 and 1. Its select bits are 01. What is the output?

<details><summary>Answer</summary>

0. The select bits 01 are the number 1, so input 1 gets through, and input 1 holds 0.

</details>

3. A builder forgets the NOT gate and feeds select straight into both AND gates. What does the circuit do when select is 0, and when it is 1?

<details><summary>Answer</summary>

With select at 0 both doors are shut, so the output is 0 whatever A and B are. With select at 1 both doors are open, so the output is A OR B. It never picks A alone. The NOT gate is what makes exactly one door open.

</details>

4. Stretch. How many select bits does a multiplexer need to choose among sixteen inputs?

<details><summary>Answer</summary>

Four. Four bits count from 0 to 15, which is sixteen numbers, one for each input.

</details>

## Check yourself

1. What does a multiplexer do?
2. Select is 1 on a two-input multiplexer. Which input reaches the output?
3. Which gate makes sure only one of the two AND gates is open?

<details><summary>Answer</summary>

1. It lets one of its inputs through to its output. The select bits say which.
2. B.
3. The NOT gate. It gives the top AND gate the reverse of what the bottom one gets.

</details>

## Try it outside the lesson

**One thing to do today:** find one switch around you that picks between two sources, such as the input button on a television, and say what its select is.

**Worth keeping:** a multiplexer chooses and never changes what it chooses.

## Where this goes next

A multiplexer takes a number and picks one input. The next lesson, [The decoder](./02-the-decoder.md), turns that around: it takes a number and turns on one output.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
