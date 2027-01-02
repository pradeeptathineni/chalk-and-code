---
id: math.powers-and-roots.scientific-notation
title: "Scientific notation"
summary: "Write very large and very small numbers with powers of ten, compare them, and multiply them."
level: 3
tags: [math, exponents, scientific-notation, place-value]
track: math
unit: powers-and-roots
prerequisites: [math.powers-and-roots.zero-and-negative-exponents, math.powers-and-roots.exponents, math.decimals-and-percents.multiplying-and-dividing-decimals]
sims: [size-ruler]
sources: []
audience: ["grade 8"]
defaultView: learn
---

> **After this lesson you can:**
> - write a number in scientific notation and turn it back into an ordinary number
> - compare two numbers in scientific notation and say about how many times larger one is
> - multiply and divide numbers in scientific notation

## From earlier lessons

- From [Zero and negative exponents](./05-zero-and-negative-exponents.md), unit 10: a negative exponent divides, and does not make a number negative.
- From [Exponents: multiplying again and again](./01-exponents.md), unit 10: multiplying powers of one base adds the exponents.
- From [Multiplying and dividing decimals](../03-decimals-and-percents/04-multiplying-and-dividing-decimals.md), unit 4: multiplying by 10 shifts the digits one place.

What is 10 to the power −2 as a decimal?

<details><summary>Answer</summary>

0.01.

</details>

## Start here

Which is more money, 1,000 dollars or 1,000,000 dollars?

<details><summary>Answer</summary>

1,000,000 dollars. You already know this one: a million is far more than a thousand, and the longer number shows it.

</details>

The Sun is about 150,000,000,000 m from Earth. A red blood cell is about 0.000008 m across.

Read those two numbers out loud to someone. Now ask them to write down what they heard. How did it go? What made it hard?

## The common wrong idea

"The exponent is the number of zeros." That seems sensible, because $10^3$ is 1,000, with three zeros.

It breaks as soon as the first part isn't 1. $3.84 \times 10^8$ is 384,000,000, which has six zeros. The exponent counts how many **places the decimal point moves**, which is the same as how many times you multiply by 10.

One more to watch for: thinking $9 \times 10^3$ is larger than $2 \times 10^5$ because 9 is larger than 2. The power of ten matters far more. 9,000 against 200,000 isn't close.

## The idea

**The form.** A number in scientific notation is

$$a \times 10^n$$

where $a$ is at least 1 and less than 10, and $n$ is a whole number, positive or negative.

**Writing a large number.** Put the decimal point after the first digit, then count how many places you moved it.

$$150{,}000{,}000{,}000 = 1.5 \times 10^{11}$$

The point moved 11 places to the left.

**Writing a small number.** The same, but the point moves right, and the exponent is negative.

$$0.000008 = 8 \times 10^{-6}$$

That says "8, divided by 10 six times".

**Comparing.** Look at the exponents first. Each step of 1 in the exponent is ten times as large. Only if the exponents match do you compare the first parts.

**Multiplying and dividing.** Deal with the first parts and the powers of ten separately, using the exponent rules:

$$(3 \times 10^4) \times (2 \times 10^5) = 6 \times 10^9$$

If the first part comes out as 10 or more, fix it: $40 \times 10^6$ is $4 \times 10^7$.

**On a calculator.** A scientific calculator shows `1.5E11` or `1.5 ×10^11`. The key marked **EE** or **EXP** means "times ten to the". Press `1.5` `EE` `11`. Don't type `× 10` as well, or you will be out by a factor of ten.

## Play with it

[![Powers of ten ruler simulation](../../../sims/size-ruler/preview.png)](../../../sims/size-ruler/index.html)

Open the sim: [Powers of ten ruler](../../../sims/size-ruler/index.html)

Try this:
1. Find the red blood cell and the width of a hair. Predict how many times wider the hair is, then read **Compared**.
2. Which is the bigger jump: from an atom to you, or from you to the distance to the Sun? Count the steps of ten each way.
3. Pick any thing and cover the **Written out** readout. Write the ordinary number yourself from the scientific notation, then check.

## Worked example

Light travels about $3 \times 10^8$ m every second. How long does sunlight take to reach Earth, $1.5 \times 10^{11}$ m away?

1. Time is distance divided by speed: $\dfrac{1.5 \times 10^{11}}{3 \times 10^8}$.
2. First parts: $1.5 \div 3 = 0.5$. Powers: $10^{11-8} = 10^3$.
3. $0.5 \times 10^3$ isn't in the proper form, because 0.5 is less than 1. It equals $5 \times 10^2$.
4. 500 seconds, a little over 8 minutes.

## Your turn (faded example)

Write 0.00042 in scientific notation, then multiply it by $2 \times 10^7$.

1. Move the point until one digit is in front: $4.2$. It moved $\square$ places to the right, so $0.00042 = 4.2 \times 10^{\square}$.
2. Multiply: $(4.2 \times 2) \times 10^{\square + 7} = \square \times 10^{\square}$.
3. As an ordinary number: $\square$.

<details><summary>Answer</summary>

The point moved 4 places, so $0.00042 = 4.2 \times 10^{-4}$. Then $8.4 \times 10^{-4+7} = 8.4 \times 10^3$, which is 8,400.

</details>

## Say why

Why do you compare the powers of ten before the front numbers? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each step in the power is ten times bigger or smaller.
- The front number is between 1 and 10, so it can't make up a whole step.

</details>

## Practice

1. Write in scientific notation: 93,000,000 and 0.0057.

<details><summary>Answer</summary>

$9.3 \times 10^7$ and $5.7 \times 10^{-3}$.

</details>

2. Write as ordinary numbers: $6.02 \times 10^5$ and $1.9 \times 10^{-4}$.

<details><summary>Answer</summary>

602,000 and 0.00019.

</details>

3. Put in order, smallest first: $4 \times 10^6$, $9 \times 10^5$, $1.2 \times 10^7$.

<details><summary>Answer</summary>

$9 \times 10^5$, then $4 \times 10^6$, then $1.2 \times 10^7$. The exponents decide.

</details>

4. Work out $(4 \times 10^3) \times (5 \times 10^6)$ in scientific notation.

<details><summary>Answer</summary>

$20 \times 10^9 = 2 \times 10^{10}$.

</details>

5. Earth is about $1.3 \times 10^7$ m wide. The Sun is about $1.4 \times 10^9$ m wide. About how many Earths would fit across the Sun?

<details><summary>Answer</summary>

$\dfrac{1.4 \times 10^9}{1.3 \times 10^7} \approx 1.08 \times 10^2$: a little over 100.

</details>

6. A computer does $2 \times 10^9$ steps a second. How many in a day of $8.64 \times 10^4$ seconds?

<details><summary>Answer</summary>

$17.28 \times 10^{13} = 1.728 \times 10^{14}$ steps.

</details>

## Check yourself

1. What must be true of the first part, $a$?
2. What does a negative exponent on the ten tell you about the number?
3. When comparing two numbers in scientific notation, what do you look at first?

<details><summary>Answer</summary>

1. It is at least 1 and less than 10.
2. The number is less than 1. (It is small, not negative.)
3. The exponents.

</details>

## Try it outside the lesson

**One thing to do today:** Find a large number in the news or on a package, and write it in scientific notation.

**Worth keeping:** Compare the powers of ten first, then the front numbers.

## Where this goes next

- [The slide rule](./04-the-slide-rule.md): a ruler marked in powers.

## Sources and credits

Sizes and distances are rounded, well-known values. The examples are invented. See [Credits](../../../credits.md).
