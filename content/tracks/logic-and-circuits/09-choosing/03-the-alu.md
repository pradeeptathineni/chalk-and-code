---
id: logic-and-circuits.choosing.alu
title: "The ALU: one part that adds, subtracts and reports"
summary: "Treat the adder, its subtract switch and its two flags as one part with two number inputs, one control wire, an answer and two flags."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: choosing
prerequisites: [logic-and-circuits.choosing.decoder, logic-and-circuits.taking-away.two-flags-zero-and-carry, logic-and-circuits.taking-away.subtracting-with-an-adder]
sims: [logic-parts]
sources:
  - { title: "Wikipedia, Arithmetic logic unit", url: "https://en.wikipedia.org/wiki/Arithmetic_logic_unit", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 15
---

> **After this lesson you can:**
> - name the inputs and outputs of an ALU
> - give the answer and both flags for any two four-bit numbers, adding or subtracting
> - say why an ALU needs no "go" button

## From earlier lessons

- From [The decoder: one line out of many](./02-the-decoder.md), unit 9: a decoder turns a number into one live wire.
- From [Two flags: zero and carry](../08-taking-away/03-two-flags-zero-and-carry.md), unit 8: the flags say whether the result was zero and whether it carried.
- From [Subtracting with an adder](../08-taking-away/02-subtracting-with-an-adder.md), unit 8: to subtract, flip B and carry in a 1.

How does one adder also subtract?

<details><summary>Answer</summary>

By flipping B and carrying in a 1.

</details>

## Start here

A pocket calculator shows 6. You press +, then 3, then =. What does it show? Now you press −, 3, = instead. What does it show?

9, then 3. The two numbers were the same both times. One key press chose what was done with them.

Inside the calculator, is there one circuit for adding and another for subtracting?

## The common wrong idea

"The adding part waits until it is told to add."

A calculator does nothing until you press =, so the waiting looks built in.

The adder you built never waits. Its gates give an answer for whatever is on their inputs, all the time. Change one bit of A and the answer changes at once. The waiting in a calculator comes from other parts, which decide when to look at the answer and where to keep it. Those are the next unit.

## The idea

**An ALU is the adder, the subtract switch and the two flags packed into one part.**

**ALU** is short for arithmetic logic unit: the part of a computer that does the arithmetic. You have built everything inside it. This lesson draws a box around it and names what goes in and out.

| Wire | Direction | What it carries |
|---|---|---|
| A | in | the first number |
| B | in | the second number |
| subtract | in | 0 to add, 1 to subtract |
| answer | out | A + B, or A − B |
| Z | out | 1 when every answer bit is 0 |
| C | out | the carry out of the top column |

A and B are data. The subtract wire is different. It doesn't carry a number to work on. It tells the part what to do. A wire like that is called a **control wire**.

Inside, the control wire does two jobs you met in the last unit. It flips every bit of B on the way to the adder, and it sets the carry in to 1. Flipping B and adding 1 makes the opposite of B, so the adder works out A + (−B), which is A − B. With the wire at 0, B goes through as it is and the carry in is 0.

Three things to hold on to:

1. The ALU is always working. There is an answer on its output for whatever A, B and subtract are right now.
2. The flags describe the answer on the output right now. After a subtraction, C at 1 means nothing was borrowed.
3. The ALU remembers nothing. Take A away and the answer changes with it.

From here on, the course draws the ALU as one box. When you see it, you know what is inside.

## Play with it

[![Parts of a computer simulation](../../../sims/logic-parts/preview.png)](../../../sims/logic-parts/index.html?mode=alu)

Open the sim: [The ALU](../../../sims/logic-parts/index.html?mode=alu)

A and B enter at the top. The answer and the two flags leave at the bottom. The **Subtract switch** button, or the **M** key, flips the control wire. Tap any bit of A or B to flip it.

Try this:
1. A is 6 and B is 3, and the switch is off. Read the answer and both flags.
2. Turn on the **Subtract switch**. Read the answer and both flags again. You pressed nothing else.
3. Press **Look inside**. Find the row that shows B as it is sent to the adder. Flip the switch and watch that row.
4. With the switch on, make B equal to A. Which flag comes on?
5. With the switch on, make A 2 and B 5. What is C, and what does the answer show?
6. Turn the switch off and find two numbers that turn C on.

## Worked example

A is 9, B is 4 and subtract is 1. Find every output.

| Step | What happens | Result |
|---|---|---|
| 1 | B is 0100; the control wire flips it | 1011 |
| 2 | The control wire sets the carry in | 1 |
| 3 | The adder adds 1001 + 1011 + 1 | 0101, carry out 1 |
| 4 | Answer | 0101, which is 5 |
| 5 | Z: are all answer bits 0? | no, Z = 0 |
| 6 | C: the carry out | C = 1, nothing was borrowed |

So the ALU reports 5, Z = 0, C = 1. With the box closed, you only need to know: 9 − 4 is 5, it isn't zero, and 9 was big enough.

## Your turn (faded example)

A is 7, B is 7 and subtract is 1.

1. The answer is ___.
2. Z is ___, because ___.
3. C is ___, because ___.
4. The control wire now drops to 0. The answer becomes ___.
5. Z is now ___ and C is now ___.

<details><summary>Answer</summary>

1. 0000, since 7 − 7 is 0.
2. 1, because every answer bit is 0.
3. 1, because nothing had to be borrowed: 7 is at least as big as 7.
4. 1110, which is 14, since 7 + 7 is 14.
5. Z is 0 and C is 0. 14 fits in four bits.

</details>

## Say why

Why is the ALU always answering? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- It is made only of gates, so its output follows its inputs.
- The control wire only chooses which question it answers.

</details>

## Practice

1. A is 12, B is 5 and subtract is 0. Give the answer, Z and C.

<details><summary>Answer</summary>

The answer is 0001, Z is 0 and C is 1. 12 + 5 is 17, which is 16 + 1. Four bits keep the 1 and the carry flag reports the 16.

</details>

2. A is 3, B is 8 and subtract is 1. Give the answer as a plain count, and C.

<details><summary>Answer</summary>

The answer shows 11 and C is 0. 3 − 8 needs a borrow, so the count goes around past zero: 3 − 8 + 16 is 11.

</details>

3. Which of the ALU's three inputs is a control wire, and what makes it one?

<details><summary>Answer</summary>

Subtract. A and B are numbers to be worked on. Subtract isn't worked on. It chooses what the part does with the other two.

</details>

4. A and B stay the same and nobody presses anything. Can the answer change?

<details><summary>Answer</summary>

Only if the subtract wire changes. The answer depends on A, B and subtract and on nothing else. The ALU has no memory, so nothing inside it can change by itself.

</details>

5. Stretch. The machine at the end of this course has an eight-bit ALU. A is 200 and B is 100, with subtract at 0. Give the answer and C.

<details><summary>Answer</summary>

The answer is 44 and C is 1. 200 + 100 is 300, which is 256 + 44. Eight bits hold up to 255, so 44 is kept and the carry reports the 256.

</details>

## Check yourself

1. What does ALU stand for?
2. What two things does the subtract wire do inside the ALU?
3. How long does an ALU remember its last answer?

<details><summary>Answer</summary>

1. Arithmetic logic unit.
2. It flips every bit of B and sets the carry in to 1.
3. It doesn't. The answer follows the inputs.

</details>

## Try it outside the lesson

**One thing to do today:** set any A and B in the simulation, cover the answer with your hand, say the answer and both flags for subtract, and then look.

**Worth keeping:** the ALU is always answering, and a control wire chooses the question.

## Where this goes next

You have now met three parts as drawings. In the next lesson you build all three from gates on a bench, and the bench tests them.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
