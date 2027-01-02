---
id: math.division-and-factors.factors-and-primes
title: "Factors, multiples, and primes"
summary: "List a number's factors in pairs, tell primes from composite numbers, and find every prime up to 100 with a sieve."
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
> - say what a multiple is, and how factors and multiples are the same fact seen from two ends

## Start here

You have 4 chairs. Can you set them in 2 rows with the same number in each?

<details><summary>Answer</summary>

Yes, 2 rows of 2. You already know this one.

</details>

Take 12 coins and arrange them in a rectangle with no gaps. Find every rectangle you can.

Now try with 13 coins. What goes wrong?

## The common wrong idea

"Prime means odd." People believe it because every prime you can name quickly (3, 5, 7, 11, 13) is odd.

But 9 is odd and is $3 \times 3$, so it isn't prime. And 2 is even and **is** prime. Being prime has nothing to do with odd or even. It is about rectangles.

A second slip: calling 1 a prime. It isn't: a prime has exactly two factors, and 1 has only one. The next lesson shows why that rule is worth keeping.

## The idea

A number's factors are the row lengths that split it into equal rows, and a prime is a number with exactly two of them.

**Factors.** A factor of a number divides it with no remainder. Twelve coins make rectangles of $1 \times 12$, $2 \times 6$, and $3 \times 4$, so the factors of 12 are 1, 2, 3, 4, 6, and 12. Factors come in **pairs**, one for each rectangle.

To find them all, test 1, 2, 3, ... in order and write each partner. **Stop when the pair turns around** (after $3 \times 4$ comes $4 \times 3$, which you already have).

**Multiples.** The multiples of 4 are what you get counting by fours: 4, 8, 12, 16, ... "4 is a factor of 12" and "12 is a multiple of 4" say the same thing from the two ends.

**Primes.** Thirteen coins make only one rectangle: a single row. A number with exactly two factors, 1 and itself, is **prime**. A number with more is **composite**. The number 1 has only one factor, so it is neither.

**The sieve.** To find every prime up to 100, write the numbers out. Circle 2 and cross out its other multiples. Circle the next number still standing, 3, and cross out its multiples. Carry on. Whatever is never crossed out is prime. You can stop after 7: the next prime is 11, and $11 \times 11 = 121$ is already past 100. This method is more than two thousand years old and is named for Eratosthenes, a librarian at Alexandria.

## Play with it

[![Prime sieve simulation](../../../sims/prime-sieve/preview.png)](../../../sims/prime-sieve/index.html)

Open the sim: [Prime sieve](../../../sims/prime-sieve/index.html)

Try this:
1. Before you press anything, guess how many numbers from 1 to 100 are prime. Then run the sieve and read **Still standing**.
2. Watch the message after each step. What is the first new number each prime crosses out? Why does 11 cross out nothing?
3. Switch to **Rectangles**. Which numbers up to 60 make the most rectangles? Which make a square, and what is odd about their number of factors?

## Worked example

Find every factor of 36, then decide whether 37 is prime.

1. Test in order and write each partner: $1 \times 36$, $2 \times 18$, $3 \times 12$, $4 \times 9$. 5 doesn't divide 36. $6 \times 6$.
2. The next test would be 7, and $7 \times 7 = 49$ is past 36, so every later pair would repeat one you have. Stop.
3. Factors of 36: 1, 2, 3, 4, 6, 9, 12, 18, 36. That's nine, an odd count, because $6 \times 6$ pairs 6 with itself.
4. Now 37. Test 2, 3, and 5: none divides it. (Only primes need testing: if 4 or 6 divided it, 2 would too.) The next prime is 7, and $7 \times 7 = 49$ is past 37, so there is nothing left to test. 37 is prime.

## Your turn (faded example)

List all the factors of 40, then say whether 41 is prime.

1. $1 \times \square$, $2 \times \square$, 3 doesn't divide 40, $4 \times \square$, $5 \times \square$. The next test, 6, doesn't work, and after that the pairs would turn around.
2. Factors in order: $\square$
3. For 41, test 2, 3, and 5. The next prime is $\square$, and its square is $\square$, which is past 41. So 41 is $\square$.

<details><summary>Answer</summary>

$1 \times 40$, $2 \times 20$, $4 \times 10$, $5 \times 8$. Factors: 1, 2, 4, 5, 8, 10, 20, 40. For 41: none of 2, 3, or 5 divides it, the next prime is 7, and $7 \times 7 = 49$ is past 41, so 41 is prime.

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

3. List the first five multiples of 7. Is 91 a multiple of 7?

<details><summary>Answer</summary>

7, 14, 21, 28, 35. Yes: $7 \times 13 = 91$.

</details>

4. Which of 21, 23, 27, and 29 are prime?

<details><summary>Answer</summary>

23 and 29. $21 = 3 \times 7$ and $27 = 3 \times 9$.

</details>

5. A class of 30 lines up in equal rows with nobody left over. Which row sizes are possible?

<details><summary>Answer</summary>

Any factor of 30: 1, 2, 3, 5, 6, 10, 15, or 30.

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

## Try it outside the lesson

**One thing to do today:** Take a number of coins between 10 and 30 and build every rectangle you can with them.

**Worth keeping:** A prime makes only one rectangle: a single row.

## Where this goes next

- [Prime factors, common factors, and common multiples](./06-prime-factors.md): break any number into primes and put the pieces to work.
- [Equivalent fractions](../02-fractions/02-equivalent-fractions.md) and [Adding fractions](../02-fractions/03-adding-fractions.md) use common factors and multiples.

## Sources and credits

The sieve is an ancient method, credited to Eratosthenes of Cyrene. The examples are invented. See [Credits](../../../credits.md).
