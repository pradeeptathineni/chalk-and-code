---
id: math.powers-and-roots.how-things-spread
title: "How things spread"
summary: "Use repeated multiplying to see why something passed on from person to person either fizzles out or takes over."
level: 2
tags: [math, powers, chance, simulation]
track: math
unit: powers-and-roots
prerequisites: [math.powers-and-roots.exponents, math.decimals-and-percents.percent, math.fractions.fraction-of-an-amount]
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

## From earlier lessons


- From [Exponents: multiplying again and again](./01-exponents.md), unit 10: an exponent counts how many copies of the base are multiplied together.
- From [Percent: out of 100](../03-decimals-and-percents/02-percent.md), unit 4: 40% means 40 out of every 100.
- From [A fraction of an amount: share, then count](../02-fractions/08-a-fraction-of-an-amount.md), unit 3: to take a fraction of an amount, the bottom number shares and the top number counts.

Before you go on: what is half of 4, and what is 40% of 100?

<details><summary>Answer</summary>

2, and 40. If that was new, open the lessons above, then come back.

</details>

## Start here

You tell a joke to 2 friends, and each of them tells 2 more. How many hear it in the third round?

<details><summary>Answer</summary>

8. The rounds are 2, then 4, then 8. That is $2^3$.

</details>

Now suppose a friend only passes it on sometimes. Will it still get around the school?

## The common wrong idea

"A little less chance of passing it on means a little less spreading." It feels right because many things work that way: a little less money buys a little less. Spreading is different, because each round multiplies the round before.

## The idea

A **case** is one person who has the thing: the joke, the cold, the rumor. Each case meets some others. Not every meeting passes it on. The **chance** of passing it on is the share of meetings where it does, counted over very many meetings. A chance of one half means about half of them.

So out of the people one case meets, that share catch it:

**new cases per case = meetings × chance**

The number is an **average**: one case might pass it to three people and the next to none, but over many cases it comes out near this. That is why it can be a number like one half.

With 4 meetings and a chance of one half, that is half of 4, which is 2, so the rounds grow like 1, 2, 4, 8. With a chance of one eighth, it is an eighth of 4, which is one half, so the rounds shrink like 1, 0.5, 0.25.

At about 1, it can go either way. Above 1 each round tends to be bigger than the last, so it can take over. Below 1 each round tends to be smaller, so it dies out. Even above 1, a start can fizzle by bad luck in the first few rounds.

A **protected** person is one who cannot catch it, so a meeting with them adds no new case. Who meets whom matters too. If you only meet your neighbors, many of them have had it already, so it needs a higher chance than when you can meet anyone.

This is a model. Real illnesses and real rumors have many more parts.

## Play with it

[![How it catches on](../../../sims/catching-on/preview.png)](../../../sims/catching-on/index.html)

Open the sim: [How it catches on](../../../sims/catching-on/index.html)

Before each run, work out new cases per case and say out loud **take over** or **die out**. Then run it and see.

Try this:
1. Find the smallest chance that still lets it take over.
2. Let each one meet 8, then let them meet anyone.
3. Give some of the field protection. How much is enough?
4. Press **Everything**, then **Try it 100 times**. The same settings can end in different ways.

## Worked example

Each case meets 4 new people, and the chance is 40%.

1. New cases per case: $4 \times 0.4 = 1.6$.
2. In the third round, the **expected** number of new cases from one start, the average over many starts, is $1.6^3 = 4.096$, about 4.
3. In the tenth round it is $1.6^{10}$, about 110.

These are averages early on. Later, fewer people are left to catch it, so growth slows and stops.

## Your turn (faded example)

Each case meets 5 new people, and the chance is 10%.

New cases per case: ____. Will it grow or die out?

<details><summary>Answer</summary>

$5 \times 0.1 = 0.5$. Each round is about half the one before, so it dies out.

</details>

## Say why


Why does a small change, from 0.9 new cases per case to 1.1, change the whole ending? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each round is the round before, times the new cases per case.
- Below 1, every round is smaller than the last, so it fades away.
- Above 1, every round is bigger than the last, so the rounds keep climbing.

A new case: a video is sent to people who each show it to 10 others, and 1 in 20 of those pass it on the same way. Each person who passes it on leads to how many new ones who pass it on? Will it spread? Decide, then open the next answer.

</details>

<details><summary>The new case</summary>

One twentieth of 10 is 0.5. Each round is half the one before, so it dies out. To take over, more than 1 in 10 would have to pass it on, since 10 × 1/10 = 1.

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

[Compound interest](../03-decimals-and-percents/08-compound-interest.md) multiplies round after round in the same way: each year's money is the year before's, times the same number.

## Sources and credits

The words, numbers, and simulation are original. See [Credits](../../../credits.md).
