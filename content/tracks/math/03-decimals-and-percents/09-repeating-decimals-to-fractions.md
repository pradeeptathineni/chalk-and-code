---
id: math.decimals-and-percents.repeating-decimals-to-fractions
title: "A repeating decimal back to a fraction"
summary: "Turn a decimal that repeats forever into a fraction by moving the digits and subtracting, so the endless part cancels."
level: 3
tags: [math, decimals, fractions, repeating-decimals]
track: math
unit: decimals-and-percents
prerequisites: [math.decimals-and-percents.fractions-as-decimals]
sims: [repeat-cancel]
sources: []
audience: ["grade 8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - multiply a repeating decimal by 10 or 100 to line up its repeating part
> - subtract so the repeating part cancels
> - write the decimal as a fraction and check it by dividing

## Start here

You have 100 apples and you give 1 away. How many apples are left?

<details><summary>Answer</summary>

99. You already know this one, and it is the key step in this lesson: 100 of something, take away 1 of it, leaves 99 of it.

</details>

The decimal 0.272727… never stops. The digits 27 come round again and again. Which fraction is it?

## The common wrong idea

"To turn a repeating decimal into a fraction, write the digits you see over 100."

Let's try it on 0.272727…. The digits we see are 27. Put 27 over 100. The fraction is $\frac{27}{100}$.

Stop here. Think for a few seconds. Check that answer before you trust it. What is off?

<details><summary>A hint</summary>

Turn your fraction back into a decimal. Write it under the decimal you started with. Compare them digit by digit, and keep looking to the right.

</details>

<details><summary>What went wrong, and the right way</summary>

$\frac{27}{100}$ is 0.27, and then it stops. The decimal we started with goes on: 0.272727…. The fraction threw away everything after the first pair.

We need a way to handle the digits that never stop. We will call them the **tail**. Give the number a name, $x$. Then $100x$ means 100 of it, and $99x$ means 99 of it. If two things are equal, dividing both by the same number keeps them equal.

$x = 0.272727…$

Two digits repeat. So take 100 of them. Multiplying by 100 moves every digit two places to the left.

$100x = 27.272727…$

Both lines now have the same tail after the point. Subtract the first line from the second.

- On the left, 100 of $x$ take away 1 of $x$ leaves $99x$.
- On the right, 27.272727… take away 0.272727… leaves exactly 27. The tails cancel.

So $99x = 27$.

Divide both sides by 99.

$x = \frac{27}{99}$

Both 27 and 99 divide by 9. So $\frac{27}{99} = \frac{3}{11}$.

Now check it the same way. Turn the fraction back into a decimal: 3 ÷ 11 = 0.272727…. It matches, all the way along.

</details>

## The idea

Multiply so the tails line up, then subtract, and the endless part is gone.

A **repeating block** is the group of digits that comes round again. Count the digits in the block. That tells you what to multiply by.

- A block of one digit, as in 0.444…: multiply by 10.
- A block of two digits, as in 0.272727…: multiply by 100.
- A block of three digits: multiply by 1,000.

Then take away one of the number. You are left with 9, 99 or 999 of it.

**When some digits come first.** In 0.1666…, the 1 does not repeat. Only the 6 does. Make two copies whose tails match.

1. Name it: $x = 0.1666…$
2. Take 10 of it: $10x = 1.666…$
3. Take 100 of it: $100x = 16.666…$
4. Both of the new lines end in the same run of sixes. Subtract the smaller from the bigger: $90x = 15$.
5. Divide by 90. That gives $x = \frac{15}{90}$. In lowest terms it is $\frac{1}{6}$.

A decimal that repeats can always be written as a fraction this way. Numbers that can be written as a fraction of two whole numbers, with a bottom that is not zero, are called **rational**.

## Play with it

[![Lining up the tails simulation](../../../sims/repeat-cancel/preview.png)](../../../sims/repeat-cancel/index.html)

Open the sim: [Lining up the tails](../../../sims/repeat-cancel/index.html)

The sim opens on 0.333….

1. Press **Next step**. It shows ten of the number, written above the number itself.
2. Press **Next step** again. Look at the digits to the right of the point. What is the same in both lines?
3. Press **Next step** twice more. Watch the tails cancel, and read the fraction.
4. Press **0.272727…**. Before each step, say what you think comes next.
5. Press **0.1666…**. This one needs two multiplied lines. Find out why as you step through it.
6. Last, choose your own. Use the sliders **First digit** and **Second digit** to build a block, and step through it. Start over with **Start again**.

## Worked example

**Write 0.444… as a fraction.**

1. Name it: $x = 0.444…$
2. The block has one digit, so take 10 of it: $10x = 4.444…$
3. Subtract $x$ from $10x$. The tails cancel: $9x = 4$.
4. Divide by 9: $x = \frac{4}{9}$.
5. Check: 4 ÷ 9 gives 0.444…, so it matches.

## Your turn (faded example)

**Write 0.454545… as a fraction.**

1. Name it: $x = 0.454545…$
2. The block has $\square$ digits, so multiply by $\square$.
3. That gives $\square x = 45.454545…$
4. Subtract $x$. The result is $\square x = \square$.
5. So $x = \square$.

<details><summary>Answer</summary>

Two digits, so multiply by 100. Then $99x = 45$. So $x = \frac{45}{99}$. In lowest terms it is $\frac{5}{11}$.

</details>

## Practice

1. Write 0.777… as a fraction.

<details><summary>Answer</summary>

Take $x$ from $10x$. That leaves $9x = 7$. So $x = \frac{7}{9}$.

</details>

2. Write 0.181818… as a fraction in lowest terms.

<details><summary>Answer</summary>

First, $99x = 18$. So $x = \frac{18}{99}$. In lowest terms it is $\frac{2}{11}$.

</details>

3. Write 0.8333… as a fraction.

<details><summary>Answer</summary>

Write $100x = 83.333…$ first.

Under it write $10x = 8.333…$

Subtract, and $90x = 75$. So $x = \frac{75}{90}$. In lowest terms it is $\frac{5}{6}$.

</details>

## Check yourself

1. Why do we subtract?
2. A block has three digits. What do you multiply by?
3. How can you check your fraction?

<details><summary>Answer</summary>

1. The two lines have the same endless tail, so subtracting removes it.
2. By 1,000.
3. Divide the top by the bottom and see whether the same digits come back.

</details>

## Try it outside the lesson

**One thing to do today:** On paper, divide 2 by 9. Write the decimal. Then turn it back into a fraction and see whether you get what you began with.

**Worth keeping:** Line up the tails, then take them away.

## Where this goes next

- [Square roots and irrational numbers](../11-powers-and-roots/03-square-roots.md) meets decimals that never repeat.

## Sources and credits

The examples are original to this lesson. See [Credits](../../../credits.md).
