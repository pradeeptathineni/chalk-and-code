---
id: logic-and-circuits.logic-gates.the-rules-of-logic
title: "The rules of logic"
summary: "Prove that two circuits are the same by testing every row, use De Morgan's rules to move a NOT, and trade one circuit for a smaller one."
level: 2
tags: [logic, circuits, computer-science, design, proof]
track: logic-and-circuits
unit: logic-gates
prerequisites: [logic-and-circuits.logic-gates.a-circuit-from-any-table]
sims: [logic-map]
sources:
  - { title: "Wikipedia, De Morgan's laws", url: "https://en.wikipedia.org/wiki/De_Morgan%27s_laws", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Boolean algebra (laws)", url: "https://en.wikipedia.org/wiki/Boolean_algebra", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - prove that two circuits are the same, or show that they aren't
> - move a NOT through an AND or an OR with De Morgan's rules
> - use four more rules to make a circuit smaller
> - rebuild an OR of ANDs from NAND gates alone

## Start here

A sign says, "Do not bring both food and drink in." You bring food and no drink. Are you following the sign?

<details><summary>Answer</summary>

Yes. You already know this one: the sign rules out only having both. The logic for that is NOT (food AND drink).

</details>

Two students write a rule for a shop's back door. A is 1 when the door is locked. B is 1 when the alarm is set. A warning light should be off only when both are done.

Maya writes: NOT (A AND B).

Leo writes: NOT A AND NOT B. "Same thing," he says. "I gave the NOT to each letter."

Is it the same thing? Decide, then try row 10: door locked, alarm not set.

## The common wrong idea

"A NOT outside the brackets can be handed to each thing inside, the way 2 × (3 + 4) is 2 × 3 + 2 × 4."

It is a fair guess, because the habit comes from arithmetic and works there.

In row 10, Maya's circuit gives NOT (1 AND 0), which is NOT 0, which is 1. The warning light is on, as it should be. Leo's gives NOT 1 AND NOT 0, which is 0 AND 1, which is 0. The light is off with the alarm not set. One row is enough to show the two circuits are different.

## The idea

**Same table, same circuit.** Two circuits do the same job when their tables match in every row. To show they differ, find one row. To show they are the same, test all of them. A table has only so many rows, so testing them all is a complete proof.

**De Morgan's rules.** A NOT can pass through a gate, but the gate changes as it goes:

| This | is the same as |
|---|---|
| NOT (A AND B) | NOT A OR NOT B |
| NOT (A OR B) | NOT A AND NOT B |

In words: "not both" means "at least one is off". "Not either" means "both are off". Leo flipped the letters and forgot to change the AND to an OR.

Engineers remember it as **break the bar, change the gate**. The bar is the NOT drawn over a group. Break it into a bar on each letter, and swap AND for OR or OR for AND. The rules are named for Augustus De Morgan, who published them in 1847.

**Four more rules.** Each can be proved with a table of two, four, or eight rows.

| Name used here | This | is the same as |
|---|---|---|
| Two NOTs | NOT (NOT A) | A |
| The bigger one swallows | A OR (A AND B) | A |
| Share the AND | A AND (B OR C) | (A AND B) OR (A AND C) |
| Either way | (A AND B) OR (A AND NOT B) | A |

"Either way" is the one that shrinks circuits. Read it aloud: A with B, or A without B. That is A, whatever B does. A NOT, two ANDs, and an OR turn into a plain wire.

One more, too plain for a table: X OR X is X. Saying a thing twice adds nothing, so you may use a row twice.

**What the rules are for.** A circuit with fewer gates costs less, uses less power, and answers faster. Sometimes a factory has only one kind of gate, and a rule lets you build with it.

**Everything from NAND.** Take an OR of two ANDs: (A AND B) OR (C AND D). Put two NOTs on it, which changes nothing. Break the inner bar with De Morgan:

(A AND B) OR (C AND D) = NOT (NOT (A AND B) AND NOT (C AND D))

Read the right side from the inside out. NOT (A AND B) is a NAND. So is NOT (C AND D). The outside is a NAND of those two. Three AND and OR gates become three NAND gates, wired the same way. A NOT is a NAND with its inputs tied together, as you saw in the lesson on NAND. Every circuit made from a table is NOTs, ANDs, and an OR, so any table can be built from NAND alone.

## Play with it

[![Logic map simulation](../../../sims/logic-map/preview.png)](../../../sims/logic-map/index.html?mode=rules)

Open the sim: [Same circuit, or not?](../../../sims/logic-map/index.html?mode=rules)

Try this:
1. Choose the pair **A tempting shortcut**. That is Maya against Leo. Tap each row. Which rows differ?
2. Choose **Break the bar over AND**. Predict, then press **Test every row**.
3. Choose **Break the bar over OR** and test it the same way.
4. Choose **The bigger one swallows**. Before testing, say in words why B can't matter.
5. Choose **Another tempting one**. Find a row that differs with as few taps as you can.
6. Choose **Either way** and test every row. You'll use this rule all through the next lesson.

**On the whiteboard:** write NOT (A AND B) with a bar over the group, then break the bar and change the gate. Do the same for NOT (A OR B).

## Worked example

The car chime from the last lesson came out at 6 gates:

Q = (A AND NOT B AND NOT C) OR (A AND B AND NOT C) OR (A AND B AND C)

1. Look at the last two ANDs. They are "A AND B" with NOT C, and "A AND B" with C. Treat A AND B as one thing. By **Either way**, the pair is just A AND B.
2. Look at the first two. They are "A AND NOT C" without B, and "A AND NOT C" with B. By **Either way**, the pair is A AND NOT C.
3. The middle AND was used twice. That is allowed, because X OR X is X.
4. So Q = (A AND B) OR (A AND NOT C). Count: 1 NOT, 2 AND, 1 OR. That is 4 gates.
5. Both ANDs hold A. **Share the AND**, read from right to left, pulls it out: Q = A AND (B OR NOT C). Count: 1 NOT, 1 OR, 1 AND. That is 3 gates.
6. Read it back: the key is in, and the door is open or the belt is off. It is the sentence the table came from.

## Your turn (faded example)

Make this smaller: Q = (A AND B) OR (NOT A AND B).

1. Both ANDs hold ___.
2. One has A and the other has ___.
3. By the rule called ___, Q = ___.
4. Gates before: ___. Gates after: ___.

<details><summary>Answer</summary>

Both hold B. One has A and the other has NOT A. By Either way, Q = B. Before: 1 NOT, 2 AND, 1 OR, which is 4 gates. After: none, only a wire from B.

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

3. Is A AND (A OR B) the same circuit as A? Prove it.

<details><summary>Answer</summary>

Yes. Rows 00, 01, 10, 11 give A OR B as 0, 1, 1, 1. AND each with A (0, 0, 1, 1) to get 0, 0, 1, 1, which is the A column. All four rows match.

</details>

4. Make this smaller: (A AND NOT B) OR (A AND B) OR (NOT A AND B).

<details><summary>Answer</summary>

A OR B. The first two are A without B and A with B: that is A. The last two are B with A and B without A: that is B. The middle AND is used twice. Check: the three ANDs fit rows 10, 11, and 01, which are the rows where A OR B is 1.

</details>

5. Build A OR B from NAND gates only. How many do you need?

<details><summary>Answer</summary>

Three. Two NOTs change nothing, so A OR B = NOT (NOT A AND NOT B) by De Morgan. That is a NAND of NOT A and NOT B. A NAND with both inputs tied together is a NOT. So: one NAND makes NOT A, one makes NOT B, and a third joins them.

</details>

6. A rule has four inputs. How many rows must you test to prove it? How many to show it is false?

<details><summary>Answer</summary>

Sixteen to prove it, because four inputs make 16 rows and every one has to match. One row that differs shows it is false.

</details>

## Check yourself

1. What does NOT (A AND B) turn into when you break the bar?
2. How do you prove two circuits are the same?
3. Which rule says (A AND B) OR (A AND NOT B) is A?

<details><summary>Answer</summary>

1. NOT A OR NOT B. The AND changes to an OR.
2. Show that their tables match in every row.
3. Either way: A with B, or A without B, is A.

</details>

## Try it outside the lesson

**One thing to do today:** take the sentence "I do not want both rain and wind" and say it again without the word "both." Check your answer on the row with rain and no wind.

**Worth keeping:** break the bar, change the gate.

## Where this goes next

- [The map that shrinks circuits](./06-the-map-that-shrinks-circuits.md), which finds every use of Either way by looking

## Sources and credits

The examples and problems are original to this lesson. See [Credits](../../../credits.md) for licenses.
