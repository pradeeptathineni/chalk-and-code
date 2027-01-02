---
id: coding.decisions-and-variables.random-numbers
title: "Random numbers"
summary: "Use pick random to vary a game, choose the range, and keep one roll in a variable."
level: 2
tags: [coding, scratch, random, probability]
track: coding
unit: decisions-and-variables
prerequisites: [coding.decisions-and-variables.a-timer, coding.decisions-and-variables.keeping-score, math.data-and-chance.chance]
sims: []
sources:
  - { title: "Scratch Wiki, Pick Random () to () (block)", url: "https://en.scratch-wiki.info/wiki/Pick_Random_()_to_()_(block)", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 3–6"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - choose a range for `pick random`
> - store a random result so you can use it twice
> - say why random results do not take turns

## From earlier lessons

- From [A timer](./03-a-timer.md), unit 4: a repeat until loop checks its question before each pass.
- From [Keeping score](./02-keeping-score.md), unit 4: a variable remembers a value until it is set or changed.
- From [Chance with coins and dice](../../math/09-data-and-chance/03-chance.md), unit 11 of Math: a coin or a die has no memory of the throws before.

You flip heads three times. What is the chance of heads next?

<details><summary>Answer</summary>

Still one half.

</details>

## Start here

You roll an ordinary die. Can you say for sure which number will come up? You already know this one: no, and that is why games use dice.

Roll one six times and write down what you get. No die? Put six numbered slips in a cup and put each slip back after you draw it.

## The common wrong idea

"I haven't had a 6 for ages, so a 6 is due."

It feels right because over many rolls every number turns up about equally often.

The die has no memory. Each roll of a fair die gives 6 with the same chance, 1 in 6, whatever came before. `pick random` works the same way.

## The idea

`pick random 1 to 6` gives one whole number from 1 to 6, ends included.

```text
set x to (pick random -200 to 200)
set y to 170
```

Now the apple starts in a new place each time, high enough to fall.

Every use of the block picks again. If you need the same number twice, store it:

```text
set [roll] to (pick random 1 to 6)
say roll for 2 seconds
if roll = 6:
    say "Lucky!" for 2 seconds
```

## Play with it

In your catch game, replace the apple's `go to random position` with `set x to (pick random -200 to 200)`.

Try this:
1. Narrow the range to −20 to 20. Is the game easier? Why?
2. Make the fall speed random too: keep it in a variable and pick it each time the apple returns to the top.
3. Say `pick random 1 to 2` ten times and tally. Did you get 5 and 5?

## Worked example

Roll two dice and add them. Which total is most common?

1. Each die has 6 results, so there are 6 × 6 = 36 equally likely pairs.
2. A total of 7 comes from 1+6, 2+5, 3+4, 4+3, 5+2, 6+1: six pairs.
3. A total of 2 comes from 1+1 only.

Count every total from 2 to 12 the same way. The numbers of pairs are 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1. So 7 is the most common, with chance 6 in 36, which is 1 in 6. A total of 2 has chance 1 in 36. In Scratch: `set total to (pick random 1 to 6) + (pick random 1 to 6)`.

## Your turn (faded example)

List the pairs that total 5. What is the chance of 5?

<details><summary>Answer</summary>

1+4, 2+3, 3+2, 4+1. That is 4 of the 36 pairs, or 1 in 9.

</details>

## Say why

Why do you store a random number before using it twice? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each pick is made fresh.
- Asking again can give a different number.

</details>

## Practice

1. Which numbers can `pick random 3 to 7` give?
2. What is the chance that `pick random 1 to 10` gives a number greater than 7?
3. A script reads `if (pick random 1 to 6) = 1: say "one" else: say (pick random 1 to 6)`. Can it say 1 after the `else`? Why?
4. A golden apple should appear about 1 time in 5. Write the test.
5. Design a fair "pick a team" for two teams and check it: run it 20 times and tally. Would 12 and 8 prove it is unfair?

<details><summary>Answer</summary>

1. 3, 4, 5, 6, 7. Five numbers.
2. 8, 9, and 10 are three of ten, so 3 in 10.
3. Yes. The second block makes a new roll, which can be 1.
4. `set luck to (pick random 1 to 5)`, then `if luck = 1:` switch to the golden costume, `else:` the normal one.
5. `if (pick random 1 to 2) = 1: say "Red" else: say "Blue"`. A 12 and 8 split is ordinary for a fair pick. Twenty tries are too few to judge a gap that small.

</details>

## Check yourself

1. Are the two ends of the range included?
2. Why store a roll in a variable?
3. Does a fair die remember earlier rolls?

<details><summary>Answer</summary>

1. Yes.
2. So later blocks see the same number.
3. No. Each roll is independent.

</details>

## Try it outside the lesson

Today, roll a die or draw slips ten times, and see how uneven a fair result can look.

**Worth keeping:** each random pick is new, and earlier picks do not change it.

## Where this goes next

- [Your first Python program](../05-from-blocks-to-python/01-print.md): the same ideas, typed.

## Sources and credits

The games and dice examples are original. Listed in the front matter and in [Credits](../../../credits.md).
