---
id: math.division-and-factors.factors-and-primes
title: "Factors, multiples, and primes"
summary: "List a number's factors, find primes with a sieve, and break any number into primes."
level: 2
tags: [math, factors, multiples, primes]
track: math
unit: division-and-factors
prerequisites: [math.division-and-factors.remainders]
sims: [prime-sieve]
sources: []
audience: ["grades 4–6"]
defaultView: learn
---

> **After this lesson you can:**
> - list every factor of a number in pairs, and know when to stop looking
> - tell a prime from a composite number and find the primes up to 100
> - write a number as a product of primes and use it to find a common factor or multiple

## Start here

Take 12 coins and arrange them in a rectangle with no gaps. Find every rectangle you can.

Now try with 13 coins. What goes wrong?

## The common wrong idea

"Prime means odd." People believe it because every prime you can name quickly (3, 5, 7, 11, 13) is odd.

But 9 is odd and is $3 \times 3$, so it isn't prime. And 2 is even and **is** prime. Being prime has nothing to do with odd or even. It is about rectangles.

A second slip: calling 1 a prime. It isn't. The reason comes below.

## The idea

**Factors.** A factor of a number divides it with no remainder. Twelve coins make rectangles of $1 \times 12$, $2 \times 6$, and $3 \times 4$, so the factors of 12 are 1, 2, 3, 4, 6, and 12. Factors come in **pairs**, one for each rectangle.

To find them all, test 1, 2, 3, ... in order and write each partner. **Stop when the pair turns around** (after $3 \times 4$ comes $4 \times 3$, which you already have).

**Multiples.** The multiples of 4 are what you get counting by fours: 4, 8, 12, 16, ... "4 is a factor of 12" and "12 is a multiple of 4" say the same thing from the two ends.

**Primes.** Thirteen coins make only one rectangle: a single row. A number with exactly two factors, 1 and itself, is **prime**. A number with more is **composite**. The number 1 has only one factor, so it is neither.

**The sieve.** To find every prime up to 100, write the numbers out. Circle 2 and cross out its other multiples. Circle the next number still standing, 3, and cross out its multiples. Carry on. Whatever is never crossed out is prime. You can stop after 7: the next prime is 11, and $11 \times 11 = 121$ is already past 100. This method is more than two thousand years old and is named for Eratosthenes, a librarian at Alexandria.

**Breaking a number into primes.** Split a composite number into two factors, then split those, until only primes are left:

$$60 = 6 \times 10 = 2 \times 3 \times 2 \times 5 = 2 \times 2 \times 3 \times 5$$

Start with $60 = 4 \times 15$ instead and you end with the same primes. Every whole number above 1 has **exactly one** set of prime factors. That is why 1 is left out of the primes: if 1 counted, you could tack on as many $\times 1$s as you liked and the set would no longer be the only one.

**Two uses.**

- The **greatest common factor** of two numbers is the largest number that divides both. $12 = 2 \times 2 \times 3$ and $18 = 2 \times 3 \times 3$ share one 2 and one 3, so it is $2 \times 3 = 6$. You'll use it in the fractions unit to write a fraction in its simplest form.
- The **least common multiple** is the smallest number both divide. For 4 and 6, the multiples of 6 are 6, 12, ... and 12 is the first that 4 also divides. You'll use it in the fractions unit to add fractions with different bottoms.

## Play with it

[![Prime sieve simulation](../../../sims/prime-sieve/preview.png)](../../../sims/prime-sieve/index.html)

Open the sim: [Prime sieve](../../../sims/prime-sieve/index.html)

Try this:
1. Before you press anything, guess how many numbers from 1 to 100 are prime. Then run the sieve and read **Still standing**.
2. Watch the message after each step. What is the first new number each prime crosses out? Why does 11 cross out nothing?
3. Switch to **Rectangles**. Which numbers up to 60 make the most rectangles? Which make a square, and what is odd about their number of factors?

## Worked example

Find the greatest common factor and the least common multiple of 24 and 36.

1. Break each into primes. $24 = 2 \times 12 = 2 \times 2 \times 6 = 2 \times 2 \times 2 \times 3$. And $36 = 6 \times 6 = 2 \times 3 \times 2 \times 3 = 2 \times 2 \times 3 \times 3$.
2. Greatest common factor: take what both lists share. Both have two 2s and one 3: $2 \times 2 \times 3 = 12$.
3. Least common multiple: take enough primes to cover each list. Three 2s (for 24) and two 3s (for 36): $2 \times 2 \times 2 \times 3 \times 3 = 72$.
4. Check: $24 \div 12 = 2$ and $36 \div 12 = 3$, with nothing left over. And $72 = 24 \times 3 = 36 \times 2$.

## Your turn (faded example)

List all the factors of 40, then write 40 as a product of primes.

1. $1 \times \square$, $2 \times \square$, 3 doesn't divide 40, $4 \times \square$, $5 \times \square$. The next test, 6, doesn't work, and after that the pairs would turn around.
2. Factors in order: $\square$
3. $40 = 4 \times 10 = \square \times \square \times \square \times \square$

<details><summary>Answer</summary>

$1 \times 40$, $2 \times 20$, $4 \times 10$, $5 \times 8$. Factors: 1, 2, 4, 5, 8, 10, 20, 40. Primes: $40 = 2 \times 2 \times 2 \times 5$.

</details>

## Practice

1. List the factors of 28.

<details><summary>Answer</summary>

$1 \times 28$, $2 \times 14$, $4 \times 7$. Factors: 1, 2, 4, 7, 14, 28.

</details>

2. Is 51 prime? Is 53?

<details><summary>Answer</summary>

51 is not: $51 = 3 \times 17$. 53 is prime: 2, 3, 5, and 7 don't divide it, and $8 \times 8 = 64$ is past 53, so there is nothing else to test.

</details>

3. Write 84 as a product of primes.

<details><summary>Answer</summary>

$84 = 2 \times 42 = 2 \times 2 \times 21 = 2 \times 2 \times 3 \times 7$.

</details>

4. You have 18 red beads and 30 blue beads. You want to make identical bracelets and use every bead. What is the largest number of bracelets, and what goes on each?

<details><summary>Answer</summary>

$18 = 2 \times 3 \times 3$ and $30 = 2 \times 3 \times 5$ share $2 \times 3 = 6$, the greatest common factor. So 6 bracelets, each with 3 red beads and 5 blue.

</details>

5. One bus leaves every 6 minutes and another every 8 minutes. Both leave at noon. When do they next leave together?

<details><summary>Answer</summary>

At the least common multiple of 6 and 8. Multiples of 8: 8, 16, 24. 24 is the first that 6 divides. They leave together at 12:24.

</details>

6. A number has exactly three factors. What can you say about it? Give two examples.

<details><summary>Answer</summary>

Factors pair up, so an odd count means one factor is paired with itself: the number is a square. With only three factors, it is the square of a prime: 4 (1, 2, 4), 9 (1, 3, 9), 25, 49.

</details>

## Check yourself

1. What is the only even prime, and why are there no others?
2. Why is 1 not a prime?
3. When listing factor pairs, how do you know you have them all?

<details><summary>Answer</summary>

1. 2. Every other even number has 2 as a factor besides 1 and itself.
2. It has only one factor, and counting it as prime would spoil the rule that every number breaks into primes in exactly one way.
3. When the next pair would repeat one you already have with the numbers swapped.

</details>

## Where this goes next

- [Order of operations and the calculator](./05-order-of-operations.md)
- [Equivalent fractions](../02-fractions/02-equivalent-fractions.md) and [Adding fractions](../02-fractions/03-adding-fractions.md) use common factors and multiples.

## Sources and credits

The sieve is an ancient method, credited to Eratosthenes of Cyrene. The examples are invented. See [Credits](../../../credits.md).
