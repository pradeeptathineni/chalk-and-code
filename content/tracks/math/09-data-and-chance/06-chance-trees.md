---
id: math.data-and-chance.chance-trees
title: "Two things in a row: chance trees"
summary: "Draw a tree for two draws from a bag, multiply along a path, add the paths you want, and see what changes when the first counter stays out."
level: 3
tags: [math, probability, tree, fractions]
track: math
unit: data-and-chance
prerequisites: [math.data-and-chance.chance, math.fractions.multiplying-fractions]
sims: [chance-bag]
sources: []
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - draw a tree for two things that happen one after the other
> - find the chance of one path by multiplying, and of several paths by adding
> - say how the second draw changes when the first counter stays out
> - find "at least one" by taking "none" away from 1

## Start here

A bag holds 3 red counters and 2 blue ones. You take out a red one and keep it. How many counters are left in the bag?

<details><summary>Answer</summary>

4 counters, and 2 of them are red. You already know this one: what you keep in your hand is no longer in the bag.

</details>

A bag holds 3 red counters and 2 blue ones. You pull one out without looking, keep it in your hand, and pull out another.

What is the chance that both are red? More than a half, about a half, or less than a half? Write your guess down. You'll check it in a few minutes.

## The common wrong idea

"For two things in a row, add the two chances."

Try it on two coins. Heads on the first is one half, heads on the second is one half, and the two add to 1. That would make two heads certain. Flip two coins a few times and you'll see it isn't.

Two heads needs the first coin to land heads, which happens half the time. Then it needs the second to land heads as well, which is half of that half. A half **of** a half is a quarter. "Of" means multiply.

## The idea

A tree shows every way two steps can go: multiply along one way, and add the ways you want.

**Draw it as a tree.** Start at a point. Draw one branch for each thing the first draw can be, and write its chance on the branch. From the end of each branch, draw branches for the second draw.

For 3 red and 2 blue, with the first counter kept out:

```text
              2/4  red     red, red
        red  <
  3/5  /      2/4  blue    red, blue
start
  2/5  \      3/4  red     blue, red
        blue <
              1/4  blue    blue, blue
```

After a red comes out, 4 counters are left and only 2 are red. That's why the top branch says $\frac{2}{4}$ and not $\frac{3}{5}$.

**Multiply along a path.** A path is one route from the start to an end. The chance of red, then red is

$$\frac{3}{5} \times \frac{2}{4} = \frac{6}{20} = \frac{3}{10}$$

So two reds come up 3 times in 10. That's less than a half, even though most of the counters are red.

**Add the paths you want.** "One of each color" can happen two ways: red then blue, or blue then red.

$$\frac{6}{20} + \frac{6}{20} = \frac{12}{20} = \frac{3}{5}$$

**The four ends always add to 1.** Here they are $\frac{6}{20}$, $\frac{6}{20}$, $\frac{6}{20}$, and $\frac{2}{20}$. Something has to happen. If your four ends don't add to 1, check the branches and the multiplying.

**Put back, or kept out.** If the first counter goes back in the bag, the second draw is the same as the first: $\frac{3}{5}$ red every time. Then two reds is $\frac{3}{5} \times \frac{3}{5} = \frac{9}{25}$. Coins and dice always work this way, because a coin can't use up its heads.

**Work "at least one" backward.** "At least one red" covers three of the four ends. The only end left out is blue, blue. So work out that one and take it from 1:

$$1 - \frac{2}{20} = \frac{18}{20} = \frac{9}{10}$$

## Play with it

[![Chance bag simulation](../../../sims/chance-bag/preview.png)](../../../sims/chance-bag/index.html?mode=tree)

Open the sim: [Two draws from a bag](../../../sims/chance-bag/index.html?mode=tree)

Try this:
1. The bag starts with 3 red and 2 blue, and red then red is picked. Read the chance. Then press **Draw two, 100 times** three times. Is the share of goes that matched close to it?
2. Tap red then red to unpick it. Tap red then blue, and blue then red. What is the chance of one of each color?
3. Press **Put the first counter back**. Which fractions on the tree changed, and which stayed?
4. Press the same button again, so the first counter stays out. Set **Red counters** to 1. What does the tree say about two reds? Press **Draw two, 100 times** to check.
5. Set **Red counters** to 2 and **Blue counters** to 4. Pick every result with at least one red. Is the chance 1 take away the chance of blue then blue?
6. Find a bag where two of the same color is more likely than one of each. Which settings did it?

At home: put 3 dark socks and 2 light socks in a bag, or use cards. Pull two without looking and write down what you got. Do it 30 times. How often were both dark?

## Worked example

**A bag holds 2 red and 4 blue counters. You draw two and keep the first one out. What is the chance of two blues? Of at least one red?**

1. First draw blue: 4 of the 6 counters, so $\frac{4}{6}$.
2. Second draw blue: 3 blues are left among 5 counters, so $\frac{3}{5}$.
3. Multiply along the path: $\frac{4}{6} \times \frac{3}{5} = \frac{12}{30} = \frac{2}{5}$.
4. At least one red is everything else: $1 - \frac{2}{5} = \frac{3}{5}$.

## Your turn (faded example)

**A bag holds 4 red counters and 1 blue. You draw one, put it back, and draw again. What is the chance of two reds? Of one of each color?**

1. First draw red: ___. Second draw red: ___, because the counter went back.
2. Two reds: ___ × ___ = ___.
3. Red then blue: $\frac{4}{5} \times \frac{1}{5} =$ ___. Blue then red: ___.
4. One of each: ___ + ___ = ___.

<details><summary>Answer</summary>

1. $\frac{4}{5}$ and $\frac{4}{5}$.
2. $\frac{4}{5} \times \frac{4}{5} = \frac{16}{25}$.
3. $\frac{4}{25}$ and $\frac{4}{25}$.
4. $\frac{4}{25} + \frac{4}{25} = \frac{8}{25}$.

</details>

## Practice

1. A spinner has three equal parts: one green and two yellow. You spin it twice. What is the chance of yellow both times?

<details><summary>Answer</summary>

$\frac{2}{3} \times \frac{2}{3} = \frac{4}{9}$. The spinner doesn't change between spins, so the second spin has the same chances as the first.

</details>

2. A bag holds 5 red and 3 blue counters. You draw two and keep the first one out. What is the chance of two blues?

<details><summary>Answer</summary>

$\frac{3}{8} \times \frac{2}{7} = \frac{6}{56} = \frac{3}{28}$. After one blue is out, 2 blues are left among 7 counters.

</details>

3. From the same bag of 5 red and 3 blue, with the first kept out, what is the chance of one of each color?

<details><summary>Answer</summary>

Red then blue is $\frac{5}{8} \times \frac{3}{7} = \frac{15}{56}$. Blue then red is $\frac{3}{8} \times \frac{5}{7} = \frac{15}{56}$. Together, $\frac{30}{56} = \frac{15}{28}$.

</details>

4. A drawer holds 2 black socks and 2 white socks. You pull out two in the dark. What is the chance they match?

<details><summary>Answer</summary>

Two blacks: $\frac{2}{4} \times \frac{1}{3} = \frac{2}{12}$. Two whites: the same. Together $\frac{4}{12} = \frac{1}{3}$. A matching pair is less likely than a mixed one, because once you hold a sock only 1 of the 3 left matches it.

</details>

5. A player scores from 4 of every 5 free throws. She takes two. What is the chance she scores at least once? Take it that one throw doesn't change the next.

<details><summary>Answer</summary>

Missing both is $\frac{1}{5} \times \frac{1}{5} = \frac{1}{25}$. So at least one goes in with chance $1 - \frac{1}{25} = \frac{24}{25}$.

</details>

6. Tomas says: "With 4 red and 2 blue, two reds must be more likely when I keep the first one out, because I'm not wasting a draw putting it back." Is he right?

<details><summary>Answer</summary>

No. Kept out, it's $\frac{4}{6} \times \frac{3}{5} = \frac{2}{5}$, which is 40%. Put back, it's $\frac{4}{6} \times \frac{4}{6} = \frac{4}{9}$, which is about 44%. Taking a red out leaves fewer reds for the second draw.

</details>

## Check yourself

1. Along one path of a tree, do you add or multiply?
2. What must the ends of a tree add up to?
3. How do you find "at least one" quickly?

<details><summary>Answer</summary>

1. Multiply. Each step takes a share of the share before it.
2. They add to 1, because one of them has to happen.
3. Find the chance of none, and take it away from 1.

</details>

## Try it outside the lesson

**One thing to do today:** Draw a tree for two coin flips, write the chance on each branch, and check that the four ends add to 1.

**Worth keeping:** Multiply along a path, then add the paths you want.

## Where this goes next

- [Samples: what a handful says about the whole bag](./07-samples.md) turns the question around: the bag is closed, and you work out what's inside from what comes out.

## Sources and credits

The examples and problems are original to this lesson. See [Credits](../../../credits.md) for licenses.
