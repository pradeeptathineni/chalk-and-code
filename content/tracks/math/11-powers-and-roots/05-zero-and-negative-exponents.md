---
id: math.powers-and-roots.zero-and-negative-exponents
title: "Zero and negative exponents"
summary: "Follow the pattern of powers downward to see why a zero exponent gives 1 and a negative exponent divides."
level: 3
tags: [math, exponents, powers, patterns]
track: math
unit: powers-and-roots
prerequisites: [math.powers-and-roots.exponents, math.fractions.what-a-fraction-is, math.negative-numbers.subtracting-negatives]
sims: [power-ladder]
sources: []
audience: ["grades 7–8"]
defaultView: learn
---

> **After this lesson you can:**
> - explain why any number except 0, to the power 0, is 1
> - work out a power with a negative exponent
> - use the adding and subtracting rules when exponents are zero or negative

## From earlier lessons

- From [Exponents: multiplying again and again](./01-exponents.md), unit 10: an exponent counts how many copies of the base are multiplied together.
- From [What a fraction is](../02-fractions/01-what-a-fraction-is.md), unit 3: a fraction counts equal parts of one whole.
- From [Subtracting negative numbers](../04-negative-numbers/03-subtracting-negatives.md), unit 5: subtracting a number is adding its opposite.

What is 2 to the power 3, and what do you divide by to get 2 to the power 2?

<details><summary>Answer</summary>

8, and you divide by 2 to get 4.

</details>

## Start here

You have 8 crackers and give away half. How many are left?

<details><summary>Answer</summary>

4. You already know this one: halving is dividing by 2, and it is the step this lesson repeats.

</details>

You know $2^3$ means three 2s multiplied. So what could $2^0$ mean? No 2s at all, multiplied?

Write down a guess. Most people say 0. Then read this row from left to right, and watch what each step does:

| $2^4$ | $2^3$ | $2^2$ | $2^1$ | $2^0$ |
|---|---|---|---|---|
| 16 | 8 | 4 | 2 | ? |

## The common wrong idea

"A negative exponent makes a negative number." That seems sensible, because a minus sign usually means below zero.

But an exponent isn't the number itself. It counts multiplications. Counting down past zero doesn't flip the sign of anything. It keeps doing what each step down was already doing, which is dividing. $2^{-3}$ is $\tfrac{1}{8}$: small, and positive.

One more to watch for: saying $2^0 = 0$ because "no 2s means nothing". Nothing multiplied leaves you where multiplying starts, and multiplying starts at 1, the way adding starts at 0.

## The idea

Each step down in the exponent, the small raised number, divides by the base, so any base except 0, to the power 0, gives 1, and a negative exponent keeps dividing.

**Follow the pattern down.** Each step to the right divides by 2:

| $2^4$ | $2^3$ | $2^2$ | $2^1$ | $2^0$ | $2^{-1}$ | $2^{-2}$ |
|---|---|---|---|---|---|---|
| 16 | 8 | 4 | 2 | **1** | $\tfrac{1}{2}$ | $\tfrac{1}{4}$ |

After 2 comes 1, so $2^0 = 1$. Nobody decided that. It is the only value that keeps the pattern going.

**The division rule agrees.** $2^3 \div 2^3$ is a number divided by itself, which is 1. The rule says subtract the exponents: $2^{3-3} = 2^0$. So $2^0$ has to be 1. The same argument works for any base except 0. Zero is left out because you can't divide by 0.

**Negative exponents.** Keep dividing and the pattern runs on below 1. A negative exponent means "divide by that many":

$$2^{-3} = \frac{1}{2^3} = \frac{1}{8}$$

Again the division rule agrees: $2^2 \div 2^5$ cancels two 2s and leaves three underneath, and $2 - 5 = -3$.

**The rules still work.** Add exponents to multiply, whatever their signs: $10^5 \times 10^{-2} = 10^3$. Multiplying by $10^{-2}$ is dividing by 100, and 100,000 divided by 100 is 1,000.

## Play with it

[![Up and down the powers](../../../sims/power-ladder/preview.png)](../../../sims/power-ladder/index.html)

Open the sim: [Up and down the powers](../../../sims/power-ladder/index.html)

Try this:
1. Go down to the power 0. Before you look: what should be there?
2. Keep going down. Does the value ever reach zero?
3. In Everything, try base 10.

### Without a screen

Use paper and a calculator.

Try this:
1. Write the row of powers of 3 from $3^4$ down to $3^{-2}$ by dividing by 3 each time. Check $3^0$ and $3^{-1}$ on a calculator.
2. Cut a strip of paper 16 squares long. Halve it, and halve again, writing the length as a power of 2 each time. Keep going past 1 square. What power is half a square?
3. Type $5^0$, $12^0$, and $0.3^0$ into a calculator. Then try $0^0$ and see what yours says. Calculators disagree about that one.

## Worked example

Work out $10^{-3}$, and then $4^2 \times 4^{-2}$.

1. $10^{-3}$ means divide by three 10s: $\tfrac{1}{10 \times 10 \times 10} = \tfrac{1}{1000}$.
2. As a decimal that is 0.001: the 1 sits three places after the point.
3. For $4^2 \times 4^{-2}$, add the exponents: $2 + (-2) = 0$, so the answer is $4^0 = 1$.
4. Check without the rule: $16 \times \tfrac{1}{16} = 1$. They agree.

## Your turn (faded example)

Work out $5^{-2}$ and $3^4 \times 3^{-1}$.

1. $5^{-2} = \dfrac{1}{5^{\square}} = \dfrac{1}{\square}$.
2. $3^4 \times 3^{-1} = 3^{\square}$.
3. That equals $\square$.

<details><summary>Answer</summary>

$5^{-2} = \tfrac{1}{5^2} = \tfrac{1}{25}$. $3^4 \times 3^{-1} = 3^3 = 27$, which is 81 divided by 3.

</details>

## Say why

Why is any number other than zero, to the power 0, equal to 1? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each step down in the exponent divides by the base.
- One step down from the base itself is the base divided by the base, which is 1.

</details>

## Practice

1. Work out $6^0$, $3^{-2}$, and $10^{-4}$.

<details><summary>Answer</summary>

$1$, $\tfrac{1}{9}$, and $\tfrac{1}{10000}$ (which is 0.0001).

</details>

2. Write $\tfrac{1}{32}$ as a power of 2.

<details><summary>Answer</summary>

$2^{-5}$, because $2^5 = 32$.

</details>

3. Put in order from smallest to largest: $2^{-3}$, $2^0$, $2^{-1}$, $2^2$.

<details><summary>Answer</summary>

$2^{-3}$, $2^{-1}$, $2^0$, $2^2$. That is $\tfrac{1}{8}$, $\tfrac{1}{2}$, 1, 4: the same order as the exponents.

</details>

4. Simplify $7^3 \div 7^5$ to a single power, then to a fraction.

<details><summary>Answer</summary>

$7^{3-5} = 7^{-2} = \tfrac{1}{49}$.

</details>

5. A millimeter is $10^{-3}$ meters. How many millimeters make a meter, and how do the exponents show it?

<details><summary>Answer</summary>

1,000. $10^3 \times 10^{-3} = 10^0 = 1$: a thousand thousandths make one.

</details>

6. Is $(-2)^4$ the same kind of thing as $2^{-4}$? Work out both.

<details><summary>Answer</summary>

No. $(-2)^4$ has a negative **base**: $(-2) \times (-2) \times (-2) \times (-2) = 16$. $2^{-4}$ has a negative **exponent**: $\tfrac{1}{16}$.

</details>

## Check yourself

1. Why is $9^0$ equal to 1 and not 0?
2. Is $4^{-2}$ a negative number?
3. What does multiplying by $10^{-1}$ do to a number?

<details><summary>Answer</summary>

1. Each step down in the exponent divides by 9, and $9 \div 9 = 1$. Also $9^2 \div 9^2$ is 1 and is $9^0$.
2. No. It is $\tfrac{1}{16}$: small, but positive.
3. It divides it by 10.

</details>

## Try it outside the lesson

**One thing to do today:** Take a sheet of paper and fold it in half three times. After each fold, write the fraction of the sheet showing as a power of 2.

**Worth keeping:** A negative exponent divides. It does not make a number negative.

## Where this goes next

- [Scientific notation](./02-scientific-notation.md): negative powers of ten for very small numbers.
- [The slide rule](./04-the-slide-rule.md): exponents that aren't whole numbers at all.

## Sources and credits

The examples are invented. See [Credits](../../../credits.md).
