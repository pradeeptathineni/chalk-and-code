---
id: logic-and-circuits.taking-away.numbers-below-zero
title: "Numbers below zero"
summary: "Read four bits as a number that can be negative, and make the opposite of a number by flipping its bits and adding one."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: taking-away
prerequisites: [logic-and-circuits.a-machine-that-adds.four-bit-adder]
sims: [take-away]
sources:
  - { title: "Wikipedia, Two's complement", url: "https://en.wikipedia.org/wiki/Two%27s_complement", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 15
---

> **After this lesson you can:**
> - say what happens when a four-bit count goes up from 1111 or down from 0000
> - read any four bits as a signed number from −8 to 7
> - make the opposite of a number by flipping every bit and adding 1
> - say why the same four bits can be 13 or −3

## From earlier lessons

- From [Adding four bits: a row of full adders](../05-a-machine-that-adds/03-adding-four-bits.md), unit 5: each column waits for the carry from its right.

Before you go on: what is 0101 + 1010?

<details><summary>Answer</summary>

1111, which is 5 + 10 = 15. No column carries, because each has one 1 and one 0. If that was new, open the lesson above, then come back.

</details>

## Start here

A clock on the wall says 2 o'clock. What did it say three hours ago?

11 o'clock. You did not need a minus sign. You went back past 12 and came around the other side. On a ring of numbers, going back far enough brings you around to the big numbers.

Four bits make a ring too. What is one less than 0000?

## The common wrong idea

"To hold a negative number, a computer needs somewhere to put the minus sign."

On paper a negative number is a number with a mark in front, so a mark seems to be all it takes.

A wire can only be 0 or 1. There is no third state for a minus sign, and none is needed. The ring already has room for numbers below zero. You only have to agree which patterns they are.

## The idea

**Four bits count around in a ring, so the patterns just before 0000 can stand for the numbers just below zero.**

Count up from 0000 and you reach 1111. Add one more and every column carries: the answer would be 1 0000, five bits. The adder has four. The fifth bit falls off the end, and what is left is 0000. Going around like this is called **wrapping**.

Go the other way. One step back from 0000 is 1111. So 1111 is the pattern that behaves like −1: add 1 to it and you get 0. One more step back is 1110, which behaves like −2.

That is the agreement. Half of the sixteen patterns keep their usual meaning, and the other half stand for negative numbers:

| Bits | 0000 | 0001 | ... | 0111 | 1000 | 1001 | ... | 1110 | 1111 |
|---|---|---|---|---|---|---|---|---|---|
| Plain count | 0 | 1 | ... | 7 | 8 | 9 | ... | 14 | 15 |
| Signed number | 0 | 1 | ... | 7 | −8 | −7 | ... | −2 | −1 |

A number read this way is a **signed number**. The rule for reading one is short: the left bit counts as −8 where it used to count as 8. The other three bits count as 4, 2 and 1, as always.

So 1101 is −8 + 4 + 1, which is −3. And every pattern that starts with 1 is negative.

### Why flipping and adding 1 makes the opposite

The opposite of a number is whatever you add to it to get 0. So for 3 we are looking for the bits that take 0011 around the ring to 0000.

Predict: add a number to a copy of itself with every bit flipped, such as 0011 + 1100. What do you get? Is it the same for every number?

<details><summary>Answer</summary>

1111, every time. In each column one bit is 1 and the other is 0, so each column gives 1 and nothing carries.

</details>

1111 is one step short of 0000. So one more 1 wraps it around:

- number + flipped number = 1111
- number + flipped number + 1 = 0000

So "flipped number + 1" is exactly what adds back to zero. It is the opposite: **flip every bit, then add 1.** Take 3, which is 0011. Flipped, it is 1100. Add 1 and it is 1101, which is −3. Do the same to 1101 and you are back at 0011. This way of writing negative numbers is called **two's complement**, and nearly every computer uses it.

Why does the left bit count as −8? A pattern that starts with 1 sits in the half that we agreed to read 16 steps lower: 1101 is 13 plain, and 13 − 16 = −3. Counting the left bit as −8 where it was 8 takes off exactly those 16. The same step shows that 8 and −8 are one place on the ring, because they are 16 apart. So −8 is its own opposite, and 8 has no signed pattern: the method works for −7 to 7. With six bits the left bit counts as −32.

The bits never say which reading is meant. 1101 is 13 if you are counting and −3 if you are keeping a signed number. Whoever uses the bits decides.

## Play with it

[![Take away simulation](../../../sims/take-away/preview.png)](../../../sims/take-away/index.html?mode=wheel)

Open the sim: [Take away](../../../sims/take-away/index.html?mode=wheel)

The ring shows all sixteen patterns. Inside the ring is each one's plain count, and outside is its signed number. Press **Up one** and **Down one** to move around, or the **U** and **D** keys. The bit buttons flip one bit, and **Flip every bit** flips all four.

Try this:
1. The ring starts at 0011. Press **Down one** three times. Where are you?
2. Press **Down one** once more. Read the bits, the plain count and the signed number.
3. Keep going down to 1000. What is its signed number? Press **Down one** again. What happened?
4. Press **Start over**, so the ring is at 0011 again. Press **Flip every bit**, then **Up one**. What signed number have you made?
5. Do the same two presses again. Where are you now?
6. Find the one pattern, other than 0000, that is its own opposite.

## Worked example

Write −6 in four bits, then read 1011 as a signed number.

**Writing −6**

| Step | What you do | Result |
|---|---|---|
| 1 | Write 6 in four bits | 0110 |
| 2 | Flip every bit | 1001 |
| 3 | Add 1 | 1010 |
| 4 | Check: the left bit counts as −8 | −8 + 2 = −6 |

**Reading 1011**

| Step | What you do | Result |
|---|---|---|
| 1 | The left bit is 1, so start from −8 | −8 |
| 2 | Add the other bits that are 1 | 2 and 1 |
| 3 | Put them together | −8 + 2 + 1 = −5 |

The check in step 4 is worth the few seconds. If flipping and adding 1 went wrong, the two answers will not agree.

## Your turn (faded example)

Write −2 in four bits, then read 1100 as a signed number.

1. 2 in four bits is ___.
2. Flipped, it is ___.
3. Add 1 and it is ___.
4. 1100 has its left bit on, so start from ___.
5. The only other bit that is 1 counts as ___, so 1100 is ___.

<details><summary>Answer</summary>

1. 0010.
2. 1101.
3. 1110. Check: −8 + 4 + 2 = −2.
4. −8.
5. 4, so 1100 is −8 + 4 = −4.

</details>

A case you haven't seen: with eight bits, what do you add to 0010 1000 (40) to get 0000 0000?

<details><summary>Answer</summary>

1101 1000. Flip 0010 1000 to get 1101 0111, then add 1. The two add to 1 0000 0000, and the ninth bit falls off.

</details>

## Say why

Why does flipping every bit and adding 1 give the opposite of a number from −7 to 7? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A number plus its flip has exactly one 1 in every column, which is 1111.
- One more wraps 1111 around to 0000, because the fifth bit falls off.
- So flip plus 1 is the thing that adds to the number to make 0, which is what the opposite means.

</details>

## Practice

1. What is 1111 as a plain count, and what is it as a signed number?

<details><summary>Answer</summary>

15 as a plain count, and −1 as a signed number. As a signed number the left bit counts as −8, so it is −8 + 4 + 2 + 1 = −1. It is also the pattern one step back from 0000.

</details>

2. Write −7 in four bits.

<details><summary>Answer</summary>

1001. 7 is 0111. Flipped, it is 1000. Add 1 and it is 1001. Check: −8 + 1 = −7.

</details>

3. What are the largest and the smallest signed numbers four bits can hold?

<details><summary>Answer</summary>

The largest is 7, which is 0111: the left bit is off and every other bit is on. The smallest is −8, which is 1000: only the left bit is on. There is one more negative number than positive, because 0 uses up one of the patterns that start with 0.

</details>

4. A four-bit counter holds 1111 and counts up by one. What does it hold, and what happened to the carry?

<details><summary>Answer</summary>

It holds 0000. Every column carried, and the carry out of the left column had no fifth bit to go to, so it was lost. As signed numbers this is right: −1 plus 1 is 0.

</details>

5. Stretch. The machine at the end of this course uses eight bits, not four. As a signed number, what does the left bit count as, and what is 1111 1111?

<details><summary>Answer</summary>

The left bit counts as −128, where it used to count as 128. 1111 1111 is −128 + 127, which is −1. It is still the pattern one step back from zero. Read as a plain count the same bits are 255, which is why a machine that counts down past 0 shows 255 next.

</details>

## Check yourself

1. What is one less than 0000 on a four-bit ring?
2. As a signed number, what does the left bit of four count as?
3. What two steps turn a number into its opposite?

<details><summary>Answer</summary>

1. 1111. The count wraps around.
2. −8.
3. Flip every bit, then add 1.

</details>

## Try it outside the lesson

**One thing to do today:** pick a number from 1 to 7, write it in four bits on paper, and make its opposite. Then make the opposite of that, and check you are back where you started.

**Worth keeping:** flip every bit and add 1, and you have the opposite.

## Where this goes next

Now that a number has an opposite, taking away can be done by adding. The next lesson, [Subtracting with an adder](./02-subtracting-with-an-adder.md), does it with the adder you built.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
