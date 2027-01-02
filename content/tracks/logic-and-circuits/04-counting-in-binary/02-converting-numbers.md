---
id: logic-and-circuits.counting-in-binary.converting-numbers
title: "Converting numbers"
summary: "Change a binary number to decimal, and a decimal number to binary, using place values."
level: 1
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: counting-in-binary
prerequisites: [logic-and-circuits.counting-in-binary.why-two-digits, math.number-sense.place-value]
sims: [binary-counter]
sources:
  - { title: "Wikipedia, Binary number", url: "https://en.wikipedia.org/wiki/Binary_number", license: "CC-BY-SA-4.0", use: reference }
  - { title: "CS Unplugged, Binary numbers", url: "https://www.csunplugged.org/en/topics/binary-numbers/", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - write the place values of a binary number: 1, 2, 4, 8, 16, and so on
> - turn a binary number into a decimal number
> - turn a decimal number into binary
> - check a conversion by converting back

## From earlier lessons

- From [Why two digits are enough](./01-why-two-digits.md), unit 4: each extra bit doubles the number of patterns.
- From [Place value: what each digit is worth](../../math/01-number-sense/01-place-value.md), unit 1 of Math: where a digit sits says how much it counts.

How many patterns do 3 bits make?

<details><summary>Answer</summary>

8.

</details>

## Start here

A scale has weights of 1, 2, 4, 8, and 16 grams. You may use each weight once or not at all. You can put them on one side only.

1. Which weights make exactly 13 grams?
2. Can you make every whole number of grams from 1 to 31? Is there ever more than one way?

Try 13, 22, and 31 before you read on.

## The common wrong idea

"101 in binary is one hundred one."

It feels right because you have read 101 that way for years.

In decimal, the 1 on the left of 101 is worth 100. In binary, it's worth 4. The three places are fours, twos, and ones, so you get 4 + 1 = 5.

The little 2 in $101_2 = 5$ tells you to read 101 in base 2.

## The idea

Each place in a binary number is worth twice the place to its right. From the right, the place values are:

| Place | 8th | 7th | 6th | 5th | 4th | 3rd | 2nd | 1st |
|---|---|---|---|---|---|---|---|---|
| Value | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |

Why twice? A place can hold only 0 or 1. With the 1, 2, and 4 places all on, you have 7, and no bigger digit is left to use. So the next place has to be worth 8.

A 1 means "use this value." A 0 means "skip it."

**Binary to decimal.** Write the place values over the bits. Add up the values that sit over a 1.

**Decimal to binary.** Start with the biggest place value that fits in the number. Work down to the ones place. Does each value fit in what's left? If yes, write 1 and subtract it. If no, write 0 and move on. When nothing is left, every remaining place is 0.

In the weights puzzle, you get 13 grams with the 8-, 4-, and 1-gram weights. Could you skip the 8? The smaller weights add up to only 7 grams.

The same rule works at every step. Each weight is 1 gram heavier than all the smaller weights combined. If it fits, you need it. If it doesn't, you have to skip it. That gives you exactly one way to make each whole number of grams from 1 to 31.

**Check by converting back.** Add the values over the 1s of your answer. You should get the number you started with.

Two shortcuts help:
- The last bit tells you odd or even. A 1 in the ones place means odd.
- Writing a 0 on the right doubles the number. $1101_2$ is 13, and $11010_2$ is 26.

## Play with it

[![Binary counter simulation](../../../sims/binary-counter/preview.png)](../../../sims/binary-counter/index.html)

Open the sim: [Binary counter](../../../sims/binary-counter/index.html)

The **Sum** readout shows the place values that are on, added up. You can click lamps, press keys **1** to **8**, or move the **Number** slider with the arrow keys.

Try this:
1. Pick **5 bits**. Turn on the lamps for 16, 4, and 1. Read the sum. Is it 21?
2. Use the Number slider to reach 13. Which lamps are on? Check them against the weights puzzle.
3. Set the number to 6, then 12, then 24. Compare the three patterns. What happens to the pattern each time the number doubles?
4. Pick a number yourself, write it in binary on paper, and then set the slider and compare.

## Worked example

Convert $10110_2$ to decimal, then convert 45 to binary.

**Part 1: binary to decimal.**

1. Write the place values above the five bits from left to right. They go in the order 16, 8, 4, 2, 1.
2. The 1s are under 16, 4, and 2. The 0s are under 8 and 1.
3. Add the values over the 1s: 16 + 4 + 2 = 22.

So $10110_2 = 22$.

**Part 2: decimal to binary.**

1. The biggest place value that fits in 45 is 32. Write 1. Left over: 45 − 32 = 13.
2. Does 16 fit in 13? No. Write 0.
3. Does 8 fit in 13? Yes. Write 1. Left: 13 − 8 = 5.
4. Does 4 fit in 5? Yes. Write 1. Left: 1.
5. Does 2 fit in 1? No. Write 0.
6. Does 1 fit in 1? Yes. Write 1. Left: 0.
7. The bits, in order, are 1 0 1 1 0 1, so 45 is $101101_2$.
8. Check: 32 + 8 + 4 + 1 = 45.

## Your turn (faded example)

Convert 37 to binary.

1. The place values are 32, 16, 8, 4, 2, 1. The biggest one that fits in 37 is 32. Write 1. Left: 37 − 32 = ___.
2. Does 16 fit in what's left? ___. Does 8 fit? ___.
3. Does 4 fit? ___. Left: ___.
4. Does 2 fit? ___. Does 1 fit? ___.
5. Write the bits and check by adding.

<details><summary>Answer</summary>

Subtract 32 from 37 and you have 5 left. Neither 16 nor 8 fits, so write two 0s. Take 4 and you have 1 left. Skip 2 and take 1. That gives you $100101_2$. Check by adding 32 + 4 + 1 = 37.

</details>

## Say why

Why does every number have only one binary form? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each place is one more than all the places below it together.
- So you must use a place exactly when the number needs it.

</details>

## Practice

1. Convert $1001_2$ to decimal.

<details><summary>Answer</summary>

The 1s are in the eights and ones places. 8 + 1 = 9.

</details>

2. Convert $11111_2$ to decimal. What do you notice about the answer compared with $2^5$?

<details><summary>Answer</summary>

16 + 8 + 4 + 2 + 1 = 31. It is one less than $2^5 = 32$. With all $n$ bits on, you get the biggest number they can hold, $2^n - 1$.

</details>

3. Convert 50 to binary.

<details><summary>Answer</summary>

32 fits in 50 (1), leaving 18. 16 fits (1), leaving 2. 8 doesn't fit (0). 4 doesn't fit (0). 2 fits (1), leaving 0. 1 doesn't fit (0). The bits are 110010. Check: 32 + 16 + 2 = 50.

</details>

4. What is the biggest number eight bits can show?

<details><summary>Answer</summary>

All eight bits on: 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255. That also fits the rule $2^8 - 1 = 255$.

</details>

5. Stretch. $1101_2$ is 13. Without adding place values, say what $11010_2$ and $110101_2$ are. Explain.

<details><summary>Answer</summary>

$11010_2$ is 26. A 0 added on the right moves every 1 up one place, which doubles each value, so the total doubles: 13 × 2 = 26. $110101_2$ is $11010_2$ with a 1 added on the right. That doubles 26 to 52 and adds 1, so it is 53. Check: 32 + 16 + 4 + 1 = 53.

</details>

## Check yourself

1. What are the place values of a four-bit number, from the right?
2. In $1010_2$, which places are on, and what's the decimal number?
3. What does a 1 in the last place tell you about a number?

<details><summary>Answer</summary>

1. Start at 1 on the right and double each time you move left. You get 1, 2, 4, and 8.
2. The 8 and the 2 are on. 8 + 2 = 10.
3. The number is odd. Every other place is worth an even number, so only the ones place can make a number odd.

</details>

## Try it outside the lesson

**One thing to do today:** write your age in binary, then add up the places to check it.

**Worth keeping:** each place is worth twice the one to its right.

## Where this goes next

Use these same place values to count in [Binary on your fingers](./03-binary-on-your-fingers.md).

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
