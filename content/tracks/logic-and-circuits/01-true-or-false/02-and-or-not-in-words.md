---
id: logic-and-circuits.true-or-false.and-or-not-in-words
title: "AND, OR, and NOT in words"
summary: "Join two statements with AND or OR, flip one with NOT, and work out when the result is true."
level: 0
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: true-or-false
prerequisites: [logic-and-circuits.true-or-false.statements]
sims: []
sources:
  - { title: "OpenStax Contemporary Mathematics, Chapter 3 (Logic)", url: "https://openstax.org/books/contemporary-mathematics/pages/3-introduction", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "Wikipedia, Logical connective", url: "https://en.wikipedia.org/wiki/Logical_connective", license: "CC-BY-SA-4.0", use: reference }
  - { title: "CircuitVerse (browser circuit simulator)", url: "https://circuitverse.org", license: "MIT", use: reference }
audience: ["grades 4–8"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - join two statements with AND and OR, and say when the result is true
> - use NOT to flip a statement without guessing at its "opposite"
> - fill in a table with one row for every case
> - work out a rule that mixes AND, OR, and NOT

## Start here

A sign on the playground says: "You may use the swings if you are under 10 AND you have a helmet."

Four kids come by.

- Maya is 8 and has a helmet.
- Leo is 8 and has no helmet.
- Priya is 12 and has a helmet.
- Sam is 12 and has no helmet.

Who may use the swings? Decide before you read on. Then change the sign so it says OR instead of AND. Who may use the swings now?

## The common wrong idea

"NOT means the opposite."

It feels right because "not hot" sounds like "cold," and "not tall" sounds like "short."

But NOT only flips true and false. It doesn't pick an opposite word. If a cup is half full, "The cup is full" is false. So "The cup is not full" is true. That doesn't mean the cup is empty. "The cup is empty" is false, too.

The same goes for "It is not hot." It might be warm, or mild, or cold. All of those make "It is not hot" true.

## The idea

Take two statements. Call them A and B. AND and OR join two statements. NOT works on one statement at a time.

**A AND B** is true only when both are true. Only Maya is under 10 and has a helmet.

**A OR B** is true when at least one is true. Leo is under 10, and Priya has a helmet. Maya still gets a turn because OR includes both. Sam meets neither condition.

**NOT A** is true when A is false, and false when A is true.

A **truth table** shows every case. With two statements, there are four cases, because each can be true or false: $2 \times 2 = 4$. List them in the same order every time.

| A | B | A AND B | A OR B |
|---|---|---|---|
| true | true | true | true |
| true | false | false | true |
| false | true | false | true |
| false | false | false | false |

| A | NOT A |
|---|---|
| true | false |
| false | true |

We'll use 1 for true and 0 for false. Then AND is "both are 1," OR is "at least one is 1," and NOT swaps 0 and 1. The next unit builds these as gates.

**Parentheses matter.** "NOT (A AND B)" and "(NOT A) AND B" are different statements. The first says "A and B aren't both true." The second says "A is false and B is true." Work out what's inside the parentheses first, as you do in arithmetic.

| A | B | A AND B | NOT (A AND B) | (NOT A) AND B |
|---|---|---|---|---|
| true | true | true | false | false |
| true | false | false | true | false |
| false | true | false | true | true |
| false | false | false | true | false |

The last two columns differ in rows 2 and 4.

## Play with it

Open the simulator in [CircuitVerse](https://circuitverse.org) to test all four rows.

1. Place two **Input** items, an **AND** gate (from **Gates**), and an **Output**. Wire each Input to the gate, then the gate to the Output.
2. Call the inputs A and B. Try them in table order (A first, B second): 11, 10, 01, 00. Write down the Output each time. Does it match the AND column above, with 1 for true and 0 for false?
3. Delete the AND gate and put an **OR** gate in its place. Wire it the same way. Test all four rows again. Which row would you have gotten wrong if you thought OR means "one or the other, but not both"?
4. Now build "A AND (NOT B)." Use an AND gate, and put a **NOT** gate on the B wire before it reaches the AND. Test all four rows. Which row is the only one that gives 1?

Check each column you wrote down against the meaning of AND, OR and NOT.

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

You can play only in row 2: homework done, no rain. That's the only row where both parts are true.

## Your turn (faded example)

A rule says: "Stay inside if it is raining OR it is NOT warm. Otherwise, go outside." R is "It is raining." W is "It is warm." The rule is R OR (NOT W).

1. List (R, W) in the same order as before: (true, true), (true, false), (false, true), (false, false). Fill in NOT W for each row: ___, ___, ___, ___.
2. Fill in R OR (NOT W) for each row.
3. When do you go outside?

<details><summary>Answer</summary>

NOT W is false, true, false, true. Then R OR (NOT W) is true, true, false, true. You stay inside in rows 1, 2, and 4. You go outside only in row 3, when it isn't raining and it is warm. Look at row 1: NOT W is false, but R is true, so the rule is true. One true part is enough.

</details>

## Practice

1. Say whether each is true or false. (a) 7 is odd AND 7 is greater than 5. (b) 12 is even OR 12 is greater than 20. (c) NOT (3 + 4 = 7). (d) 5 is even AND 5 is less than 10.

<details><summary>Answer</summary>

(a) True. Both parts are true. (b) True. 12 is even, and one true part is enough. (c) False. 3 + 4 is 7, so the inside is true, and NOT flips it. (d) False. 5 is not even, and AND needs both.

</details>

2. Dana's menu says "Soup OR salad." She orders both. Did she follow the menu, if "or" is the logic OR?

<details><summary>Answer</summary>

Yes. Both "Dana ordered soup" and "Dana ordered salad" are true. OR allows both.

</details>

3. "The cup is full" is false because the cup is half full. Is "The cup is empty" the same as "The cup is not full"? Explain.

<details><summary>Answer</summary>

No. "The cup is not full" is true for a half-full cup. "The cup is empty" is false for it. NOT only flips true and false. It doesn't name an opposite.

</details>

4. Stretch. Make a table for NOT (A OR B) and a table for (NOT A) AND (NOT B). Are they the same in every row?

<details><summary>Answer</summary>

Yes. In order (true-true, true-false, false-true, false-false), both columns read false, false, false, true. A OR B is false only when both A and B are false. That's also the only row where NOT A and NOT B are both true.

</details>

## Check yourself

1. When is "A AND B" true?
2. When is "A OR B" true? What about when both are true?
3. If "The light is on" is false, what is the truth value of "The light is not on"? Does it have to be "the light is broken"?

<details><summary>Answer</summary>

1. Only when both A and B are true. Leo is under 10, but he has no helmet, so he fails the AND rule.
2. When at least one is true. If both are true, OR is still true. Maya meets both conditions, so she can use the swings.
3. True. NOT flips false to true. That doesn't tell you why the light is off. Someone might have flipped the switch.

</details>

## Try it outside the lesson

**One thing to do today:** find a sign, a rule, or a menu line with "and" or "or" in it. Say which cases it lets through, and whether its "or" allows both.

**Worth keeping:** AND needs both, OR needs at least one, and NOT only flips true and false.

## Where this goes next

Next, [Logic puzzles](./03-logic-puzzles.md) uses AND, OR, and NOT to solve puzzles where someone is lying.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
