---
id: logic-and-circuits.logic-gates.and-or-not
title: "AND, OR, and NOT gates"
summary: "Read the symbols for AND, OR and NOT and fill in the truth table for each gate."
level: 1
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: logic-gates
prerequisites: [logic-and-circuits.true-or-false.logic-puzzles, logic-and-circuits.true-or-false.and-or-not-in-words, math.powers-and-roots.exponents]
sims: [logic-gates]
sources:
  - { title: "Wikipedia, Logic gate (symbols, truth tables, the two symbol sets)", url: "https://en.wikipedia.org/wiki/Logic_gate", license: "CC-BY-SA-4.0", use: reference }
  - { title: "CircuitVerse (browser circuit simulator)", url: "https://circuitverse.org", license: "MIT", use: reference }
  - { title: "Logisim-evolution (circuit simulator used in unit 3)", url: "https://github.com/logisim-evolution/logisim-evolution", license: "GPL-3.0", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 20
---

> **After this lesson you can:**
> - say what AND, OR, and NOT do to inputs that are 1 (true) or 0 (false)
> - fill in a truth table with one row for every combination of inputs
> - recognize the three gate symbols

## From earlier lessons

- From [Logic puzzles: knights, knaves, and a missing cookie](../01-true-or-false/03-logic-puzzles.md), unit 1: try every case and keep the ones that fit every rule.
- From [AND, OR, and NOT in words](../01-true-or-false/02-and-or-not-in-words.md), unit 1: AND needs both, OR needs at least one, and NOT only flips true and false.
- From [Exponents: multiplying again and again](../../math/11-powers-and-roots/01-exponents.md), unit 10 of Math: an exponent counts how many copies of the base are multiplied together.

What is false OR true?

<details><summary>Answer</summary>

True.

</details>

## Start here

A door opens only if you turn the key and also press the handle down. You turn the key but leave the handle. Does the door open?

<details><summary>Answer</summary>

No. You already know this one: when both are needed, one is not enough. This lesson draws that rule as a part of a circuit.

</details>

## The common wrong idea

"OR means one or the other, but not both."

If a waiter says, "You can have soup or salad," you usually pick one.

An OR gate is true when at least one input is true, and that includes both. If you pick soup and salad, the gate still says yes. A gate for "one or the other, but not both" exists too. It's called XOR, and it has its own symbol.

## The idea

**A logic gate takes inputs that are 1 or 0 and gives one output, following AND, OR or NOT.**

You met these three words in [Unit 1](../01-true-or-false/02-and-or-not-in-words.md). Here 1 means true and 0 means false.

A **truth table** lists the output for every combination of inputs. Two inputs make four rows. Three inputs make eight. In general, $n$ inputs make $2^n$ rows. List the rows in counting order (00, 01, 10, 11) and you can't skip one.

- **AND** gives 1 only when both inputs are 1.
- **OR** gives 1 when at least one input is 1.

| A | B | A AND B | A OR B |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 0 | 1 | 0 | 1 |
| 1 | 0 | 0 | 1 |
| 1 | 1 | 1 | 1 |

**NOT** has one input and flips it.

| A | NOT A |
|---|---|
| 0 | 1 |
| 1 | 0 |

**The symbols.** Each gate has a shape. Inputs come in on the left and the output leaves on the right.

- **AND** looks like a capital D: a flat back and a round front.
- **OR** has a curved back and a pointed front, like a shield.
- **NOT** is a triangle pointing right with a small circle on its tip. The circle means "flip the signal." You'll see it on other gates too.

Some books draw gates as boxes. Look for `&` for AND, `≥1` for OR, and `1` with a small circle on the output for NOT. This course uses the curved shapes.

## Play with it

[![Logic gates simulation](../../../sims/logic-gates/preview.png)](../../../sims/logic-gates/index.html)

Open the sim: [Logic gates](../../../sims/logic-gates/index.html)

You can click or tap a switch in the picture, use the buttons, or press the keys: **A** and **B** flip the inputs, and **1**, **2**, **3** pick AND, OR, and NOT. Nothing needs dragging. A lit bulb means the output is 1.

Try this:
1. Pick **AND**. Before you touch a switch, predict the bulb for A on and B off. Then check, and find all four rows. The table shows a **?** until you try a row. How many rows light the bulb?
2. Pick **OR** and turn both switches on. Is the bulb still lit? Compare that with the wrong idea above.
3. Pick **NOT**. Try A at 0 and then at 1. What does the bulb do each time?
4. Pick each gate, press **Try every row**, and check its column against the tables above.

## Worked example

A treasure box has two locks. It opens only when both keys are turned. Make the truth table and name the gate.

1. Name the inputs and the output. A is "key 1 turned," B is "key 2 turned," and Q is "box opens." Each is 1 for yes and 0 for no.
2. List every row in counting order: 00, 01, 10, 11. That's four rows, because two inputs make $2^2 = 4$.
3. Fill in Q for each row. The box opens only when both keys are turned, so Q is 1 for 11 and 0 for the other three rows.
4. Match the table. One 1 at the bottom and three 0s above it is the AND table.
5. Draw it: a D shape, with A and B coming in on the left and Q leaving on the right.

## Your turn (faded example)

A doorbell has a front button and a back button. The bell rings if either button is pressed. A is the front button, B is the back button, and Q is the bell.

1. The rows, in counting order, are 00, 01, 10, 11.
2. Fill in Q for each row: 00 gives ___, 01 gives ___, 10 gives ___, 11 gives ___.
3. Which gate is that, and what shape is its symbol?
4. Someone presses both buttons at once. Does the bell ring?

<details><summary>Answer</summary>

Q is 0, 1, 1, 1. That's OR, drawn with a curved back and a pointed front. If both are pressed, the bell still rings. That's row 11, and OR gives 1 there.

</details>

## Say why

Why does an OR gate give 1 for three of its four input rows? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- OR needs at least one input to be 1.
- Only the row with both at 0 fails that.

</details>

## Practice

1. Send a signal through two NOT gates in a row. Fill in the table for A and the final output.

<details><summary>Answer</summary>

If A is 0, the first gate gives 1 and the second gives 0. If A is 1, the first gives 0 and the second gives 1. The output always equals A, so two NOT gates cancel out.

</details>

2. Sam says, "You can have pizza or pasta." Dana takes both. Did Dana break the rule, if "or" means the logic OR?

<details><summary>Answer</summary>

No. Pizza is 1, pasta is 1, and 1 OR 1 is 1. The rule is satisfied. In everyday talk "or" often means one or the other, but the OR gate allows both.

</details>

3. Stretch. The output of an OR gate (inputs A and B) and a third input C feed an AND gate. Write Q for the rows 000 to 111, in the order A, B, C.

<details><summary>Answer</summary>

0, 0, 0, 1, 0, 1, 0, 1. Q is 1 only when C is 1 and at least one of A and B is 1. In words, (A OR B) AND C.

</details>

## Check yourself

1. Both inputs of an OR gate are 1. What is the output, and why?
2. Which gate gives 1 only when both inputs are 1?
3. What does the small circle on a gate symbol mean?

<details><summary>Answer</summary>

1. The output is 1. OR needs at least one input to be 1, and both counts.
2. AND.
3. The circle flips the signal. On a NOT gate, 0 becomes 1, and 1 becomes 0.

</details>

## Try it outside the lesson

**One thing to do today:** find one thing at home that only works when two things are both true, such as a microwave that needs its door shut and its start button pressed. Say which is A and which is B. Only look and use it the usual way.

**Worth keeping:** AND needs every input, OR needs at least one, and NOT flips.

## Where this goes next

Next, [Gates made from switches](./01b-gates-from-switches.md) builds each of these three with a battery, switches and a bulb.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
