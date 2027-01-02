---
id: logic-and-circuits.a-machine-that-adds.four-bit-adder
title: "Adding four bits: a row of full adders"
summary: "Chain four full adders so each carry feeds the next column, and add two four-bit numbers."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: a-machine-that-adds
prerequisites: [logic-and-circuits.a-machine-that-adds.full-adder, math.number-sense.adding-on-paper, logic-and-circuits.counting-in-binary.converting-numbers]
sims: [adder-lab]
sources:
  - { title: "Wikipedia, Adder (electronics) (ripple-carry adder section)", url: "https://en.wikipedia.org/wiki/Adder_(electronics)", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Binary number", url: "https://en.wikipedia.org/wiki/Binary_number", license: "CC-BY-SA-4.0", use: reference }
  - { title: "CircuitVerse (browser circuit simulator)", url: "https://circuitverse.org", license: "MIT", use: reference }
  - { title: "Logisim-evolution (circuit simulator)", url: "https://github.com/logisim-evolution/logisim-evolution", license: "GPL-3.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - connect four full adders in a row, with each carry out feeding the next carry in
> - add two four-bit numbers and read a five-bit answer
> - explain why the carries have to go from right to left
> - spot when an answer needs a fifth bit

## From earlier lessons

- From [The full adder: adding a carry](./02-the-full-adder.md), unit 5: a full adder counts three bits and writes the count in binary.
- From [Adding on paper: carry the ten](../../math/01-number-sense/07-adding-on-paper.md), unit 1 of Math: ten in one column makes one in the column to its left.
- From [Converting numbers](../04-counting-in-binary/02-converting-numbers.md), unit 4: each place is worth twice the one to its right.

What does a full adder give for 1, 1, and 1?

<details><summary>Answer</summary>

Sum 1, carry 1.

</details>

## Start here

You add 27 and 5 on paper. The right column makes 12. Where does the 1 from the 12 go?

<details><summary>Answer</summary>

Into the next column to the left. You already know this one: that is carrying, and adders wired in a row do the same.

</details>

You have four full adders. You want to add 6 and 7, written 0110 and 0111.

Each full adder has three inputs (A, B, and carry in) and two outputs (sum and carry out). Draw four of them in a row, one per column. The inputs A and B for each column are the digits of the two numbers.

Here's the puzzle. Which wires go between the adders? Which way do they point? And what goes into the carry in of the very first column, where there's nothing to carry?

Sketch it, then check by adding 0110 and 0111 on paper.

## The common wrong idea

"Each column can work on its own, so the order of the adders doesn't matter."

It feels right because every column does the same job, and the digits of A and B are all there from the start.

But the digits in a column aren't the whole story. The carry from the column on the right can change the answer on the left. In 0111 + 0001, the first column makes a carry, and that carry passes through the next two columns. The left-hand digit isn't settled until it has traveled all the way across. So the adders have to be connected in order. The carry out of the right-hand adder goes into the carry in of its left-hand neighbor. Swap them around and the answer is wrong.

## The idea

Each gate takes a tiny time to react, so a signal that has to pass through more gates takes longer to arrive.

Number the columns from the right. Column 0 is the 1s place, column 1 is the 2s place, column 2 is the 4s place, and column 3 is the 8s place.

To add two four-bit numbers, use four full adders:

1. Each adder gets one bit of A and one bit of B from its own column.
2. Column 0's carry in is 0, because nothing comes from the right. You can wire it to a fixed 0.
3. Each adder's carry out goes into the carry in of the adder to its left.
4. The four sum outputs are the four low bits of the answer.
5. The carry out of column 3 is a fifth bit. It's the 16s place.

The answer has five bits, because the biggest sum is 15 + 15 = 30, and 30 needs five bits.

This is called a **ripple-carry adder**. The carry ripples from right to left, like a line of dominoes. Each adder has to wait for the carry from the one before it.

It uses four full adders of five gates each, so twenty gates in all.

## Play with it

[![Adder lab simulation](../../../sims/adder-lab/preview.png)](../../../sims/adder-lab/index.html)

Open the sim: [Adder lab](../../../sims/adder-lab/index.html)

Pick **Four-bit adder**, or press **M** until it shows. Click or tap a bit to flip it, use the buttons, or press the keys. Keys **1** to **4** flip the bits of A from left to right, and keys **5** to **8** flip the bits of B. **Add 1 to A** counts up for you. Nothing needs dragging.

Try this:
1. The sim starts at 6 + 7. Check that it shows 13, and that the carries match the worked example below.
2. Set A to 0111 (7) and B to 0001 (1). Follow the yellow carry wire from right to left. How many adders does it pass through? What is the answer?
3. Set A to 1111 and B to 0001. The four sum bits are all 0. Where did the answer go?
4. Try your own pair of numbers, predict the answer, then check it. Does the last readout say "yes", meaning the adder's answer matches plain addition?

In Logisim-evolution, make your full adder from the last lesson into a small circuit of its own. Then place four copies in a row and wire each carry out to the carry in on its left. For A and B, place input pins and set **Data Bits** to 4. Add a **Splitter** (in Wiring) with Fan Out 4 and Bit Width In 4 to get the four single wires, and test a few sums.

## Worked example

Add 0110 (6) and 0111 (7).

1. **Column 0** (1s place). A is 0, B is 1, Cin is 0. One 1. The sum is 1 and Cout is 0.
2. **Column 1** (2s place). A is 1, B is 1, Cin is 0. Two 1s. The sum is 0 and Cout is 1.
3. **Column 2** (4s place). A is 1, B is 1, Cin is 1. Three 1s. The sum is 1 and Cout is 1.
4. **Column 3** (8s place). A is 0, B is 0, Cin is 1. One 1. The sum is 1 and Cout is 0.
5. The final carry out is 0. Read the answer from the left: 0, then the sums from column 3 down to column 0, which are 1, 1, 0, 1. That's 01101.
6. Check it. Binary 1101 is $8 + 4 + 0 + 1 = 13$, and 6 + 7 is 13.

Notice the order of work. You couldn't do column 2 until column 1 had made its carry.

## Your turn (faded example)

Add 1001 (9) and 0101 (5). Column 0 is done for you.

1. **Column 0.** A is 1, B is 1, Cin is 0. The sum is 0 and Cout is 1.
2. **Column 1.** A is 0, B is 0, Cin is ___. The sum is ___ and Cout is ___.
3. **Column 2.** A is 0, B is 1, Cin is ___. The sum is ___ and Cout is ___.
4. **Column 3.** A is 1, B is 0, Cin is ___. The sum is ___ and Cout is ___.
5. Write the five-bit answer, with the final carry on the left. Check it in decimal.

<details><summary>Answer</summary>

Column 1: Cin is 1, so one 1. The sum is 1 and Cout is 0. Column 2: Cin is 0, so one 1. The sum is 1 and Cout is 0. Column 3: Cin is 0, so one 1. The sum is 1 and Cout is 0. The answer is 01110, which is $8 + 4 + 2 = 14$. And 9 + 5 is 14.

</details>

## Say why

Why can't the left column finish first? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- It needs the carry from its right.
- So carries pass along the row one column at a time.

</details>

## Practice

1. Add 1111 (15) and 0001 (1). Give all four sum bits and the final carry. What number is that?

<details><summary>Answer</summary>

The 1 carries through every column. Each column has two 1s, so each sum is 0 and each Cout is 1. The sum bits are 0000 and the final carry is 1. That's 10000, which is 16. This is why the answer needs a fifth bit.

</details>

2. How many full adders and how many gates would an eight-bit adder need? What is the biggest sum, and how many bits does it need?

<details><summary>Answer</summary>

Eight full adders, and each has five gates, so 40 gates. The biggest sum is 255 + 255 = 510. That's more than 255, so it needs nine bits.

</details>

3. Why is a ripple-carry adder slower for 0111 + 0001 than for 0101 + 0010?

<details><summary>Answer</summary>

In 0111 + 0001, the carry made in column 0 passes through columns 1 and 2 and into column 3, so each adder waits for the one before it. In 0101 + 0010, no column makes a carry, so no adder waits on another. The worst case is a carry that crosses every column.

</details>

4. Stretch. Column 0 gets a carry in of 0. What would happen to the answer if you wired it to 1 instead? Try 0110 + 0111.

<details><summary>Answer</summary>

The adder would add one extra, because the 1s column has one more 1 to count. The answer would be 6 + 7 + 1 = 14, which is 01110. A carry in of 1 on column 0 is a way to add 1 for free.

</details>

## Check yourself

1. Which way does the carry travel in the four-bit adder?
2. What goes into the carry in of the first column, and why?
3. Why does the answer have five bits when the inputs have four?

<details><summary>Answer</summary>

1. From right to left, from each adder's carry out into the carry in of the adder on its left.
2. A fixed 0. Nothing is coming in from the right of the 1s place.
3. Two four-bit numbers can add up to as much as 30, which needs five bits. The fifth bit is the carry out of the last column.

</details>

## Try it outside the lesson

**One thing to do today:** add 0101 and 0011 on paper, writing each carry above its column. Check the answer in decimal.

**Worth keeping:** each column waits for the carry from its right.

## Where this goes next

You've built a machine that adds. It takes inputs and gives an answer, but it can't hold on to the answer. Turn the power off and it's gone, and a change on the inputs changes the output at once. To keep a number, a circuit needs something new: a loop of gates that remembers. That's the next unit, starting with [A loop that remembers](../06-remembering/01-a-loop-that-remembers.md).

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
