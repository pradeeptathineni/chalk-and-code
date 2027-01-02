---
id: logic-and-circuits.taking-away.two-flags-zero-and-carry
title: "Two flags: zero and carry"
summary: "Read the zero and carry wires of the adder to tell, without looking at the answer, whether two numbers are equal and which is larger."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: taking-away
prerequisites: [logic-and-circuits.taking-away.subtracting-with-an-adder, logic-and-circuits.logic-gates.nand-nor-xor, logic-and-circuits.taking-away.numbers-below-zero]
sims: [take-away]
sources:
  - { title: "Wikipedia, Status register", url: "https://en.wikipedia.org/wiki/Status_register", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Carry flag", url: "https://en.wikipedia.org/wiki/Carry_flag", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 15
---

> **After this lesson you can:**
> - say what the zero flag and the carry flag are after any addition or subtraction
> - say what the carry flag means after a subtraction
> - compare two numbers by subtracting and reading the flags
> - build the zero flag from gates you know

## From earlier lessons

- From [Subtracting with an adder](./02-subtracting-with-an-adder.md), unit 8: to subtract, flip B and carry in a 1.
- From [NAND, NOR, and XOR](../02-logic-gates/03-nand-nor-xor.md), unit 2: NOR gives 1 only when every input is 0.
- From [Numbers below zero](./01-numbers-below-zero.md), unit 8: with a fixed number of bits, counting wraps round.

In 4 bits, what comes after 1111?

<details><summary>Answer</summary>

0000.

</details>

## Start here

You have 5 dollars in your pocket. A snack costs 3 dollars. Do you have enough? What if it costs 7?

Yes for 3, no for 7. You answered before working out any change. You already know this one: "is it enough?" is a yes or no question, and its answer is separate from the amount left over.

The adder gives an amount. Where does it give the yes or no?

## The common wrong idea

"To tell which of two numbers is larger, a computer needs a special part that compares."

Comparing and subtracting sound like different questions. One asks which, the other asks how much.

The subtraction already knows. While the adder works out A − B, two of its wires settle whether the numbers were equal and whether A was big enough. No new part is needed. You only have to read the wires.

## The idea

**Two wires report on every answer: one says whether it was zero, and the other says whether a carry came out of the top.**

A one-bit report like this is called a **flag**. The adder has two.

The **zero flag**, Z, is 1 when all four answer bits are 0, and 0 otherwise. It is built from one gate you know: a NOR with four inputs, one from each answer bit. NOR gives 1 only when every input is 0.

The **carry flag**, C, is the carry out of the left column. Nothing has to be built. The wire is already there.

What the carry flag means depends on what the adder was doing.

**After an addition**, C is 1 when the true sum was too big for four bits. 9 + 9 is 18. The adder keeps 2 and sends the missing 16 out as the carry.

**After a subtraction**, C is 1 when nothing had to be borrowed, which means A was at least as big as B. That can look backward at first. Here is why it is so. To subtract, the adder goes forward around the ring by 16 − B. If A is at least B, that trip passes 0000, and passing 0000 is what makes a carry. If A is smaller than B, the trip stops short of 0000 and there is no carry.

So one subtraction answers three questions:

| After A − B | It means |
|---|---|
| Z is 1 | A and B are equal |
| C is 1 and Z is 0 | A is larger than B |
| C is 0 | A is smaller than B |

When C is 0, the answer bits read as a plain count have gone around past zero. 0 − 1 gives 1111, which is 15 as a plain count.

The flags are only wires here, so they change the moment A or B changes. The machine at the end of this course keeps each one in a small memory of its own, so that a later step can still ask how the last sum went.

## Play with it

[![Take away simulation](../../../sims/take-away/preview.png)](../../../sims/take-away/index.html?mode=flags)

Open the sim: [Take away](../../../sims/take-away/index.html?mode=flags)

This is the adder from the last lesson with its two flags lit below it. Tap any bit of A or B to flip it. **Subtract switch** or the **M** key turns the switch on and off. In this view every number is read as a plain count, 0 to 15.

Try this:
1. A is 5, B is 3, and the switch is on. Read both flags. What do they say about 5 and 3?
2. Change B to 5. Which flag changed?
3. Change B to 7. Read the flags and the answer. What number does the answer row show?
4. Make A 0 and B 1. What does 0 − 1 show as a plain count?
5. Turn the switch off and make A and B both 9. What does the carry flag say now?
6. With the switch off, find two numbers, neither of them 0, that turn both flags on at once.

## Worked example

Which is larger, 9 or 6? Subtract and read the flags. A is 1001 and B is 0110.

| Step | What you do | Result |
|---|---|---|
| 1 | Flip B | 0110 becomes 1001 |
| 2 | Add A, flipped B and a carry in of 1 | 1001 + 1001 + 1 |
| 3 | Read the four sum bits | 0011 |
| 4 | Read the carry out | 1 |
| 5 | Zero flag: are all four bits 0? | no, so Z is 0 |
| 6 | Look up C = 1, Z = 0 in the table | A is larger than B |

The answer bits say how much larger: 0011 is 3. A program that only wants to know which is larger can ignore them and look at the carry flag alone.

## Your turn (faded example)

Compare 4 and 9 by working out 4 − 9. A is 0100 and B is 1001.

1. B flipped is ___.
2. The adder adds 0100 + ___ + 1, and the four sum bits are ___.
3. The carry out is ___, so C is ___.
4. Z is ___, because ___.
5. So A is ___ than B.

<details><summary>Answer</summary>

1. 0110.
2. 0100 + 0110 + 1, and the sum bits are 1011.
3. 0, so C is 0. No column at the left end had a carry to send out.
4. 0, because the answer bits are not all 0.
5. Smaller. C is 0, so a borrow was needed. As a plain count the answer row shows 11, which is 4 − 9 gone around past zero.

</details>

## Say why

Why does a carry of 1 after A minus B mean nothing was borrowed? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The adder counts forward by 16 minus B.
- It passes 0000 exactly when A is at least B.

</details>

## Practice

1. The adder works out 12 − 12. What are Z and C?

<details><summary>Answer</summary>

Z is 1 and C is 1. The answer bits are 0000, so the zero flag is on. Nothing had to be borrowed, because 12 is at least as big as 12, so the carry flag is on too.

</details>

2. After a subtraction, C is 0. Without seeing the numbers, what do you know about A and B, and what do you know about Z?

<details><summary>Answer</summary>

A is smaller than B, and Z is 0. If the numbers were equal, C would be 1. So C at 0 rules out a zero answer.

</details>

3. The switch is off and the adder adds 13 + 5. What are the answer bits, and what are Z and C?

<details><summary>Answer</summary>

The answer bits are 0010, Z is 0 and C is 1. The true sum is 18, which is 16 + 2. The adder keeps the 2 and the carry flag reports the 16 that did not fit.

</details>

4. A builder makes the zero flag with a four-input OR gate where the NOR should be. What does the flag say now?

<details><summary>Answer</summary>

The reverse. OR gives 1 when any answer bit is 1, so this flag is 1 for every answer except zero. A NOR is an OR followed by a NOT, and that NOT is what makes the flag mean "zero".

</details>

5. Stretch. The machine at the end of this course has an eight-bit adder. It works out 200 + 100, and later 0 − 1. Give the answer and the carry flag each time.

<details><summary>Answer</summary>

200 + 100 is 300, which is 256 + 44. Eight bits keep 44, and the carry flag is 1. For 0 − 1, the count goes around past zero to 255, and the carry flag is 0, because a borrow was needed. Everything in this lesson holds for eight bits, with 256 in place of 16.

</details>

## Check yourself

1. When is the zero flag 1?
2. After a subtraction, what does a carry flag of 1 mean?
3. Which flag tells you that two numbers are equal?

<details><summary>Answer</summary>

1. When every answer bit is 0.
2. Nothing had to be borrowed: A was at least as big as B.
3. The zero flag, after subtracting one from the other.

</details>

## Try it outside the lesson

**One thing to do today:** pick two numbers from 0 to 15 and say both flags for A − B before you set A and B in the simulation.

**Worth keeping:** after a subtraction, a carry of 1 means nothing was borrowed.

## Where this goes next

The adder can now add, subtract and report. The next unit, Choosing, gives a circuit the power to pick one input out of several, and ends by packing this adder and its flags into one part.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
