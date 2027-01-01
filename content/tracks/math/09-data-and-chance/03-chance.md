---
id: math.data-and-chance.chance
title: "Chance with coins and dice"
summary: "Work out probabilities by counting equally likely results and compare them with experiments."
level: 2
tags: [math, probability]
track: math
unit: data-and-chance
prerequisites: [math.data-and-chance.charts]
sims: [dice-roller]
sources:
  - { title: "Illustrative Mathematics, Grade 7 Unit 8: Probability and Sampling", url: "https://im.kendallhunt.com/MS/teachers/2/8/index.html", license: "CC-BY-4.0", use: reference }
  - { title: "OpenStax Prealgebra 2e, 5.5 Averages and Probability", url: "https://openstax.org/books/prealgebra-2e/pages/5-5-averages-and-probability", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - find the probability of an event from equally likely results
> - list the 36 results of two dice
> - explain why short runs can look strange

## Start here

A bag holds 9 red buttons and 1 green one. You pull one out without looking. Which color do you expect?

<details><summary>Answer</summary>

Red. You already know this one: when there are more ways to get red, red is more likely.

</details>

Flip a coin 10 times. Did you get exactly 5 heads? If you got 7, is the coin unfair?

## The common wrong idea

"I've had five heads in a row, so tails is due."

It feels right because about half of many flips are tails, so a run of heads seems to need evening out.

The coin has no memory. The next flip is still one half heads. What happens over many flips is that a lucky streak gets **swamped** by the thousands around it, not paid back.

## The idea

The chance of something is the share of all the results that give it, as long as the results are **equally likely**. **Probability** is the math word for that chance.

$$\text{probability} = \frac{\text{ways it can happen}}{\text{all possible ways}}$$

It runs from 0 (never) to 1 (certain). A fair die gives each face $\frac{1}{6}$. An **experiment** counts what happened. Its share of heads tends to get **closer to** the probability as you do more trials (more flips or throws), though it is rarely exact.

Two dice have $6 \times 6 = 36$ results. Call one red and one blue: (1, 6) and (6, 1) are different results.

| Sum | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Ways | 1 | 2 | 3 | 4 | 5 | 6 | 5 | 4 | 3 | 2 | 1 |

## Play with it

[![Thousands of dice simulation](../../../sims/dice-roller/preview.png)](../../../sims/dice-roller/index.html?mode=die)

Open the sim: [Thousands of dice](../../../sims/dice-roller/index.html?mode=die)

Try this:
1. Press **Throw 1** ten times, then start again and repeat. Are the two pictures alike? Now throw 10,000.
2. Choose **Two dice, added**. Predict the shape of the bars, then throw 10,000.
3. Tick **Show what theory expects**. Does the gap usually shrink as you throw more?

At home: roll two real dice 36 times and tally the sums. Compare your tally with the table, and don't expect a perfect match.

## Worked example

Find the chance that two dice add to 7, and that they add to 2.

1. All results: 36.
2. Sum 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1). That's 6 ways, so $\frac{6}{36} = \frac{1}{6}$.
3. Sum 2: only (1,1), so $\frac{1}{36}$.

## Your turn (faded example)

Find the chance of a sum of 5.

1. The pairs: $(1, \square), (2, \square), (3, \square), (4, \square)$
2. Probability: $\square \div 36$

<details><summary>Answer</summary>

(1,4), (2,3), (3,2), (4,1): 4 ways, so $\frac{4}{36} = \frac{1}{9}$.

</details>

## Practice

1. What is the chance of rolling a 5 with one die?

<details><summary>Answer</summary>

$\frac{1}{6}$.

</details>

2. A bag holds 3 red and 5 blue counters. What is the chance of pulling red without looking?

<details><summary>Answer</summary>

3 of 8 equally likely counters, so $\frac{3}{8}$.

</details>

3. You flip two coins. What is the chance of exactly one head?

<details><summary>Answer</summary>

The results are HH, HT, TH and TT. Two have one head, so $\frac{2}{4} = \frac{1}{2}$.

</details>

4. A coin lands heads 6 times running. What is the chance of heads next, if the coin is fair?

<details><summary>Answer</summary>

Still $\frac{1}{2}$. Earlier flips don't change this one.

</details>

5. A game: you win on a sum of 6, 7 or 8. Your friend wins on 2, 3, 4, 10, 11 or 12. Your friend has twice as many winning numbers. Is the game fair?

<details><summary>Answer</summary>

No, it favors you. Your ways are $5 + 6 + 5 = 16$. Your friend's are $1 + 2 + 3 + 3 + 2 + 1 = 12$. The other 8 ways (sums 5 and 9) win for nobody. Numbers on a list aren't equally likely.

</details>

## Check yourself

1. What is the probability of something certain?
2. How many results do two dice have?
3. Why isn't a 2 as likely as a 7?

<details><summary>Answer</summary>

1. The answer is 1, because it happens every time.
2. The answer is 36, because each of 6 results on one die pairs with 6 on the other.
3. Only one pair makes 2, while six pairs make 7.

</details>

## Try it outside the lesson

**One thing to do today:** Play the dice game from the last practice question with two real dice or the sim, with a partner if you like, then design your own fair version.

**Worth keeping:** A coin or a die has no memory of the throws before.

## Where this goes next

- [Two things in a row: chance trees](./06-chance-trees.md) handles draws where the first changes the second.
- [Letters for numbers](../06-expressions-and-equations/01-letters-for-numbers.md) lets you write rules for any number of throws.

## Sources and credits

The game and problems are written for this lesson. See [Credits](../../../credits.md).
