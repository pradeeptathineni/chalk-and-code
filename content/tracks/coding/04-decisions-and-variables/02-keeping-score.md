---
id: coding.decisions-and-variables.keeping-score
title: "Keeping score"
summary: "Make a variable, set its starting value, change it when something happens, and test it."
level: 1
tags: [coding, scratch, variables]
track: coding
unit: decisions-and-variables
prerequisites: [coding.decisions-and-variables.if-and-else, coding.events-and-games.first-game, coding.events-and-games.sprites-that-talk]
sims: [catch-game]
sources:
  - { title: "Scratch Wiki, Variable", url: "https://en.scratch-wiki.info/wiki/Variable", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 3–6"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - explain a variable as a name for a value that can change
> - use `set` and `change` correctly
> - use a score in a condition

## From earlier lessons

- From [If and else](./01-if-and-else.md), unit 4: an if checks once, when the program reaches it, and runs one branch.
- From [Your first game](../03-events-and-games/03-first-game.md), unit 3: give each sprite a short job, and test each one before adding the next.
- From [Sprites that talk](../03-events-and-games/02-sprites-that-talk.md), unit 3: a broadcast is a message that runs every script waiting for its name.

In an if with an else, how many of the two branches run?

<details><summary>Answer</summary>

Exactly one.

</details>

## Start here

You have 2 points in a game and you score 1 more. How many do you have? You already know this one: 3. You remembered the old number and added to it.

A program needs a place to keep that number.

## The common wrong idea

"`change score by 1` and `set score to 1` do the same job."

It feels right because both blocks name `score` and a number.

`set` throws the old value away and puts in a new one. `change` adds to the old value. After five catches, `change` shows 5. `set` shows 1.

## The idea

A **variable** is a named box holding one value at a time. In Scratch, open Variables, choose **Make a Variable**, and call it `score`.

```text
when green flag clicked
    set [score] to 0

when I receive [caught]
    change [score] by 1
```

Set it at the start, or last game's score is still there. To take a point away, `change [score] by -1`.

## Play with it

[![Catch game simulation](../../../sims/catch-game/preview.png)](../../../sims/catch-game/index.html?step=3)

Open the sim: [Catch game](../../../sims/catch-game/index.html?step=3)

See what each score block does before you add it.

1. Catch three apples with **change score by 1**, then press the green flag.
2. Catch three with **set score to 1**. Explain the number you see.
3. Take out **set score to 0**, catch some, and press the green flag again.

Add the two scripts above to the Cat in your catch game.

Try this:
1. Delete `set score to 0`. Play twice. What does the second game start with?
2. Swap `change` for `set` and catch three apples. Explain the number you see.
3. Make a miss cost a point: where the apple reaches the bottom, add `change [score] by -1`.

On paper: draw a box labeled `score`. Keep one number in it. For each instruction, cross out the old number and write the new one.

## Worked example

```text
set score to 0
change score by 5
change score by 5
change score by -2
if score > 7:
    say "Great"
else:
    say "Keep going"
```

| After | score |
|---|---|
| set score to 0 | 0 |
| change by 5 | 5 |
| change by 5 | 10 |
| change by −2 | 8 |

8 > 7 is true, so it says "Great".

## Your turn (faded example)

```text
set score to 10
change score by -3
set score to 4
change score by 6
```

Write the value after each line.

<details><summary>Answer</summary>

10, 7, 4, 10. The third line ignores the 7 completely.

</details>

## Say why

Why set the score once at the start and use change after that? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Set throws the old value away.
- Change adds to the value that is remembered.

</details>

## Practice

1. `set coins to 2`, then `change coins by 3`. What is `coins`?
2. A loop repeats `change score by 4` six times, starting from 0. What is the score?
3. You have `lives` set to 3. Each rock does `change lives by -1`. Write the test that ends the game.
4. Each apple is worth 2 and each rock takes away 3. You catch 7 apples and 2 rocks, starting at 0. What is the score?
5. Make a "best score" that survives a new game. Which variable do you set on the flag, which do you not, and what do you do at the end of a game?

<details><summary>Answer</summary>

1. 5. `set` puts 2 in `coins`, then `change` adds 3 to it: $2 + 3 = 5$. If both blocks were `set`, `coins` would be 3.
2. 6 × 4 = 24.
3. `if lives < 1:` then `stop all`. Put it inside the `forever` loop, or right after the change.
4. 7 × 2 = 14 and 2 × 3 = 6, so 14 − 6 = 8.
5. Set `score` to 0 on the flag, but never set `best` there. At the end: `if score > best: set best to score`.

</details>

## Check yourself

1. What does a variable hold?
2. Which block adds to the old value?
3. Why set the score when the flag is clicked?

<details><summary>Answer</summary>

1. One value, which can be replaced.
2. `change`.
3. So every game starts from the same number.

</details>

## Try it outside the lesson

Today, keep score of something on paper, crossing out the old number each time it changes.

**Worth keeping:** set replaces the value, and change adds to it.

## Where this goes next

- [A timer](./03-a-timer.md)

## Sources and credits

The scripts and examples are original. Listed in the front matter and in [Credits](../../../credits.md).
