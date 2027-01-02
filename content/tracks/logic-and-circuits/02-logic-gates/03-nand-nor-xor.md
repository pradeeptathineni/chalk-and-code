---
id: logic-and-circuits.logic-gates.nand-nor-xor
title: "NAND, NOR, and XOR"
summary: "Learn three more gates and fill in their truth tables."
level: 2
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: logic-gates
prerequisites: [logic-and-circuits.logic-gates.more-inputs, logic-and-circuits.logic-gates.and-or-not, logic-and-circuits.logic-gates.gates-from-switches]
sims: [truth-table-explorer]
sources:
  - { title: "Wikipedia, NAND gate", url: "https://en.wikipedia.org/wiki/NAND_gate", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, NOR gate", url: "https://en.wikipedia.org/wiki/NOR_gate", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Exclusive or", url: "https://en.wikipedia.org/wiki/Exclusive_or", license: "CC-BY-SA-4.0", use: reference }
  - { title: "CircuitVerse (browser circuit simulator)", url: "https://circuitverse.org", license: "MIT", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 20
---

> **After this lesson you can:**
> - fill in the truth tables for NAND, NOR, and XOR
> - recognize their symbols, including the small circle
> - say in words when each one gives 1

## From earlier lessons

- From [More inputs: three-input gates and eight-row tables](./02-more-inputs.md), unit 2: each new input doubles the number of rows.
- From [AND, OR, and NOT gates](./01-and-or-not.md), unit 2: AND needs every input, and OR needs at least one.
- From [Gates made from switches](./01b-gates-from-switches.md), unit 2: series makes AND, and parallel makes OR.

What does an AND gate give for inputs 1 and 0?

<details><summary>Answer</summary>

0.

</details>

## Start here

A staircase light has one switch at the top and another at the bottom. Both switches are down and the light is off. You flip one of them. Does the light turn on?

<details><summary>Answer</summary>

Yes. You already know this one: either switch can change the light. Flip the other one too, and it turns off again.

</details>

Use 0 for down and 1 for up. Write down what the light does for 00, 01, 10, and 11. Which row disagrees with OR?

## The common wrong idea

"NAND means flip each input, then AND them."

It feels right because a NOT stuck on a gate could sit on either side of it.

Try that with A = 1 and B = 0. Flip both inputs and you get 0 and 1. Then 0 AND 1 gives 0.

NAND flips the **output** of AND. With the same inputs, 1 AND 0 gives 0. Flip that 0 and you get 1.

## The idea

**NAND, NOR and XOR are three more gates, each a small change to AND or OR.**

**NAND** is "NOT AND." It gives 0 only when **both** inputs are 1.

**NOR** is "NOT OR." It gives 1 only when **both** inputs are 0.

**XOR** is "exclusive OR." It gives 1 when the inputs are **different**. It is the "one or the other, but not both" gate that [AND, OR, and NOT gates](./01-and-or-not.md) mentioned.

| A | B | AND | OR | NAND | NOR | XOR |
|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| 0 | 1 | 0 | 1 | 1 | 0 | 1 |
| 1 | 0 | 0 | 1 | 1 | 0 | 1 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 |

Compare the columns. NAND is AND flipped in every row. NOR is OR flipped in every row. XOR matches OR except in the last row, where both inputs are 1.

The staircase light is on for 01 and 10 and off for 00 and 11. That's XOR. In the US, the switch at each end is called a three-way switch.

**The symbols.** The small circle flips the signal, as on the NOT gate. So NAND is the AND shape with a circle on its tip. NOR is the OR shape with a circle. XOR is the OR shape with a second curved line behind its back edge.

**More inputs.** NAND and NOR take three inputs the same way: NAND is 0 only when all inputs are 1, and NOR is 1 only when all inputs are 0. XOR with three inputs gives 1 when an odd number of inputs are 1.

## Play with it

[![Truth table explorer simulation](../../../sims/truth-table-explorer/preview.png)](../../../sims/truth-table-explorer/index.html)

Open the sim: [Truth table explorer](../../../sims/truth-table-explorer/index.html)

Click a switch or a table row, use the buttons, or press the keys: **A**, **B**, and **C** flip the inputs, **1** to **5** pick AND, OR, NAND, NOR, and XOR, and **I** switches between two and three inputs. Nothing needs dragging.

Try this:
1. Pick **AND**, press **Try every row**, and write down its column. Then pick **NAND** and do the same. What do you notice?
2. Pick **OR** and then **XOR**. Which row is the only one that differs?
3. Pick **NOR**. Click the row 00. It's the only lit row. Why?
4. Pick **XOR** and use three inputs. Count how many rows are lit. Which rows have an odd number of 1s?

## Worked example

A car warning should be on (1) unless both front belts are fastened. Each belt sensor gives 1 when its belt is fastened. Which gate?

1. List the rows for A and B: 00, 01, 10, 11.
2. Fill in the warning. It is off only when both are fastened, so it is 1, 1, 1, 0.
3. Find the column in the table above that reads 1, 1, 1, 0. It is NAND.

## Your turn (faded example)

A garden light should be on only when neither of two sensors sees daylight. A sensor gives 1 when it sees daylight.

1. For the rows 00, 01, 10, 11, the light is ___, ___, ___, ___.
2. The gate with that column is ___.

<details><summary>Answer</summary>

The light is 1, 0, 0, 0. That is NOR: it gives 1 only when both inputs are 0.

</details>

## Say why

Why is XOR different from OR in only one row? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- XOR gives 1 when the inputs differ.
- When both are 1 they don't differ, though OR still gives 1.

</details>

## Practice

1. For two inputs, how many rows give 1 in NAND, in NOR, and in XOR?

<details><summary>Answer</summary>

NAND gives 1 in three rows because it rules out only 11. NOR gives 1 in one row (00), where both inputs are 0. XOR gives 1 in two rows (01 and 10), where the inputs differ.

</details>

2. A student says NAND(1, 0) is 0, because "flip the inputs to 0 and 1, then AND." Show what is wrong.

<details><summary>Answer</summary>

NAND does AND first, then flips the result. 1 AND 0 is 0, and NOT 0 is 1, so NAND(1, 0) is 1. Flipping the inputs first gives the wrong answer here, so that method isn't NAND.

</details>

3. Stretch. Write the eight-row table for a three-input XOR, in order from 000 to 111.

<details><summary>Answer</summary>

XOR gives 1 when an odd number of inputs are 1. In order, Q is 0, 1, 1, 0, 1, 0, 0, 1. The rows 001, 010, and 100 each have one 1. Row 111 has three. The other rows have zero or two 1s, so they give 0.

</details>

## Check yourself

1. Which gate gives 1 only when its inputs are different?
2. A NAND gate has A = 1 and B = 0. What is the output, and why?
3. For which input row does NOR give 1?

<details><summary>Answer</summary>

1. XOR. It gives 1 for 01 and 10 and 0 for 00 and 11.
2. The output is 1. AND gives 0 for this row, and NAND flips it.
3. Row 00. That's the only row where OR gives 0, and NOR flips that 0 to 1.

</details>

## Try it outside the lesson

**One thing to do today:** find a light with two switches, if your home has one. Try the four positions and write whether the light is on in each. Yours may be on when the two match instead of when they differ. Both are normal. Use the switches only, and leave the covers on.

**Worth keeping:** NAND and NOR are AND and OR flipped, and XOR gives 1 when two inputs differ.

## Where this goes next

Next, [Everything from NAND](./03b-everything-from-nand.md) shows that one of these gates can do the work of the others.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
