---
id: logic-and-circuits.logic-gates.nand-nor-xor
title: "NAND, NOR, and XOR"
summary: "Learn three more gates, fill in their truth tables, and see how to build NOT and AND using only NAND gates."
level: 2
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: logic-gates
prerequisites: [logic-and-circuits.logic-gates.more-inputs]
sims: [truth-table-explorer]
sources:
  - { title: "Wikipedia, NAND gate", url: "https://en.wikipedia.org/wiki/NAND_gate", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, NOR gate", url: "https://en.wikipedia.org/wiki/NOR_gate", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Exclusive or", url: "https://en.wikipedia.org/wiki/Exclusive_or", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Functional completeness (why NAND alone is enough)", url: "https://en.wikipedia.org/wiki/Functional_completeness", license: "CC-BY-SA-4.0", use: reference }
  - { title: "CircuitVerse (browser circuit simulator)", url: "https://circuitverse.org", license: "MIT", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - fill in the truth tables for NAND, NOR, and XOR
> - recognize their symbols, including the small circle
> - say in words when each one gives 1
> - build NOT and AND from NAND gates alone

## Start here

A staircase light has one switch at the top and another at the bottom. Both switches are down and the light is off. Flip either switch and the light turns on. Flip the other one too, and it turns off again.

Use 0 for down and 1 for up. Write down what the light does for 00, 01, 10, and 11. Which row disagrees with OR?

## The common wrong idea

"NAND means flip each input, then AND them."

It feels right because a NOT stuck on a gate could sit on either side of it.

Try that with A = 1 and B = 0. Flip both inputs and you get 0 and 1. Then 0 AND 1 gives 0.

NAND flips the **output** of AND. With the same inputs, 1 AND 0 gives 0. Flip that 0 and you get 1.

## The idea

**NAND** is "NOT AND." It gives 0 only when **both** inputs are 1.

**NOR** is "NOT OR." It gives 1 only when **both** inputs are 0.

**XOR** is "exclusive OR." It gives 1 when the inputs are **different**. It is the "one or the other, but not both" gate from lesson 1.

| A | B | AND | OR | NAND | NOR | XOR |
|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| 0 | 1 | 0 | 1 | 1 | 0 | 1 |
| 1 | 0 | 0 | 1 | 1 | 0 | 1 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 |

Compare the columns. NAND is AND flipped in every row. NOR is OR flipped in every row. XOR matches OR except in the last row, where both inputs are 1.

The staircase light is on for 01 and 10 and off for 00 and 11. That's XOR. In the US, the switch at each end is called a three-way switch.

**The symbols.** Remember the circle from lesson 1. It flips the signal. So NAND is the AND shape with a circle on its tip. NOR is the OR shape with a circle. XOR is the OR shape with a second curved line behind its back edge.

**More inputs.** NAND and NOR take three inputs the same way: NAND is 0 only when all inputs are 1, and NOR is 1 only when all inputs are 0. XOR with three inputs gives 1 when an odd number of inputs are 1.

**Why NAND matters.** You can build every other logic gate using only NAND gates. One NAND gate can make NOT. Two can make AND. Unit 7 builds NAND from transistors.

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

Build a NOT gate using only a NAND gate.

1. Remember the NAND table: the output is 0 only when both inputs are 1.
2. Join the two inputs together, so one signal A goes into both. Now the gate only ever sees the rows 00 and 11. The other two rows can't happen.
3. When A = 0, both inputs are 0, so NAND gives 1.
4. When A = 1, both inputs are 1, so NAND gives 0.
5. That's NOT: 0 becomes 1 and 1 becomes 0. A NAND with its inputs tied is a NOT gate.

## Your turn (faded example)

Now build AND from NAND gates only. You already know that AND is NAND followed by NOT.

1. Put A and B into a NAND gate. Call its output X.
2. X is NAND(A, B). What is X for rows 00, 01, 10, and 11?
3. Connect X to both inputs of a second NAND gate. What does it output for each row?
4. Compare that final column with AND.

<details><summary>Answer</summary>

X is 1, 1, 1, 0 for the rows 00, 01, 10, 11. The second gate flips it, so the final output is 0, 0, 0, 1. That's the AND table. Two NAND gates make an AND gate.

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

3. Name the gate for each situation. (a) A hall lamp is on when its two switches are in different positions. (b) A sprinkler runs when neither sensor detects rain. (c) An alarm sounds unless both doors are locked.

<details><summary>Answer</summary>

(a) XOR, because it's 1 when the inputs differ. (b) NOR, because it's 1 only when both inputs are 0. (c) NAND, because it's 0 only when both inputs are 1, which means both doors are locked.

</details>

4. Tie input B of an XOR gate to 1. What does the gate do to A? Do the same for a NAND gate.

<details><summary>Answer</summary>

XOR with B = 1: A = 0 gives 1 and A = 1 gives 0, so the output is NOT A. NAND with B = 1: NAND(A, 1) is NOT(A AND 1), which is NOT A. Both act as NOT. XOR with B = 0 would instead pass A through unchanged.

</details>

5. Stretch. Write the eight-row table for a three-input XOR, in order from 000 to 111.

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

**One thing to do today:** find a light with two switches, if your home has one. Try the four positions and write whether the light is on in each. Use the switches only, and leave the covers on.

**Worth keeping:** NAND and NOR are AND and OR flipped, and XOR gives 1 when two inputs differ.

## Where this goes next

Next is [A circuit from any table](./04-a-circuit-from-any-table.md): so far you have read circuits, and there you start designing them.

To build on screen, go to [Your first circuit](../03-building-in-logisim/01-your-first-circuit.md), where you place a gate in Logisim-evolution and test it.

To try the NAND trick now, open [CircuitVerse](https://circuitverse.org). Place one NAND gate, join its two inputs to one input switch, and connect an output light. Flip the switch and check that it acts as NOT.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
