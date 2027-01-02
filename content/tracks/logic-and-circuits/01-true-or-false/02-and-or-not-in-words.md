---
id: logic-and-circuits.true-or-false.and-or-not-in-words
title: "AND, OR, and NOT in words"
summary: "Join two statements with AND or OR, flip one with NOT, and fill in a table that shows every case."
level: 0
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: true-or-false
prerequisites: [logic-and-circuits.true-or-false.statements]
sims: [logic-gates]
sources:
  - { title: "OpenStax Contemporary Mathematics, Chapter 3 (Logic)", url: "https://openstax.org/books/contemporary-mathematics/pages/3-introduction", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "Wikipedia, Logical connective", url: "https://en.wikipedia.org/wiki/Logical_connective", license: "CC-BY-SA-4.0", use: reference }
  - { title: "CircuitVerse (browser circuit simulator)", url: "https://circuitverse.org", license: "MIT", use: reference }
audience: ["grades 4–8"]
defaultView: learn
estimatedMinutes: 20
---

> **After this lesson you can:**
> - join two statements with AND and OR, and say when the result is true
> - use NOT to flip a statement without guessing at its "opposite"
> - fill in a table with one row for every case

## From earlier lessons

- From [True or false: statements](./01-statements.md), unit 1: a statement is true or false, even when you don't know which.

Is "Close the door" a statement?

<details><summary>Answer</summary>

No. It can't be true or false.

</details>

## Start here

A sign on the playground says: "You may use the swings if you are under 10 AND you have a helmet." Leo is 8 and has no helmet. May Leo use the swings?

<details><summary>Answer</summary>

No. You already know this one: "and" asks for both things. This lesson says exactly what "and", "or" and "not" ask for.

</details>

Three more kids come by.

- Maya is 8 and has a helmet.
- Priya is 12 and has a helmet.
- Sam is 12 and has no helmet.

Who may use the swings? Then change the sign so it says OR instead of AND. Who may use them now?

## The common wrong idea

"NOT means the opposite."

It feels right because "not hot" sounds like "cold," and "not tall" sounds like "short."

But NOT only flips true and false. It doesn't pick an opposite word. If a cup is half full, "The cup is full" is false. So "The cup is not full" is true. That doesn't mean the cup is empty. "The cup is empty" is false, too.

The same goes for "It is not hot." It might be warm, or mild, or cold. All of those make "It is not hot" true.

## The idea

A **gate** is a part that does AND, OR, or NOT.

**AND, OR and NOT are exact rules for whether the result is true or false.**

Take two statements. Call them A and B. AND and OR join two statements. NOT works on one statement at a time.

**A AND B** is true only when both are true. Of the four kids, only Maya is under 10 and has a helmet.

**A OR B** is true when at least one is true. Leo is under 10, and Priya has a helmet. Maya still gets a turn because OR includes both. Sam meets neither condition.

**NOT A** is true when A is false, and false when A is true.

A **truth table** is a list of every case and its result. With two statements there are four cases, because each can be true or false: $2 \times 2 = 4$. Each new statement doubles the cases, so three statements make 8. List them in the same order every time.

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

## Play with it

[![Logic gates simulation](../../../sims/logic-gates/preview.png)](../../../sims/logic-gates/index.html)

Open the sim: [Logic gates](../../../sims/logic-gates/index.html)

Here AND is two switches in a row, OR is two side by side, and NOT is a switch that makes a path around the bulb.

1. Pick **AND**. Before you flip anything, say which of the four rows light the bulb. Then flip the switches and check.
2. Pick **OR** and set both switches to 1. Is that "one or the other, but not both"? What does the bulb do?
3. Pick **NOT**. One switch, two rows. What is the bulb doing when the switch is closed?

To build the same three from gate symbols, use CircuitVerse.

[![Logic gates simulation](../../../sims/logic-gates/preview.png)](../../../sims/logic-gates/index.html)

Open the sim: [Logic gates](../../../sims/logic-gates/index.html)

Here AND is two switches in a row, OR is two side by side, and NOT is a switch that makes a path around the bulb.

1. Pick **AND**. Before you flip anything, say which of the four rows light the bulb. Then flip the switches and check.
2. Pick **OR** and set both switches to 1. Is that "one or the other, but not both"? What does the bulb do?
3. Pick **NOT**. One switch, two rows. What is the bulb doing when the switch is closed?

To build the same three from gate symbols, use CircuitVerse.

Open the simulator in [CircuitVerse](https://circuitverse.org) to test all four rows.

1. Place two **Input** items, an **AND** gate (from **Gates**), and an **Output**. Wire each Input to the gate, then the gate to the Output.
2. Call the inputs A and B. Try them in table order (A first, B second): 11, 10, 01, 00. Write down the Output each time. Does it match the AND column above, with 1 for true and 0 for false?
3. Delete the AND gate and put an **OR** gate in its place. Wire it the same way. Test all four rows again. Which row would you have gotten wrong if you thought OR means "one or the other, but not both"?
4. Delete the OR gate and one input. Put a **NOT** gate between the other input and the Output. Test both rows.

Check each column you wrote down against the meaning of AND, OR and NOT.

## Worked example

A door camera saves a clip when someone rings OR someone moves by the door. Make the truth table.

1. Name the statements. R is "Someone rings." M is "Someone moves." The rule is R OR M.
2. List the four cases for R and M in the usual order: true-true, true-false, false-true, false-false.
3. Ask of each case, "Is at least one true?"

| R | M | R OR M |
|---|---|---|
| true | true | true |
| true | false | true |
| false | true | true |
| false | false | false |

The camera saves a clip in three cases. It stays idle only when nobody rings and nobody moves.

## Your turn (faded example)

A car starts only if the key is in AND the brake is pressed. K is "The key is in." P is "The brake is pressed."

1. List (K, P) in the same order as before: (true, true), (true, false), (false, true), (false, false).
2. Fill in K AND P for each row: ___, ___, ___, ___.
3. In how many cases does the car start?

<details><summary>Answer</summary>

K AND P is true, false, false, false. The car starts in one case only: the key is in and the brake is pressed.

</details>

## Say why

Why can you work out an AND without knowing what its two parts are about? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The result depends only on whether each part is true or false.
- AND needs both.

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

## Check yourself

1. When is "A AND B" true?
2. When is "A OR B" true? What about when both are true?
3. If "The light is on" is false, what is the truth value of "The light is not on"? Does it have to be "the light is broken"?

<details><summary>Answer</summary>

1. Only when both A and B are true. Leo is under 10, but has no helmet, so Leo fails the AND rule.
2. When at least one is true. If both are true, OR is still true. Maya meets both conditions, so Maya can use the swings.
3. True. NOT flips false to true. That doesn't tell you why the light is off. Someone might have flipped the switch.

</details>

## Try it outside the lesson

**One thing to do today:** find a sign, a rule, or a menu line with "and" or "or" in it. Say which cases it lets through, and whether its "or" allows both.

**Worth keeping:** AND needs both, OR needs at least one, and NOT only flips true and false.

## Where this goes next

Next, [Mixing AND, OR, and NOT](./02b-mixing-and-or-not.md) puts two or three of these words in one rule.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
