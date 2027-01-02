---
id: logic-and-circuits.logic-gates.the-rules-of-logic
title: "Same circuit, and De Morgan's rules"
summary: "Prove that two circuits are the same by testing every row, and use De Morgan's rules to move a NOT."
level: 2
tags: [logic, circuits, computer-science, design, proof]
track: logic-and-circuits
unit: logic-gates
prerequisites: [logic-and-circuits.logic-gates.a-circuit-from-any-table, logic-and-circuits.true-or-false.mixing-and-or-not, logic-and-circuits.true-or-false.and-or-not-in-words]
sims: [logic-map]
sources:
  - { title: "Wikipedia, De Morgan's laws", url: "https://en.wikipedia.org/wiki/De_Morgan%27s_laws", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Boolean algebra (laws)", url: "https://en.wikipedia.org/wiki/Boolean_algebra", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 15
---

> **After this lesson you can:**
> - prove that two circuits are the same, or show that they aren't
> - move a NOT through an AND or an OR with De Morgan's rules

## From earlier lessons

- From [A circuit from any table](./04-a-circuit-from-any-table.md), unit 2: one AND for each 1 row, then one OR, matches any table.
- From [Mixing AND, OR, and NOT](../01-true-or-false/02b-mixing-and-or-not.md), unit 1: inside the parentheses first, one column at a time.
- From [AND, OR, and NOT in words](../01-true-or-false/02-and-or-not-in-words.md), unit 1: NOT only flips true and false.

What is NOT (true AND false)?

<details><summary>Answer</summary>

True.

</details>

## Start here

A sign says, "Do not bring both food and drink in." You bring food and no drink. Are you following the sign?

<details><summary>Answer</summary>

Yes. You already know this one: the sign rules out only having both. The logic for that is NOT (food AND drink).

</details>

Two students write a rule for a shop's back door. A is 1 when the door is locked. B is 1 when the alarm is set. A warning light should be off only when both are done.

Maya writes: NOT (A AND B).

Leo writes: NOT A AND NOT B. "Same thing," says Leo. "I gave the NOT to each letter."

Is it the same thing? Decide, then try row 10: door locked, alarm not set.

## The common wrong idea

"A NOT outside the parentheses can be handed to each thing inside, the way 2 × (3 + 4) is 2 × 3 + 2 × 4."

It is a fair guess, because the habit comes from arithmetic and works there.

In row 10, Maya's circuit gives NOT (1 AND 0), which is NOT 0, which is 1. The warning light is on, as it should be. Leo's gives NOT 1 AND NOT 0, which is 0 AND 1, which is 0. The light is off with the alarm not set. One row is enough to show the two circuits are different.

## The idea

**A NOT can be moved through an AND or an OR, as long as the gate changes too.**

These are **De Morgan's rules**, named for Augustus De Morgan, who published them in 1847.

| This | is the same as |
|---|---|
| NOT (A AND B) | NOT A OR NOT B |
| NOT (A OR B) | NOT A AND NOT B |

In words: "not both" means "at least one is off". "Not either" means "both are off". Leo flipped the letters and forgot to change the AND to an OR.

**How to know two circuits are the same.** Their tables match in every row. To show they differ, find one row. To show they are the same, test all of them. A table has only so many rows, so testing them all is a complete proof.

Engineers remember the rules as **break the bar, change the gate**. The bar is the NOT drawn over a group. Break it into a bar on each letter, and swap AND for OR or OR for AND.

## Play with it

[![Logic map simulation](../../../sims/logic-map/preview.png)](../../../sims/logic-map/index.html?mode=rules)

Open the sim: [Same circuit, or not?](../../../sims/logic-map/index.html?mode=rules)

Try this:
1. Choose the pair **A tempting shortcut**. That is Maya against Leo. Tap each row. Which rows differ?
2. Choose **Break the bar over AND**. Predict, then press **Test every row**.
3. Choose **Break the bar over OR** and test it the same way.
4. Choose **Another tempting one**. Find a row that differs with as few taps as you can.

**On the whiteboard:** write NOT (A AND B) with a bar over the group, then break the bar and change the gate. Do the same for NOT (A OR B).

## Worked example

Rewrite "It is not true that the lamp is on or the fan is on."

1. Name them. L is "the lamp is on" and F is "the fan is on". The sentence is NOT (L OR F).
2. Break the bar: NOT L and NOT F.
3. Change the gate: the OR becomes AND. That gives NOT L AND NOT F.
4. Say it: the lamp is off and the fan is off.
5. Check row 10, lamp on and fan off. NOT (1 OR 0) is 0, and NOT 1 AND NOT 0 is 0. They agree.

## Your turn (faded example)

Move the NOT in NOT (C AND D).

1. Break the bar: ___ and ___.
2. Change the AND to ___.
3. The new rule is ___.
4. In row 11, both the old and new rules give ___.

<details><summary>Answer</summary>

NOT C and NOT D, joined by OR: NOT C OR NOT D. In row 11 both give 0.

</details>

## Say why

Why is NOT (A AND B) the same as (NOT A) OR (NOT B)? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Not both being on means at least one is off.
- So the NOT moves in and the AND becomes OR.

</details>

## Practice

1. Use De Morgan's rule on NOT (A OR B OR C).

<details><summary>Answer</summary>

NOT A AND NOT B AND NOT C. The rule works for any number of inputs: break the bar over each one and change the gate. "Not any of them" means "all of them off".

</details>

2. Rewrite without the word "both": "It is not true that the oven is on and the timer is running."

<details><summary>Answer</summary>

"The oven is off, or the timer is not running." At least one of the two is off.

</details>

3. A rule has four inputs. How many rows must you test to prove it? How many to show it is false?

<details><summary>Answer</summary>

Sixteen to prove it, because four inputs make 16 rows and every one has to match. One row that differs shows it is false.

</details>

## Check yourself

1. What does NOT (A AND B) turn into when you break the bar?
2. How do you prove two circuits are the same?

<details><summary>Answer</summary>

1. NOT A OR NOT B. The AND changes to an OR.
2. Show that their tables match in every row.

</details>

## Try it outside the lesson

**One thing to do today:** take the sentence "I do not want both rain and wind" and say it again without the word "both." Check your answer on the row with rain and no wind.

**Worth keeping:** break the bar, change the gate.

## Where this goes next

- [Rules that shrink a circuit](./05b-rules-that-shrink-circuits.md), which uses rules like these to save gates

## Sources and credits

The examples and problems are original to this lesson. See [Credits](../../../credits.md) for licenses.
