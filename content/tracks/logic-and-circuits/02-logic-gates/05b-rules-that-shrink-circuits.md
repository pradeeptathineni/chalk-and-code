---
id: logic-and-circuits.logic-gates.rules-that-shrink-circuits
title: "Rules that shrink a circuit"
summary: "Use a few rules to trade one circuit for a smaller one with the same table."
level: 2
tags: [logic, circuits, computer-science, design, proof]
track: logic-and-circuits
unit: logic-gates
prerequisites: [logic-and-circuits.logic-gates.the-rules-of-logic, logic-and-circuits.logic-gates.everything-from-nand, logic-and-circuits.logic-gates.a-circuit-from-any-table]
sims: [logic-map]
sources:
  - { title: "Wikipedia, De Morgan's laws", url: "https://en.wikipedia.org/wiki/De_Morgan%27s_laws", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Boolean algebra (laws)", url: "https://en.wikipedia.org/wiki/Boolean_algebra", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 20
---

> **After this lesson you can:**
> - use four rules to make a circuit smaller
> - check that the smaller circuit has the same table
> - rebuild an OR of ANDs from NAND gates alone

## From earlier lessons

- From [Same circuit, and De Morgan's rules](./05-the-rules-of-logic.md), unit 2: break the bar, change the gate.
- From [Everything from NAND](./03b-everything-from-nand.md), unit 2: one kind of gate, wired different ways, can make all the others.
- From [A circuit from any table](./04-a-circuit-from-any-table.md), unit 2: one AND for each 1 row, then one OR, matches any table.

Two circuits have the same truth table. Do they do the same job?

<details><summary>Answer</summary>

Yes.

</details>

## Start here

A friend says, "I will come if it is sunny and I am free, or if it is not sunny and I am free." Does the weather matter?

<details><summary>Answer</summary>

No. You already know this one: sunny or not, the friend comes when free. A long rule said something short.

</details>

A circuit for (A AND B) OR (A AND NOT B) takes a NOT, two ANDs and an OR. How few gates could do the same job?

## The common wrong idea

"A longer circuit does more than a shorter one."

More parts look as if they must be doing more work.

A circuit is only its table. If four gates and a plain wire give the same output in every row, they do the same job, and the four gates are wasted.

## The idea

**A few rules swap a circuit for a smaller one with the same table.**

Each rule can be proved with a table of two, four, or eight rows.

| Name used here | This | is the same as |
|---|---|---|
| Two NOTs | NOT (NOT A) | A |
| The bigger one swallows | A OR (A AND B) | A |
| Share the AND | A AND (B OR C) | (A AND B) OR (A AND C) |
| Either way | (A AND B) OR (A AND NOT B) | A |

"Either way" is the one that shrinks circuits. Read it aloud: A with B, or A without B. That is A, whatever B does. A NOT, two ANDs, and an OR turn into a plain wire.

One more, too plain for a table: X OR X is X. Saying a thing twice adds nothing, so you may use a row twice.

A circuit with fewer gates costs less, uses less power, and often answers faster.

**A rule can also change the kind of gate.** Take (A AND B) OR (C AND D). Put two NOTs on it, which changes nothing. Then break the inner bar with [De Morgan's rule](./05-the-rules-of-logic.md):

(A AND B) OR (C AND D) = NOT (NOT (A AND B) AND NOT (C AND D))

Each NOT (… AND …) is a NAND, and so is the outside. Three AND and OR gates become three NAND gates, wired the same way.

## Play with it

[![Logic map simulation](../../../sims/logic-map/preview.png)](../../../sims/logic-map/index.html?mode=rules)

Open the sim: [Same circuit, or not?](../../../sims/logic-map/index.html?mode=rules)

Try this:
1. Choose **The bigger one swallows**. Before testing, say in words why B can't matter.
2. Press **Test every row** and check what you said.
3. Choose **Either way** and test every row. You'll use this rule all through the next lesson.

## Worked example

The car chime from [A circuit from any table](./04-a-circuit-from-any-table.md) came out at 6 gates:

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

## Say why

Why can an input sometimes be removed from a circuit? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- If changing it never changes the output, the output doesn't depend on it.
- Only the table matters.

</details>

## Practice

1. Is A AND (A OR B) the same circuit as A? Prove it.

<details><summary>Answer</summary>

Yes. Rows 00, 01, 10, 11 give A OR B as 0, 1, 1, 1. AND each with A (0, 0, 1, 1) to get 0, 0, 1, 1, which is the A column. All four rows match.

</details>

2. Make this smaller: (A AND NOT B) OR (A AND B) OR (NOT A AND B).

<details><summary>Answer</summary>

A OR B. The first two are A without B and A with B: that is A. The last two are B with A and B without A: that is B. The middle AND is used twice. Check: the three ANDs fit rows 10, 11, and 01, which are the rows where A OR B is 1.

</details>

3. Build A OR B from NAND gates only. Which rule tells you why it works?

<details><summary>Answer</summary>

Three NANDs: one makes NOT A, one makes NOT B, and a third joins them. De Morgan says NOT (NOT A AND NOT B) is A OR B.

</details>

## Check yourself

1. Which rule says (A AND B) OR (A AND NOT B) is A?
2. What must be true of the smaller circuit?

<details><summary>Answer</summary>

1. Either way: A with B, or A without B, is A.
2. Its table must match the old one in every row.

</details>

## Try it outside the lesson

**One thing to do today:** write a rule from your day that says the same thing twice, then say it the short way.

**Worth keeping:** if the table is the same, the smaller circuit does the same job.

## Where this goes next

- [The map that shrinks circuits](./06-the-map-that-shrinks-circuits.md), which finds every use of Either way by looking

## Sources and credits

The examples and problems are original to this lesson. See [Credits](../../../credits.md) for licenses.
