---
id: math.division-and-factors.prime-factors
title: "Prime factors, common factors, and common multiples"
summary: "Break any number into primes, and use the pieces to find the greatest common factor and the least common multiple."
level: 2
tags: [math, factors, multiples, primes]
track: math
unit: division-and-factors
prerequisites: [math.division-and-factors.factors-and-primes]
sims: [prime-sieve]
sources: []
audience: ["grades 5–7"]
defaultView: learn
---

> **After this lesson you can:**
> - write any whole number as a product of primes
> - find the greatest common factor of two numbers
> - find the least common multiple of two numbers, and say which of the two a story needs

## Start here

You have 10 coins. Can you lay them out in 2 equal rows?

<details><summary>Answer</summary>

Yes, 5 in each row. You already know this one: 2 × 5 is 10.

</details>

Two friends each break 60 into smaller and smaller factors. One starts with $6 \times 10$. The other starts with $4 \times 15$. Each keeps splitting until nothing splits any further.

Before you try it: will they end with the same numbers?

## The common wrong idea

"To find a number that two numbers both go into, multiply them." It's tempting because it always works: 4 and 6 both divide 24.

But they both divide 12 as well, and 12 is smaller. Multiplying gives **a** common multiple, often not the least one. Two buses that leave every 4 and every 6 minutes meet again after 12 minutes, and anyone who waits 24 has missed one meeting.

Another trap: mixing up the two ideas. A common **factor** is small: it divides both numbers. A common **multiple** is big: both numbers divide it.

## The idea

Every whole number above 1 has exactly one set of prime factors, and comparing two sets shows what the numbers share.

**Breaking a number into primes.** Split a composite number into two factors, then split those, until only primes are left:

$$60 = 6 \times 10 = 2 \times 3 \times 2 \times 5 = 2 \times 2 \times 3 \times 5$$

Start with $60 = 4 \times 15$ instead and you end with the same primes. Every way of splitting a number ends at **the same** primes. That is why 1 is left out of the primes: if 1 counted, you could tack on as many $\times 1$s as you liked and the set would no longer be the only one.

A number's primes are like its parts list. Two numbers can be compared by laying their lists side by side.

**The greatest common factor** of two numbers is the largest number that divides both. $12 = 2 \times 2 \times 3$ and $18 = 2 \times 3 \times 3$ share one 2 and one 3, so it is $2 \times 3 = 6$. Use it when you are **cutting things up evenly**: the biggest equal groups, the largest square tile.

**The least common multiple** is the smallest number both divide. Take enough primes to cover each list: 12 needs two 2s and a 3, 18 needs a 2 and two 3s, so $2 \times 2 \times 3 \times 3 = 36$ covers both. Use it when things **repeat and you want them to line up**: buses, flashing lights, packs of different sizes.

For small numbers, lists are quicker. The multiples of 6 are 6, 12, 18, ... and 12 is the first that 4 also divides.

## Play with it

[![Prime sieve simulation](../../../sims/prime-sieve/preview.png)](../../../sims/prime-sieve/index.html)

Open the sim: [Prime sieve](../../../sims/prime-sieve/index.html)

Try this:
1. Run the sieve to the end. The numbers left standing are the only pieces you may use below.
2. Pick 84 on the board. Split it by hand into two factors, then split those, until every piece is one of the primes left standing. Try a different first split. Same pieces?
3. Do the same for 90. Circle the primes 84 and 90 share. Multiply them: that's the greatest common factor.
4. Now with paper: cut strips 4 squares and 6 squares long. Lay each kind end to end in its own row. Where do the ends first line up?

## Worked example

Find the greatest common factor and the least common multiple of 24 and 36.

1. Break each into primes. $24 = 2 \times 12 = 2 \times 2 \times 6 = 2 \times 2 \times 2 \times 3$. $36 = 6 \times 6 = 2 \times 3 \times 2 \times 3 = 2 \times 2 \times 3 \times 3$.
2. Greatest common factor: take what both lists share. Both have two 2s and one 3: $2 \times 2 \times 3 = 12$.
3. Least common multiple: take enough primes to cover each list. Three 2s (for 24) and two 3s (for 36): $2 \times 2 \times 2 \times 3 \times 3 = 72$.
4. Check: $24 \div 12 = 2$ and $36 \div 12 = 3$, with nothing left over. And $72 = 24 \times 3 = 36 \times 2$.

## Your turn (faded example)

Find the greatest common factor and the least common multiple of 20 and 30.

1. $20 = 2 \times 2 \times \square$ and $30 = 2 \times \square \times 5$.
2. Shared: one 2 and one $\square$. Greatest common factor: $\square$.
3. To cover both lists: two 2s, one 3, and one 5. Least common multiple: $\square$.

<details><summary>Answer</summary>

$20 = 2 \times 2 \times 5$ and $30 = 2 \times 3 \times 5$. They share a 2 and a 5, so the greatest common factor is 10. The least common multiple is $2 \times 2 \times 3 \times 5 = 60$.

</details>

## Practice

1. Write 84 as a product of primes.

<details><summary>Answer</summary>

$84 = 2 \times 42 = 2 \times 2 \times 21 = 2 \times 2 \times 3 \times 7$.

</details>

2. Write 100 as a product of primes. What do you notice about how many of each prime there are?

<details><summary>Answer</summary>

$100 = 2 \times 2 \times 5 \times 5$. Each prime appears twice, because $100 = 10 \times 10$ and each 10 brings one 2 and one 5.

</details>

3. You have 18 red beads and 30 blue beads. You want to make identical bracelets and use every bead. What is the largest number of bracelets, and what goes on each?

<details><summary>Answer</summary>

$18 = 2 \times 3 \times 3$ and $30 = 2 \times 3 \times 5$ share $2 \times 3 = 6$, the greatest common factor. So 6 bracelets, each with 3 red beads and 5 blue.

</details>

4. One bus leaves every 6 minutes and another every 8 minutes. Both leave at noon. When do they next leave together?

<details><summary>Answer</summary>

At 12:24. $6 = 2 \times 3$ and $8 = 2 \times 2 \times 2$, so the least common multiple is $2 \times 2 \times 2 \times 3 = 24$.

</details>

5. A floor is 48 cm by 60 cm. What is the largest square tile that covers it exactly with no cutting?

<details><summary>Answer</summary>

12 cm. $48 = 2 \times 2 \times 2 \times 2 \times 3$ and $60 = 2 \times 2 \times 3 \times 5$ share two 2s and a 3: $2 \times 2 \times 3 = 12$.

</details>

6. Two numbers have a greatest common factor of 1. Give an example, and say what their least common multiple must be.

<details><summary>Answer</summary>

For example 8 and 15. They share no primes, so nothing can be saved: the least common multiple is their product, 120.

</details>

## Check yourself

1. Why does it not matter how you start splitting a number?
2. Which is bigger, a common factor or a common multiple of two numbers?
3. A story has two things repeating at different rates. Which one does it need?

<details><summary>Answer</summary>

1. Every number has exactly one set of prime factors, so every way of splitting ends at the same primes.
2. A common multiple. It is at least as big as both numbers, and a common factor is no bigger than either.
3. The least common multiple: it is the first moment both line up.

</details>

## Try it outside the lesson

**One thing to do today:** Split 90 into primes. Then split it again with a different first step, and compare.

**Worth keeping:** Keep splitting until only primes are left.

## Where this goes next

- [Order of operations and the calculator](./05-order-of-operations.md)
- [Equivalent fractions](../02-fractions/02-equivalent-fractions.md) and [Adding fractions](../02-fractions/03-adding-fractions.md) use common factors and multiples.

## Sources and credits

The examples are invented. See [Credits](../../../credits.md).
