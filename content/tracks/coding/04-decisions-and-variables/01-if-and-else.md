---
id: coding.decisions-and-variables.if-and-else
title: "If and else"
summary: "Use a true-or-false question to choose which blocks run, and trace both paths."
level: 1
tags: [coding, scratch, conditionals]
track: coding
unit: decisions-and-variables
prerequisites: [coding.events-and-games.first-game, coding.events-and-games.when-something-happens]
sims: []
sources:
  - { title: "Scratch Wiki, If () Then, Else (block)", url: "https://en.scratch-wiki.info/wiki/If_()_Then,_Else_(block)", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 3–6"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - write a question that is true or false
> - predict which branch (group of blocks) of `if / else` runs
> - tell when a program checks its question

## From earlier lessons

- From [Your first game](../03-events-and-games/03-first-game.md), unit 3: give each sprite a short job, and test each one before adding the next.
- From [When something happens](../03-events-and-games/01-when-something-happens.md), unit 3: a script starts only when the event on its top block happens.

If the flag is never clicked, does a "when flag clicked" script run?

<details><summary>Answer</summary>

No.

</details>

## Start here

If it is raining, you take an umbrella. Otherwise, you wear a cap. It is raining. Which do you take? You already know this one: the umbrella, and not the cap.

## The common wrong idea

"An `if` block watches all the time and jumps in when its question turns true."

It feels right because "if it happens, do this" in everyday speech means any time it happens.

The block checks **once, at the moment the program reaches it**. To keep watching, put the `if` inside a `forever` loop.

## The idea

A **condition** is a question whose answer is true or false, such as `x position > 0`.

```text
if x position > 0:
    say "right side"
else:
    say "left side or middle"
```

`if` and `else` each hold a group of blocks, called a **branch**. One branch runs, never both and never neither. The program then carries on below the whole block.

Scratch compares with `<`, `>`, and `=`. You can join questions with `and` (both must be true) and `or` (at least one must be true). `not` turns true into false and false into true. At exactly x 0, `x position > 0` is false, so the `else` branch runs.

A program can also keep a number under a name such as `score`. `set score to 8` makes it 8, and `change score by 5` then makes it 13.

## Play with it

Put this on the cat, then drag it around the stage while it runs.

```text
when green flag clicked
    forever:
        if x position > 0:
            say "right"
        else:
            say "left"
```

Try this:
1. Predict the word at x 0 exactly. Set it with `set x to 0` and check.
2. Remove the `forever`, click the flag, then drag the cat across. Does the word change?
3. Make it say "high" or "low" using y.

On paper: draw a line down a sheet, move a coin, and have a partner call the branch.

## Worked example

```text
if age < 8:
    say "junior ride"
else:
    say "big ride"
```

Scratch has no `age` block yet, so act this one out. Try the values on both sides of the edge.

| age | age < 8 | Says |
|---|---|---|
| 7 | true | junior ride |
| 8 | false | big ride |
| 9 | false | big ride |

Eight is not less than eight. Testing the edge value shows who it belongs to.

## Your turn (faded example)

A door opens for people **taller than 120 cm**. Write the condition and fill in the answers for 119, 120, and 121.

<details><summary>Answer</summary>

The condition is `height > 120`. It is false for 119, false for 120, and true for 121. If 120 should get in, use `height > 119` for whole centimeters, or `not height < 120`.

</details>

## Say why

Why do you put an if inside a loop to keep watching something? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- An if checks once, at the moment the program reaches it.
- The loop brings the program back to it again and again.

</details>

## Practice

1. With `if y position > 0: say "up" else: say "down"`, what is said at y −30?
2. A script says "A" if `x position = 10`, else "B", and then says "C". List what is said at x 10 and at x 11.
3. Write a condition that is true only when x is between −50 and 50, not counting the ends.
4. A score of 10 or more should say "Win". Scratch has no "10 or more" block. Write it for whole-number scores.
5. Two `if` blocks in a row: `if x > 0: change x by -100`, then `if x < 0: change x by 100`. Start at x 30. Where do you finish? Fix it so only one move happens.

<details><summary>Answer</summary>

1. "down", because −30 > 0 is false.
2. At x 10: A then C. At x 11: B then C.
3. `x position > -50 and x position < 50`.
4. `score > 9`.
5. The first test is true, so x becomes −70. The second test now sees −70 < 0, so x becomes 30. You are back where you started. Use one block: `if x > 0: change x by -100 else: change x by 100`. It gives −70.

</details>

## Check yourself

1. What answers can a condition have?
2. How many branches of one `if / else` run?
3. How do you make a program keep checking?

<details><summary>Answer</summary>

1. True or false.
2. Exactly one.
3. Put the `if` inside a loop such as `forever`.

</details>

## Try it outside the lesson

Today, say one choice you make as "if this, then that, otherwise the other".

**Worth keeping:** an if checks once, when the program reaches it, and runs one branch.

## Where this goes next

- [Keeping score](./02-keeping-score.md)

## Sources and credits

The scripts and examples are original. Listed in the front matter and in [Credits](../../../credits.md).
