---
id: logic-and-circuits.taking-away.subtracting-with-an-adder
title: "Subtracting with an adder"
summary: "Turn A − B into an addition by flipping every bit of B and setting the carry in to 1, with one switch and four XOR gates."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: taking-away
prerequisites: [logic-and-circuits.taking-away.numbers-below-zero, logic-and-circuits.a-machine-that-adds.four-bit-adder, logic-and-circuits.logic-gates.nand-nor-xor]
sims: [take-away]
sources:
  - { title: "Wikipedia, Adder–subtractor", url: "https://en.wikipedia.org/wiki/Adder%E2%80%93subtractor", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 15
---

> **After this lesson you can:**
> - rewrite a subtraction as an addition of the opposite
> - subtract two four-bit numbers on the adder by hand
> - say what the subtract switch does to B and to the carry in
> - explain why four XOR gates are all the adder needs to subtract

## From earlier lessons

- From [Numbers below zero](./01-numbers-below-zero.md), unit 8: flip every bit and add 1, and you have the opposite.
- From [Adding four bits: a row of full adders](../05-a-machine-that-adds/03-adding-four-bits.md), unit 5: each column waits for the carry from its right.
- From [NAND, NOR, and XOR](../02-logic-gates/03-nand-nor-xor.md), unit 2: XOR gives 1 when two inputs differ.

What is a bit XOR 1?

<details><summary>Answer</summary>

The bit flipped.

</details>

## Start here

A clock says 2 o'clock. You can find what it said three hours ago by turning the hands back three hours. Is there a way to get the same answer by turning them forward?

Yes: turn them forward nine hours. Both land on 11. On a ring, going back by some amount is the same as going forward by the rest of the ring.

The adder can only go forward. How far forward should it go to take away 3?

## The common wrong idea

"A computer that adds and subtracts must have two machines inside: an adder and a subtractor."

Adding and taking away are taught as two different skills, with two different sets of steps. Two machines seems to follow.

The adder you built is enough. Taking away a number is adding its opposite, and you can already make an opposite: flip every bit, then add 1. All that is missing is a way to do those two things with gates.

## The idea

**To subtract B from A, add A to B with every bit flipped, plus 1.**

In symbols, A − B is A + (the opposite of B). The opposite of B is B flipped, plus 1. So:

A − B = A + (B flipped) + 1

Both parts are cheap to build.

**Flipping, only when asked.** Look at XOR again with one input held still.

| Switch | Bit of B | XOR gives |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

When the switch is 0, the bit comes through as it is. When the switch is 1, the bit comes out flipped. So put one XOR gate on each bit of B, and join all four gates' other inputs to one wire. That wire is the **subtract switch**.

**Adding the 1.** The adder has a carry in on its right-hand column that has been sitting at 0. A carry in of 1 adds exactly 1 to the sum. Join it to the same switch.

Now one wire does both jobs. Switch off: B goes in as it is, the carry in is 0, and the adder adds. Switch on: B goes in flipped, the carry in is 1, and the adder subtracts.

The adder has a carry out too. In this lesson, leave it out of the answer. The answer is the four sum bits. If A is smaller than B, and both are from 0 to 7, read those bits as a signed number.

## Play with it

[![Take away simulation](../../../sims/take-away/preview.png)](../../../sims/take-away/index.html?mode=subtract)

Open the sim: [Take away](../../../sims/take-away/index.html?mode=subtract)

A and B go into the four-bit adder. Tap any bit of A or B to flip it, or use the bit buttons. **Subtract switch** turns the switch on and off, and so does the **M** key. The yellow row is what the adder is sent in place of B.

Try this:
1. A is 5 and B is 3, and the switch is on. Turn the switch off. What does the adder show?
2. Turn the switch on again. Two things changed above the adder. What are they?
3. Read the answer row. Is it 5 − 3?
4. Make A 7 and B 2. Work out the answer bits on paper before you look.
5. Swap them: make A 2 and B 7. Read the answer bits as a signed number.
6. Make A and B the same number, any number. What is the answer, and why is it always that?

## Worked example

Work out 6 − 2 on the adder. A is 0110 and B is 0010.

| Step | What you do | Result |
|---|---|---|
| 1 | Flip every bit of B | 0010 becomes 1101 |
| 2 | Set the carry in | 1 |
| 3 | Add A, flipped B and the carry in | 0110 + 1101 + 1 |
| 4 | Ones column: 0 + 1 + 1 | write 0, carry 1 |
| 5 | Twos column: 1 + 0 + 1 | write 0, carry 1 |
| 6 | Fours column: 1 + 1 + 1 | write 1, carry 1 |
| 7 | Eights column: 0 + 1 + 1 | write 0, carry 1 |
| 8 | Read the four sum bits | 0100, which is 4 |

6 − 2 is 4. The carry out of the eights column is 1 and is left out of the answer.

Step 4 is where the carry in does its work. It joins the ones column like any other carry, and that is the "plus 1" that finishes the opposite of B.

## Your turn (faded example)

Work out 3 − 5 on the adder. A is 0011 and B is 0101.

1. B flipped is ___.
2. The carry in is ___.
3. The adder adds 0011 + ___ + ___.
4. The four sum bits are ___.
5. A is smaller than B, so read the bits as a signed number: ___.

<details><summary>Answer</summary>

1. 1010.
2. 1.
3. 0011 + 1010 + 1.
4. 1110. Ones: 1 + 0 + 1 writes 0 and carries 1. Twos: 1 + 1 + 1 writes 1 and carries 1. Fours: 0 + 0 + 1 writes 1. Eights: 0 + 1 writes 1.
5. −2, because −8 + 4 + 2 = −2. And 3 − 5 is −2.

</details>

## Say why

Why does an adder subtract when B is flipped and a 1 is carried in? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Flip and add 1 gives the opposite of B.
- Adding the opposite is subtracting.

</details>

## Practice

1. Work out 7 − 4 on the adder. Give the flipped B and the answer bits.

<details><summary>Answer</summary>

B is 0100, and flipped it is 1011. The adder adds 0111 + 1011 + 1 and its four sum bits are 0011, which is 3.

</details>

2. Work out 1 − 2 on the adder and read the answer as a signed number.

<details><summary>Answer</summary>

B is 0010, and flipped it is 1101. The adder adds 0001 + 1101 + 1 and its sum bits are 1111. As a signed number that is −1, and 1 − 2 is −1.

</details>

3. A builder joins the subtract switch to the four XOR gates but forgets to join it to the carry in, which stays at 0. With the switch on, what does the adder show for 5 − 3?

<details><summary>Answer</summary>

0001, which is 1. The adder adds 0101 + 1100 + 0. The answer is always one too small, because flipping the bits alone stops one short of the opposite. The carry in supplies the missing 1.

</details>

4. With the switch on, B is 0000. What is the adder sent in place of B, and what is A − 0?

<details><summary>Answer</summary>

It is sent 1111, with a carry in of 1. 1111 plus 1 wraps around to 0000 with a carry, so the sum bits are A, unchanged. Taking away nothing leaves A as it was, which is a good check that the circuit is right.

</details>

5. Stretch. How many gates does it cost to turn a four-bit adder into one that also subtracts? How many for an eight-bit adder?

<details><summary>Answer</summary>

Four XOR gates, one for each bit of B, and one wire from the switch to the carry in. An eight-bit adder needs eight XOR gates. A separate subtractor would have needed about as many gates as the adder itself.

</details>

## Check yourself

1. What does the subtract switch do to B?
2. What else does it do?
3. Which gate flips a bit only when it is told to?

<details><summary>Answer</summary>

1. It flips every bit of B on the way to the adder.
2. It sets the carry in to 1.
3. XOR. With one input at 1 it flips the other input, and with that input at 0 it passes the other through.

</details>

## Try it outside the lesson

**One thing to do today:** pick two numbers from 0 to 7, subtract the smaller from the larger on paper the adder's way, and check the answer against ordinary subtraction.

**Worth keeping:** to subtract, flip B and carry in a 1.

## Where this goes next

The carry out was left out of the answer. It is still worth reading. The next lesson, [Two flags: zero and carry](./03-two-flags-zero-and-carry.md), shows what it says.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
