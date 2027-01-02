---
id: math.powers-and-roots.the-slide-rule
title: "The slide rule: multiplying by adding"
summary: "Use two sliding scales to add, then to multiply, and explain why spacing numbers by powers turns one into the other."
level: 3
tags: [math, exponents, logarithms, tools]
track: math
unit: powers-and-roots
prerequisites: [math.powers-and-roots.exponents, math.powers-and-roots.scientific-notation, math.powers-and-roots.zero-and-negative-exponents]
sims: [slide-rule]
sources: []
audience: ["grade 8 and up"]
defaultView: learn
---

> **After this lesson you can:**
> - add two numbers with two ordinary rulers
> - multiply and divide two numbers on a slide rule's C and D scales
> - explain why a scale spaced by powers multiplies when you add lengths

## From earlier lessons

- From [Exponents: multiplying again and again](./01-exponents.md), unit 10: multiplying powers of one base adds the exponents.
- From [Scientific notation](./02-scientific-notation.md), unit 10: the power of ten carries the size, and the front number carries the digits.
- From [Zero and negative exponents](./05-zero-and-negative-exponents.md), unit 10: 10 to the power 0 is 1.

What is 10 to the power 2 times 10 to the power 3?

<details><summary>Answer</summary>

10 to the power 5.

</details>

## Start here

You have 3 coins and someone gives you 4 more. How many do you have?

<details><summary>Answer</summary>

7. You already know this one. Next, two rulers will do the same adding for you.

</details>

Take two ordinary rulers. Lay one above the other. Slide the top one along until its 0 sits over the 3 on the bottom one. Now find 4 on the top ruler and look straight down.

You are looking at 7. You just added without doing any arithmetic. Could a ruler be marked differently so that the same two moves **multiply**?

## The common wrong idea

"The marks on a ruler have to be evenly spaced." It feels right because every ruler you have used is.

Even spacing is a choice. It makes distances add. Space the marks another way and distances do something else. On a slide rule, a tool with marked strips that slide past each other, the gap from 1 to 2 is the same as the gap from 2 to 4, and from 4 to 8: each equal step **doubles**.

## The idea

A slide rule multiplies numbers by adding lengths, because its marks are placed by their exponents.

**Adding with rulers.** Sliding the top ruler puts one length after another. Lengths add, so the numbers add.

**Remember the exponent rule.** To multiply powers of the same base, add the exponents:

$$10^2 \times 10^3 = 10^5$$

Multiplying the numbers (100 times 1,000) was done by **adding** something (2 and 3). That is the whole trick.

**Start with a ruler of doublings.** Mark 1, 2, 4, 8, 16 at equal steps. Each step multiplies by 2, so moving 2 steps and then 3 steps lands on $4 \times 8 = 32$: adding steps multiplies numbers. A ruler of tens works the same way: 1, 10, 100, 1,000 at equal steps.

**Where does 2 go on the ruler of tens?** Ten doublings make 1,024, which is very nearly 1,000, and 1,000 is three steps of ten. So ten doublings cover about three steps of ten, and one doubling is about three tenths of a step. A mark between two whole steps has an in-between exponent, and for 2 it is close to 0.3.

**A scale spaced by exponents.** Make a ruler where each number is placed at a distance equal to its **exponent of ten**. 10 goes at distance 1, 100 at distance 2, and 1 at distance 0 (since $10^0 = 1$). The numbers between need exponents that aren't whole: 2 is about $10^{0.301}$, so it goes at 0.301 of the way from 1 to 10. 3 goes at 0.477. That exponent has a name, the **logarithm**: "the logarithm of 2 is about 0.301".

Now slide two such scales. Putting the length for 2 after the length for 3 adds their exponents:

$$10^{0.301} \times 10^{0.477} = 10^{0.778}$$

and the mark sitting at distance 0.778 is 6. Adding lengths multiplied the numbers.

**How to multiply $a \times b$.** The fixed scale is called D and the sliding one C.

1. Slide C until its 1 is over $a$ on D.
2. Find $b$ on C.
3. Read D directly underneath: that is $a \times b$.

**How to divide.** Run it backwards. Put $b$ on C over the number on D that you want to divide. Look under C's 1: there is the answer. This takes one length away from another, which subtracts the exponents, and that divides.

**What it was for.** William Oughtred put two such scales side by side in the 1620s, a few years after John Napier published the idea of logarithms. For about 350 years, until pocket calculators arrived in the 1970s, engineers, navigators, and scientists did their multiplying this way. It gives about three digits, which was enough to build bridges and aim rockets. The user keeps track of the decimal point with scientific notation: for $230 \times 0.04$, work out $2.3 \times 4 = 9.2$ on the rule and $10^2 \times 10^{-2} = 10^0$ in your head.

## Play with it

[![Slide rule simulation](../../../sims/slide-rule/preview.png)](../../../sims/slide-rule/index.html)

Open the sim: [Slide rule](../../../sims/slide-rule/index.html)

Try this:
1. In **Add**, work out $6 + 7$ with the rulers. Then read it backwards as a subtraction.
2. In **Multiply**, set C's 1 over 2 and look at 3, 4, and 5 on C. You have the whole two-times table at once, without moving anything. Why?
3. Work out $2.5 \times 3.2$. Then use the same setting to read $8 \div 3.2$.
4. Work out $4 \times 5$. The sim's lower scale carries on past 10, so the answer is there to read. On a real rule, and on the paper strips below, both scales stop at 10 and the answer runs off the end. The fix: put C's 10 over the 4 instead of C's 1, and read under C's 5. It shows 2, and your estimate tells you that means 20. Moving C back by its whole length divides by 10, so only the decimal point changes.

Then make one: print or draw two strips with marks at these fractions of the strip's length for 1 to 10: 0, 0.301, 0.477, 0.602, 0.699, 0.778, 0.845, 0.903, 0.954, 1. Slide one along the other and multiply.

## Worked example

Use the slide rule idea to find $4 \times 2.5$.

1. Slide C so its 1 is over 4 on D. C has now been pushed along by the length for 4.
2. Find 2.5 on C. That is a further length for 2.5 along.
3. Underneath, D reads 10. Check: $4 \times 2.5 = 10$.

In exponents: 4 is about $10^{0.602}$ and 2.5 is about $10^{0.398}$. Add: $10^{1.000} = 10$.

## Your turn (faded example)

Use the table of positions (2 at 0.301, 3 at 0.477, 4 at 0.602, 5 at 0.699, 6 at 0.778, 8 at 0.903) to find $2 \times 4$ by adding.

1. The position of 2 is $\square$ and the position of 4 is $\square$.
2. Add them: $\square$.
3. The number at that position is $\square$.

<details><summary>Answer</summary>

$0.301 + 0.602 = 0.903$, which is the position of 8.

</details>

## Say why

Why does adding two lengths on a slide rule multiply two numbers? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each mark sits at a length equal to its power of ten.
- Adding lengths adds the powers, and adding powers multiplies the numbers.

</details>

## Practice

1. On two ordinary rulers, the top ruler's 0 is over 5. What is under the top ruler's 8?

<details><summary>Answer</summary>

13, because $5 + 8 = 13$.

</details>

2. On a slide rule, C's 1 is over 3 on D. What is on D under C's 2? Under C's 3?

<details><summary>Answer</summary>

6 and 9.

</details>

3. Using the table in Your turn, find $2 \times 3$ by adding positions.

<details><summary>Answer</summary>

$0.301 + 0.477 = 0.778$, the position of 6.

</details>

4. Using the same table, find $8 \div 2$ by subtracting positions.

<details><summary>Answer</summary>

$0.903 - 0.301 = 0.602$, the position of 4.

</details>

5. The position of 2 is 0.301. Without a table, what is the position of 4, of 8, and of 5?

<details><summary>Answer</summary>

$4 = 2 \times 2$: $0.602$. $8 = 2 \times 2 \times 2$: $0.903$. $5 = 10 \div 2$: $1 - 0.301 = 0.699$.

</details>

6. You need $320 \times 0.015$. The slide rule gives $3.2 \times 1.5 = 4.8$. Where does the decimal point go?

<details><summary>Answer</summary>

$320 = 3.2 \times 10^2$ and $0.015 = 1.5 \times 10^{-2}$. The powers of ten make $10^0 = 1$, so the answer is 4.8.

</details>

## Check yourself

1. What do two sliding rulers do to lengths?
2. On a slide rule's scale, what decides where a number is placed?
3. Which exponent rule makes the slide rule work?

<details><summary>Answer</summary>

1. They add them.
2. Its exponent of ten (its logarithm).
3. To multiply powers of the same base, add the exponents.

</details>

## Try it outside the lesson

**One thing to do today:** Cut two paper strips, mark them like two rulers from 0 to 10, and use them to add 2 and 5.

**Worth keeping:** Put lengths end to end, and a scale spaced by exponents multiplies.

## Where this goes next

- [A spreadsheet does the arithmetic](../08-graphs-and-functions/04-spreadsheets.md)
- Later courses call the "exponent of ten" a logarithm and study it in its own right.

## Sources and credits

The history is common knowledge: John Napier published logarithms in 1614 and William Oughtred made the first slide rules in the 1620s. The examples are invented. See [Credits](../../../credits.md).
