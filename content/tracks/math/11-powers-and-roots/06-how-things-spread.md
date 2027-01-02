---
id: math.powers-and-roots.how-things-spread
title: "How things spread"
summary: "Use repeated multiplying to see why something passed on from person to person either fizzles out or takes over."
level: 2
tags: [math, powers, chance, simulation]
track: math
unit: powers-and-roots
prerequisites: [math.powers-and-roots.exponents]
sims: [catching-on]
sources: []
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - find how many new cases each case leads to, on average
> - use powers to see how fast that grows or shrinks
> - say why a small change in that number can change the whole result

## Start here

You tell a joke to 2 friends, and each of them tells 2 more. How many hear it in the third round?

<details><summary>Answer</summary>

8. The rounds are 2, then 4, then 8. That is $2^3$.

</details>

Now suppose a friend only passes it on sometimes. Will it still get around the school?

## The common wrong idea

"A little less chance of passing it on means a little less spreading." It feels right because many things work that way: a little less money buys a little less. Spreading is different, because each round multiplies the round before.

## The idea

Each person who has something meets some others, and passes it to each one with some chance. The average number of new people each one passes it to is

**new cases per case = meetings × chance**

With 4 meetings and a chance of one half, that is 2, so the rounds grow like 1, 2, 4, 8. With a chance of one eighth, it is one half, so the rounds shrink like 1, 0.5, 0.25.

At about 1, it can go either way. Above 1 it can take over, and below 1 it dies out. Even above 1, a start can fizzle by bad luck in the first few rounds.

Who meets whom matters too. If you only meet your neighbors, many of them have had it already, so it needs a higher chance than when you can meet anyone.

This is a model. Real illnesses and real rumors have many more parts.

## Play with it

[![How it catches on](../../../sims/catching-on/preview.png)](../../../sims/catching-on/index.html)

Open the sim: [How it catches on](../../../sims/catching-on/index.html)

Try this:
1. Find the smallest chance that still lets it take over.
2. Let each one meet 8, then let them meet anyone.
3. Give some of the field protection. How much is enough?
4. Press **Try it 100 times**. The same settings can end in different ways.

## Worked example

Each case meets 4 new people, and the chance is 40%.

1. New cases per case: $4 \times 0.4 = 1.6$.
2. After three rounds, the expected number of new cases from one start is $1.6^3 = 4.096$, about 4.
3. After ten rounds it is $1.6^{10}$, about 110.

These are averages early on. Later, fewer people are left to catch it, so growth slows and stops.

## Your turn (faded example)

Each case meets 5 new people, and the chance is 10%.

New cases per case: ____. Will it grow or die out?

<details><summary>Answer</summary>

$5 \times 0.1 = 0.5$. Each round is about half the one before, so it dies out.

</details>

## Practice

1. Each case meets 8 people with a chance of 25%. How many new cases per case?

<details><summary>Answer</summary>

2, because $8 \times 0.25 = 2$.

</details>

2. Each case leads to 3 new ones. How many are new in the fourth round after one start?

<details><summary>Answer</summary>

81, because $3^4 = 81$.

</details>

## Check yourself

1. What number tells you whether it can grow?
2. Why do protected people help others who are not protected?
3. Why can the same settings give different results?

<details><summary>Answer</summary>

1. The average number of new cases each case leads to. It needs to be above 1.
2. They cannot pass it on, so each case leads to fewer new ones. If that falls below 1, it dies out before reaching most of the others.
3. Each meeting is a chance, and the first few rounds involve very few people.

</details>

## Where this goes next

The idea of multiplying round after round comes back whenever you meet growth and decay.

## Sources and credits

The words, numbers, and simulation are original. See [Credits](../../../credits.md).
