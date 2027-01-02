---
id: logic-and-circuits.a-machine-that-adds.adding-two-bits
title: "Adding two bits: the half adder"
summary: "Add two single bits with two gates, and see why the answer needs two output wires, a sum and a carry."
level: 2
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: a-machine-that-adds
prerequisites: [logic-and-circuits.counting-in-binary.binary-on-your-fingers, logic-and-circuits.building-in-logisim.gates-feeding-gates, logic-and-circuits.logic-gates.nand-nor-xor, math.number-sense.adding-on-paper]
sims: [adder-lab]
sources:
  - { title: "Wikipedia, Adder (electronics) (half adder section)", url: "https://en.wikipedia.org/wiki/Adder_(electronics)", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Binary number", url: "https://en.wikipedia.org/wiki/Binary_number", license: "CC-BY-SA-4.0", use: reference }
  - { title: "CircuitVerse (browser circuit simulator)", url: "https://circuitverse.org", license: "MIT", use: reference }
  - { title: "Logisim-evolution (circuit simulator)", url: "https://github.com/logisim-evolution/logisim-evolution", license: "GPL-3.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - add two single bits in binary and write the answer as two bits
> - say what the sum and the carry are
> - match the sum to XOR and the carry to AND
> - build a half adder from two gates and test all four rows

## From earlier lessons

- From [Binary on your fingers](../04-counting-in-binary/03-binary-on-your-fingers.md), unit 4: which ones are up matters as much as how many.
- From [Gates feeding gates](../03-building-in-logisim/03-gates-feeding-gates.md), unit 3: fill in one column per gate.
- From [NAND, NOR, and XOR](../02-logic-gates/03-nand-nor-xor.md), unit 2: XOR gives 1 when two inputs differ.
- From [Adding on paper: carry the ten](../../math/01-number-sense/07-adding-on-paper.md), unit 1 of Math: ten in one column makes one in the column to its left.

How is two written in binary?

<details><summary>Answer</summary>

10.

</details>

## Start here

You have one coin and someone hands you one more. How many coins do you have?

<details><summary>Answer</summary>

Two. You already know this one: one and one make two. What is new is writing two with only the digits 0 and 1.

</details>

Add these in binary, one bit each:

- 0 + 0
- 0 + 1
- 1 + 0
- 1 + 1

In decimal, 1 + 1 is 2. Binary has only two digits, 0 and 1. How do you write two in binary?

Suppose you want a circuit to show the answer. How many output wires do you need, and what does each one mean?

## The common wrong idea

"Adding two bits gives one answer, so one output wire is enough."

Try 1 + 1. The answer is one number, but it takes two digits to write it in binary. Each wire can show only one bit at a time, so you need two wires to show 10.

Think of 9 + 1 in decimal. You write 0 and carry 1. In binary, you do the same thing when you add 1 + 1.

## The idea

Adding in binary works like adding in decimal, one column at a time. The only difference is when you carry. In decimal you carry when a column reaches 10. In binary you carry when a column reaches 2.

For one column with two bits, there are four cases.

| A | B | A + B in decimal | A + B in binary |
|---|---|---|---|
| 0 | 0 | 0 | 00 |
| 0 | 1 | 1 | 01 |
| 1 | 0 | 1 | 01 |
| 1 | 1 | 2 | 10 |

Write each binary answer as two digits. The right-hand digit is the **sum**. It's the digit that stays in this column. The left-hand digit is the **carry**. It's 1 if you carry to the next column and 0 otherwise.

| A | B | Carry | Sum |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 0 | 1 | 0 | 1 |
| 1 | 0 | 0 | 1 |
| 1 | 1 | 1 | 0 |

Now look at each output column on its own, and match it to a gate you know.

- **Sum** is 0, 1, 1, 0. It's 1 when the inputs differ. That's **XOR**.
- **Carry** is 0, 0, 0, 1. It's 1 only when both inputs are 1. That's **AND**.

So the whole circuit is two gates. Send A and B to both of them. The XOR gate gives the sum, and the AND gate gives the carry.

This circuit is called a **half adder**. It's "half" because it can add two bits, but it has no input for a carry coming in from the column on the right. The next lesson adds that.

## Play with it

[![Adder lab simulation](../../../sims/adder-lab/preview.png)](../../../sims/adder-lab/index.html)

Open the sim: [Adder lab](../../../sims/adder-lab/index.html)

Start on **Half adder**. You can click or tap an input in the picture, use the buttons, or press the keys: **A** and **B** flip the inputs. Nothing needs dragging.

Try this:
1. Before you touch anything, predict Sum and Carry for A = 1 and B = 1. Then flip both inputs on and check.
2. Press **Try every row**. Watch the XOR box and the AND box. In which rows does each one light up?
3. Find the one row where both outputs are 0. Is there a row where both outputs are 1?
4. Read the line at the bottom of the picture. Does it match the binary answer in the table above for every row?

Then try it in Logisim-evolution. Open a new circuit and place two input pins (A and B), one XOR gate, one AND gate, and two output pins (Sum and Carry). Wire each input pin to both gates, as you did in the last unit. Connect XOR to Sum and AND to Carry. Poke all four rows and compare them with the table.

## Worked example

Add 1 + 1 with a half adder, and check the result.

1. Set the inputs. A is 1 and B is 1.
2. Send both to the XOR gate. The inputs are the same, so XOR gives 0. The sum is 0.
3. Send both to the AND gate. Both are 1, so AND gives 1. The carry is 1.
4. Read the outputs as one number, carry first and sum second. The carry is 1 and the sum is 0, so the answer is 10.
5. Check it. Binary 10 is $1 \times 2 + 0 \times 1 = 2$. That's 1 + 1 in decimal.

## Your turn (faded example)

Check the row A = 0, B = 1.

1. XOR of 0 and 1 gives ___, so the sum is ___.
2. AND of 0 and 1 gives ___, so the carry is ___.
3. Read the answer, carry first: ___.
4. Is that equal to 0 + 1 in decimal?

<details><summary>Answer</summary>

XOR gives 1, so the sum is 1. AND gives 0, so the carry is 0. The answer is 01, which is binary for 1. And 0 + 1 is 1, so it checks out.

</details>

## Say why

Why is the carry an AND of the two bits? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- You carry only when 1 + 1 makes two.
- That happens exactly when both are 1.

</details>

## Practice

1. Write the half adder table for all four rows, with columns A, B, Carry, and Sum. Which two rows have the same outputs?

<details><summary>Answer</summary>

The rows are 00 (carry 0, sum 0), 01 (carry 0, sum 1), 10 (carry 0, sum 1), and 11 (carry 1, sum 0). Rows 01 and 10 match. Adding 0 + 1 and 1 + 0 gives the same answer, and the adder doesn't care which input has the 1.

</details>

2. A builder wires an OR gate for the sum instead of an XOR gate. Which row gives the wrong answer, and what does the machine say?

<details><summary>Answer</summary>

Row 11. OR gives 1 there, and AND still gives a carry of 1, so the machine says 11, which is 3. The right answer is 10, which is 2. OR and XOR agree on the other three rows and differ only when both inputs are 1.

</details>

3. How many gates did you use to build this half adder? How many times does each input wire split?

<details><summary>Answer</summary>

Two gates, one XOR and one AND. Each input goes to both gates, so each input wire splits once, into two branches.

</details>

4. Stretch. Add 11 + 01 in binary on paper, column by column, starting at the right. Where does a half adder stop being enough?

<details><summary>Answer</summary>

The right column is 1 + 1, which is sum 0, carry 1. A half adder handles this. The left column is 1 + 0, plus the carry of 1 from the right. That's three bits, and a half adder only has two inputs. In binary, 1 + 0 + 1 is 10. Write 0 and carry 1 into a new column. That's 100 in binary. In decimal, 3 + 1 = 4. To get it with gates, you need a circuit that takes a carry in. That's the full adder in the next lesson.

</details>

## Check yourself

1. What are the two outputs of a half adder called?
2. Which gate gives the sum, and which gives the carry?
3. Why does adding 1 + 1 need two output wires?

<details><summary>Answer</summary>

1. The sum is the bit you write in this column. The carry is the bit you pass to the next column.
2. XOR gives the sum because the sum is 1 only when the inputs differ. AND gives the carry because you carry only when both inputs are 1.
3. The answer is binary 10. That's two digits, and each wire holds one digit.

</details>

## Try it outside the lesson

**One thing to do today:** write the four rows of the half adder from memory, then check the carry and sum columns against the gates.

**Worth keeping:** the sum is XOR and the carry is AND.

## Where this goes next

A half adder works for the rightmost column. Each column to its left needs a third input for the carry. You'll wire that input in [The full adder](./02-the-full-adder.md).

For more on adder circuits, look at the Wikipedia page on adders. It uses the same two-gate half adder and shows a few other ways to draw it.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
