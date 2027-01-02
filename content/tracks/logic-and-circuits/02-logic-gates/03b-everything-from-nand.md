---
id: logic-and-circuits.logic-gates.everything-from-nand
title: "Everything from NAND"
summary: "Build NOT, AND and OR using only NAND gates."
level: 2
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: logic-gates
prerequisites: [logic-and-circuits.logic-gates.nand-nor-xor]
sims: [gate-bench]
sources:
  - { title: "Wikipedia, NAND gate", url: "https://en.wikipedia.org/wiki/NAND_gate", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Functional completeness (why NAND alone is enough)", url: "https://en.wikipedia.org/wiki/Functional_completeness", license: "CC-BY-SA-4.0", use: reference }
  - { title: "CircuitVerse (browser circuit simulator)", url: "https://circuitverse.org", license: "MIT", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 15
---

> **After this lesson you can:**
> - make a NOT gate from one NAND gate
> - make AND and OR from NAND gates alone
> - say why a builder might stock only one kind of gate

## From earlier lessons

- From [NAND, NOR, and XOR](./03-nand-nor-xor.md), unit 2: NAND and NOR are AND and OR flipped.

What does NAND give for inputs 1 and 1?

<details><summary>Answer</summary>

0.

</details>

## Start here

A builder has a box of one kind of brick and no others. Can a brick still be used to make both a wall and a step?

<details><summary>Answer</summary>

Yes. You already know this one: one part, joined in different ways, does different jobs. Gates can do that too.

</details>

You have only NAND gates: the gate that gives 0 when both inputs are 1, and 1 in every other row. Can you make a NOT out of one?

## The common wrong idea

"To get an AND, you need an AND gate."

It feels right because each gate has its own name and shape.

A gate is only its table. Any wiring that gives the AND table, 0, 0, 0, 1, is an AND, whatever is inside it.

## The idea

**NAND gates alone, joined the right way, can build every other gate.**

| A | B | NAND |
|---|---|---|
| 0 | 0 | 1 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

**NOT** takes one NAND. Join its two inputs, so one signal goes into both.

**AND** takes two. NAND is AND flipped, so flip it back with a NOT made from a second NAND.

**OR** takes three. Flip A with one NAND, flip B with another, and feed both into a third. The third gives 0 only when both flipped signals are 1, which means A and B were both 0.

Every circuit can be made from NOT, AND and OR, (the next lesson shows why), so every circuit can be made from NAND alone. That lets a maker stock one kind of gate. [Unit 7](../07-gates-from-transistors/03-making-and.md) builds NAND from transistors.

## Play with it

[![Gate bench simulation](../../../sims/gate-bench/preview.png)](../../../sims/gate-bench/index.html?mode=nand)

Open the sim: [Gate bench](../../../sims/gate-bench/index.html?mode=nand)

You get NAND and nothing else. Build NOT, then AND, then OR.

1. NOT: one gate. Where can both of its pins come from?
2. AND: two gates. NAND is AND flipped, so flip it back.
3. OR: three gates. Flip each input before it goes in.

You can also build them in CircuitVerse.

[![Gate bench simulation](../../../sims/gate-bench/preview.png)](../../../sims/gate-bench/index.html?mode=nand)

Open the sim: [Gate bench](../../../sims/gate-bench/index.html?mode=nand)

You get NAND and nothing else. Build NOT, then AND, then OR.

1. NOT: one gate. Where can both of its pins come from?
2. AND: two gates. NAND is AND flipped, so flip it back.
3. OR: three gates. Flip each input before it goes in.

You can also build them in CircuitVerse.

Open [CircuitVerse](https://circuitverse.org) in a browser.

1. Place one **NAND** gate. Wire one input switch to both of its inputs, and its output to a light. Flip the switch. Which gate does it act as?
2. Add a second NAND after a two-input NAND, with both inputs of the second joined to the first one's output. Test all four rows.
3. Build the three-NAND circuit for OR. Test all four rows and compare with the OR table.

## Worked example

Build a NOT gate using only a NAND gate.

1. Remember the NAND table: the output is 0 only when both inputs are 1.
2. Join the two inputs together, so one signal A goes into both. Now the gate only ever sees the rows 00 and 11. The other two rows can't happen.
3. When A = 0, both inputs are 0, so NAND gives 1.
4. When A = 1, both inputs are 1, so NAND gives 0.
5. That's NOT: 0 becomes 1 and 1 becomes 0. A NAND with its inputs tied is a NOT gate.

## Your turn (faded example)

Now build AND from NAND gates only. AND is NAND followed by NOT.

1. Put A and B into a NAND gate. Call its output X.
2. What is X for rows 00, 01, 10, and 11?
3. Connect X to both inputs of a second NAND gate. What does it output for each row?
4. Compare that final column with AND.

<details><summary>Answer</summary>

X is 1, 1, 1, 0 for the rows 00, 01, 10, 11. The second gate flips it, so the final output is 0, 0, 0, 1. That's the AND table. Two NAND gates make an AND gate.

</details>

## Say why

Why can NAND gates build any circuit? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- NOT, AND, and OR can each be made from NAND.
- Those three can make any truth table.

</details>

## Practice

1. Tie input B of a NAND gate to 1. What does the gate do to A?

<details><summary>Answer</summary>

NAND(A, 1) is NOT (A AND 1), which is NOT A. It acts as NOT.

</details>

2. Build A OR B from NAND gates only. How many do you need, and what does each do?

<details><summary>Answer</summary>

Three. One makes NOT A, one makes NOT B, and the third takes those two.

</details>

## Check yourself

1. How do you turn a NAND gate into a NOT gate?
2. How many NAND gates make an AND?

<details><summary>Answer</summary>

1. Join its two inputs to one signal.
2. Two: a NAND, then a NAND used as NOT.

</details>

## Try it outside the lesson

**One thing to do today:** draw the three-NAND OR circuit on paper and fill in one column for each gate.

**Worth keeping:** one kind of gate, wired different ways, can make all the others.

## Where this goes next

Next, [A circuit from any table](./04-a-circuit-from-any-table.md): so far you have read circuits, and there you start designing them.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
