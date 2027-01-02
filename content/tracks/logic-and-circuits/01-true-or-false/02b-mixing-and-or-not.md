---
id: logic-and-circuits.true-or-false.mixing-and-or-not
title: "Mixing AND, OR, and NOT"
summary: "Work out a rule that mixes AND, OR and NOT, using parentheses and one column of a table at a time."
level: 0
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: true-or-false
prerequisites: [logic-and-circuits.true-or-false.and-or-not-in-words]
sims: [gate-bench]
sources:
  - { title: "OpenStax Contemporary Mathematics, Chapter 3 (Logic)", url: "https://openstax.org/books/contemporary-mathematics/pages/3-introduction", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "Wikipedia, Logical connective", url: "https://en.wikipedia.org/wiki/Logical_connective", license: "CC-BY-SA-4.0", use: reference }
  - { title: "CircuitVerse (browser circuit simulator)", url: "https://circuitverse.org", license: "MIT", use: reference }
audience: ["grades 4–8"]
defaultView: learn
estimatedMinutes: 15
---

> **After this lesson you can:**
> - work out a rule that mixes AND, OR and NOT
> - use parentheses to show which part comes first
> - fill in a table one column at a time
> - show whether two rules give the same results

## From earlier lessons

- From [AND, OR, and NOT in words](./02-and-or-not-in-words.md), unit 1: AND needs both, OR needs at least one, and NOT only flips true and false.

What is true AND false?

<details><summary>Answer</summary>

False.

</details>

## Start here

What is $(2 + 3) \times 4$? Work it out before you read on.

<details><summary>Answer</summary>

20. You already know this one: the part in parentheses comes first. Rules in words work the same way.

</details>

A game says, "You win if you have the red card and not the blue card." Leo holds both cards. Does Leo win?

## The common wrong idea

"NOT (A AND B) and (NOT A) AND B are the same rule written two ways."

They use the same words in the same order, so they look alike.

Try A true and B true. A AND B is true, so NOT (A AND B) is false. Now try the other: NOT A is false, so (NOT A) AND B is false too. One row matched. Try A false and B false. NOT (A AND B) is true, and (NOT A) AND B is false. They are different rules.

## The idea

**In a mixed rule, work out the inside of the parentheses first, then use that answer in the next step.**

"NOT (A AND B)" says "A and B aren't both true." "(NOT A) AND B" says "A is false and B is true." The parentheses show how far NOT reaches.

To work out a mixed rule, give each step its own column in the [truth table](./02-and-or-not-in-words.md).

| A | B | A AND B | NOT (A AND B) | NOT A | (NOT A) AND B |
|---|---|---|---|---|---|
| true | true | true | false | false | false |
| true | false | false | true | false | false |
| false | true | false | true | true | true |
| false | false | false | true | true | false |

Compare the fourth and sixth columns. They differ in rows 2 and 4. Two rules are the same only if their columns match in every row.

## Play with it

[![Gate bench simulation](../../../sims/gate-bench/preview.png)](../../../sims/gate-bench/index.html?mode=mixed)

Open the sim: [Gate bench](../../../sims/gate-bench/index.html?mode=mixed)

Build both circuits on the bench.

1. Make **Only A, not B**, and press **Check my circuit**. Which one row lights Q?
2. Make **Not both**. The same two gates are on offer. Where does the NOT go now?
3. In which rows do the two circuits differ?

You can also build them in CircuitVerse.

[![Gate bench simulation](../../../sims/gate-bench/preview.png)](../../../sims/gate-bench/index.html?mode=mixed)

Open the sim: [Gate bench](../../../sims/gate-bench/index.html?mode=mixed)

Build both circuits on the bench.

1. Make **Only A, not B**, and press **Check my circuit**. Which one row lights Q?
2. Make **Not both**. The same two gates are on offer. Where does the NOT go now?
3. In which rows do the two circuits differ?

You can also build them in CircuitVerse.

Open the simulator in [CircuitVerse](https://circuitverse.org).

1. Build "A AND (NOT B)." Place two inputs, an **AND** gate, a **NOT** gate and an output. Put the NOT gate on the B wire before it reaches the AND.
2. Test all four rows. Which row is the only one that gives 1?
3. Move the NOT gate so it sits after the AND gate, just before the output. Now the circuit is NOT (A AND B). Test all four rows again.
4. Compare your two columns. In which rows do they differ?

## Worked example

A park rule says: "You can play on the field if you have finished your homework AND it is NOT raining. Otherwise, stay off the field." Make the truth table.

1. Name the statements. H is "I finished my homework." R is "It is raining." The rule is H AND (NOT R).
2. List the four cases for H and R: true-true, true-false, false-true, false-false.
3. Work out NOT R for each case. R true gives NOT R false. R false gives NOT R true.
4. Apply AND to H and NOT R. It's true only when both are true.

| H | R | NOT R | H AND (NOT R) |
|---|---|---|---|
| true | true | false | false |
| true | false | true | true |
| false | true | false | false |
| false | false | true | false |

You can play only in row 2: homework done, no rain.

## Your turn (faded example)

A rule says: "Stay inside if it is raining OR it is NOT warm. Otherwise, go outside." R is "It is raining." W is "It is warm." The rule is R OR (NOT W).

1. List (R, W) in the same order as before: (true, true), (true, false), (false, true), (false, false). Fill in NOT W for each row: ___, ___, ___, ___.
2. Fill in R OR (NOT W) for each row.
3. When do you go outside?

<details><summary>Answer</summary>

NOT W is false, true, false, true. Then R OR (NOT W) is true, true, false, true. You stay inside in rows 1, 2, and 4. You go outside only in row 3, when it isn't raining and it is warm. Look at row 1: NOT W is false, but R is true, so the rule is true. One true part is enough.

</details>

## Say why

Why does moving a NOT across a parenthesis change the table? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Parentheses fix what each operation takes in.
- NOT then flips a different thing.

</details>

## Practice

1. A is true and B is false. Work out NOT (A OR B) and (NOT A) OR B.

<details><summary>Answer</summary>

A OR B is true, so NOT (A OR B) is false. NOT A is false and B is false, so (NOT A) OR B is false.

</details>

2. With three statements A, B and C, how many rows does the table for (A OR B) AND C have?

<details><summary>Answer</summary>

Eight. Each of the three can be true or false: $2 \times 2 \times 2 = 8$.

</details>

3. Stretch. Make a table for NOT (A OR B) and a table for (NOT A) AND (NOT B). Are they the same in every row?

<details><summary>Answer</summary>

Yes. In order (true-true, true-false, false-true, false-false), both columns read false, false, false, true. A OR B is false only when both A and B are false. That's also the only row where NOT A and NOT B are both true.

</details>

## Check yourself

1. In NOT (A AND B), what do you work out first?
2. How can you show that two rules are the same?

<details><summary>Answer</summary>

1. A AND B, the part inside the parentheses. Then flip it.
2. Make a table for both. Their result columns must match in every row.

</details>

## Try it outside the lesson

**One thing to do today:** write one rule from your day with "and" or "or" and a "not" in it. Add parentheses so it can only be read one way.

**Worth keeping:** inside the parentheses first, one column at a time.

## Where this goes next

Next, [Logic puzzles](./03-logic-puzzles.md) uses AND, OR, and NOT to solve puzzles where someone is lying.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
