---
id: logic-and-circuits.a-machine-that-adds.full-adder
title: "The full adder: adding a carry"
summary: "Add three bits with two half adders and an OR gate, and test all eight rows."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: a-machine-that-adds
prerequisites: [logic-and-circuits.a-machine-that-adds.adding-two-bits, logic-and-circuits.logic-gates.a-circuit-from-any-table, logic-and-circuits.logic-gates.the-map-that-shrinks-circuits, logic-and-circuits.logic-gates.and-or-not]
sims: [adder-lab]
sources:
  - { title: "Wikipedia, Adder (electronics) (full adder section)", url: "https://en.wikipedia.org/wiki/Adder_(electronics)", license: "CC-BY-SA-4.0", use: reference }
  - { title: "CircuitVerse (browser circuit simulator)", url: "https://circuitverse.org", license: "MIT", use: reference }
  - { title: "Logisim-evolution (circuit simulator)", url: "https://github.com/logisim-evolution/logisim-evolution", license: "GPL-3.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - say why a column in the middle of a sum needs three inputs
> - build a full adder from two half adders and an OR gate
> - fill in the eight-row table and check it against counting the 1s
> - add two three-bit numbers one column at a time

## From earlier lessons

- From [Adding two bits: the half adder](./01-adding-two-bits.md), unit 5: the sum is XOR and the carry is AND.
- From [A circuit from any table](../02-logic-gates/04-a-circuit-from-any-table.md), unit 2: one AND for each 1 row, then one OR.
- From [The map that shrinks circuits](../02-logic-gates/06-the-map-that-shrinks-circuits.md), unit 2: two 1s that touch differ in one input, so that input drops out.
- From [AND, OR, and NOT gates](../02-logic-gates/01-and-or-not.md), unit 2: OR needs at least one input.

What are the sum and carry of 1 + 1?

<details><summary>Answer</summary>

Sum 0, carry 1.

</details>

## Start here

Three people may each raise a hand. Two of them raise one. How many hands are up?

<details><summary>Answer</summary>

Two. You already know this one: you counted who said yes. A full adder counts the 1s on its three inputs and writes the count in binary.

</details>

Add 11 and 01 in binary, the way you'd add on paper. Start at the right.

The right column is 1 + 1. That gives 0, and you carry a 1. Now the left column. It has a 1 on top, a 0 below, and the carry you just made.

That's three bits to add in one column. The half adder from the last lesson has only two inputs. What would a circuit for this column need? How many inputs, and how many outputs?

Think about the biggest answer one column could give. Then count how many wires you need to show it.

## The common wrong idea

"Three bits can add up to more than two bits can, so the output needs more wires."

It feels right because the sum got bigger. Two bits add up to at most 2. Three bits add up to at most 3.

But 3 in binary is 11. That's still two digits, one for the sum and one for the carry. A column never needs a bigger output, however many columns you have. The biggest case is 1 + 1 + 1, and it fits in two wires. The carry only ever moves one place to the left, and it is always 0 or 1.

## The idea

A **full adder** adds three bits in one column: A, B, and the **carry in** (Cin), which is the carry from the column on the right. It gives two outputs: the **sum** and the **carry out** (Cout).

The table has eight rows, because three inputs make $2^3 = 8$. In each row, the outputs just count the 1s on the inputs, in binary.

| A | B | Cin | Cout | Sum | How many 1s |
|---|---|-----|------|-----|-------------|
| 0 | 0 | 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 0 | 1 | 1 |
| 0 | 1 | 0 | 0 | 1 | 1 |
| 0 | 1 | 1 | 1 | 0 | 2 |
| 1 | 0 | 0 | 0 | 1 | 1 |
| 1 | 0 | 1 | 1 | 0 | 2 |
| 1 | 1 | 0 | 1 | 0 | 2 |
| 1 | 1 | 1 | 1 | 1 | 3 |

Read the Cout and Sum columns together as a two-digit binary number. In the last row, they read 11, which is 3.

You don't need a new kind of gate. Build it from two half adders:

1. **Half adder 1** adds A and B. It gives S1 (the sum) and C1 (the carry).
2. **Half adder 2** adds S1 and Cin. It gives the final **Sum** and a second carry, C2.
3. An **OR** gate combines the two carries: **Cout = C1 OR C2**.

Why OR? Either half adder might make a carry, so Cout is 1 if either does. And they can't both make one in the same row. C1 is 1 only when A and B are both 1. Then S1 is 0, so half adder 2 has nothing to carry. So C1 and C2 are never both 1, and OR is enough.

That's five gates in all: two XOR, two AND, and one OR.

## Play with it

[![Adder lab simulation](../../../sims/adder-lab/preview.png)](../../../sims/adder-lab/index.html)

Open the sim: [Adder lab](../../../sims/adder-lab/index.html)

Pick **Full adder**, or press **M** to switch adders. You can click or tap an input, use the buttons, or press the keys: **A**, **B**, and **C** flip A, B, and the carry in. Nothing needs dragging.

Try this:
1. Set A = 1, B = 1, and carry in = 1. Predict the sum and the carry out first. Then check against the last row of the table.
2. Press **Try every row** and watch the eight rows go by. Which rows turn on the OR gate?
3. In the rows where Cout is 1, watch which half adder made the carry. Can you find a row where both half adders make one?
4. Count the 1s on the inputs for each row. Does the two-digit output always match the count?

In Logisim-evolution, build the half adder first as its own small circuit, with XOR and AND. To do that, choose **Project > Add Circuit**, name it, and build it there. Then open `main` again, click the new name in the left panel, and click on the canvas to place a copy. Then place two copies, add the OR gate, and wire them as in the sim. Test all eight rows with the poke tool, and compare with the table.

## Worked example

Add 011 (3) and 001 (1) one column at a time. Use a full adder in each column, starting at the right.

1. **Right column.** A is 1, B is 1, and Cin is 0, because nothing comes in from the right. Two 1s make binary 10. The sum is 0 and Cout is 1.
2. **Middle column.** A is 1, B is 0, and Cin is the 1 from the right column. Two 1s again. The sum is 0 and Cout is 1.
3. **Left column.** A is 0, B is 0, and Cin is the 1 from the middle. One 1. The sum is 1 and Cout is 0.
4. The last Cout is 0, so there's no new digit on the left. Read the sums from left to right: 1, 0, 0. The answer is 100.
5. Check it. Binary 100 is 4, and 3 + 1 is 4.

Each column does the same job. The only thing that changes between columns is what comes into Cin.

## Your turn (faded example)

Add 101 (5) and 011 (3). The right column is done for you.

1. **Right column.** A is 1, B is 1, and Cin is 0. The sum is 0 and Cout is 1.
2. **Middle column.** A is 0, B is 1, and Cin is ___. The count of 1s is ___, so the sum is ___ and Cout is ___.
3. **Left column.** A is 1, B is 0, and Cin is ___. The count of 1s is ___, so the sum is ___ and Cout is ___.
4. The last Cout becomes a new leftmost digit. What is the full answer, and does it equal 5 + 3?

<details><summary>Answer</summary>

Middle column: Cin is 1, so there are two 1s. The sum is 0 and Cout is 1. Left column: Cin is 1, so there are two 1s. The sum is 0 and Cout is 1. The last Cout of 1 is a new digit on the left. The answer is 1000, which is 8, and 5 + 3 is 8.

</details>

## Say why

Why can a full adder's two carries be joined by an OR? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- It adds two bits, then adds the third to that.
- At most one of those two steps can carry.

</details>

## Practice

1. Run the row A = 1, B = 0, Cin = 1 through the two half adders and the OR gate. Give S1, C1, Sum, C2, and Cout.

<details><summary>Answer</summary>

Half adder 1 adds 1 and 0, so S1 is 1 and C1 is 0. Half adder 2 adds S1 = 1 and Cin = 1, so Sum is 0 and C2 is 1. Cout is C1 OR C2, which is 0 OR 1, so 1. Two 1s on the inputs give binary 10, and the outputs are Cout 1, Sum 0. It matches.

</details>

2. Find the row where both half adders would make a carry, if there is one.

<details><summary>Answer</summary>

There isn't one. C1 needs A = 1 and B = 1, which makes S1 = 0. Then half adder 2 adds 0 and Cin, which can't make a carry. That's why OR works for combining them.

</details>

3. Count the gates in a full adder, and name them.

<details><summary>Answer</summary>

Five. Each half adder has one XOR and one AND, which makes two XOR and two AND, and the OR gate makes five.

</details>

4. Stretch. In the table, list the rows where Sum is 1. What do those rows have in common?

<details><summary>Answer</summary>

The rows are 001, 010, 100, and 111. Each has an odd number of 1s: one or three. The sum digit is 1 when the count of 1s is odd, and the carry out is 1 when the count is two or more.

</details>

## Check yourself

1. What are the three inputs and two outputs of a full adder?
2. What does a full adder have inside it?
3. What is the biggest sum a full adder can produce, and how is it written?

<details><summary>Answer</summary>

1. Inputs: A, B, and the carry in. Outputs: the sum and the carry out.
2. Two half adders and an OR gate.
3. 1 + 1 + 1 = 3, written 11. That's Cout 1 and Sum 1, which fits in two wires.

</details>

## Try it outside the lesson

**One thing to do today:** pick three coins, count heads as 1, and write the total as carry and sum. Try it with no heads, one, two, and three.

**Worth keeping:** a full adder counts three bits and writes the count in binary.

## Where this goes next

One full adder does one column. Line up four of them, feed each carry out into the next carry in, and you can add two four-bit numbers. That's the next lesson: [Adding four bits](./03-adding-four-bits.md).

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
