---
id: logic-and-circuits.gates-from-transistors.making-and
title: "Making NAND, then AND"
summary: "Build NAND from four transistors, then AND by adding a NOT, and explain why AND costs more than NAND."
level: 4
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: gates-from-transistors
prerequisites: [logic-and-circuits.gates-from-transistors.making-not, logic-and-circuits.logic-gates.gates-from-switches, logic-and-circuits.logic-gates.everything-from-nand]
sims: [transistor-switch]
sources:
  - { title: "Wikipedia, NAND gate (CMOS construction and universality)", url: "https://en.wikipedia.org/wiki/NAND_gate", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, CMOS (pull-up and pull-down networks)", url: "https://en.wikipedia.org/wiki/CMOS", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Logisim-evolution (circuit simulator, has Transistor, Power, and Ground parts)", url: "https://github.com/logisim-evolution/logisim-evolution", license: "GPL-3.0", use: reference }
  - { title: "OpenStax University Physics Volume 3, 9.7 Semiconductor Devices", url: "https://openstax.org/books/university-physics-volume-3/pages/9-7-semiconductor-devices", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - build a NAND gate from four transistors
> - explain why the pull-up and pull-down paths are opposites
> - build AND from a NAND and a NOT, and count its transistors
> - say why AND costs more than NAND

## From earlier lessons

- From [Making NOT from two transistors](./02-making-not.md), unit 7: one transistor pulls Q to the supply or to ground while the other breaks the opposite path.
- From [Gates made from switches](../02-logic-gates/01b-gates-from-switches.md), unit 2: series makes AND, and parallel makes OR.
- From [Everything from NAND](../02-logic-gates/03b-everything-from-nand.md), unit 2: one kind of gate, wired different ways, can make all the others.

Two switches in series: when is the path closed?

<details><summary>Answer</summary>

Only when both are closed.

</details>

## Start here

To reach the street you go through a door and then a gate. The door is open and the gate is shut. Can you get out?

<details><summary>Answer</summary>

No. You already know this one: two things in a row both have to be open. Two switches in series work the same way.

</details>

Build a gate with two inputs, A and B, where Q is 0 only when A and B are both 1. Use n-types for the path from Q to ground.

Sketch the pull-down first. Then sketch the pull-up, so Q is never left floating. Which transistors do you use there, and how do you wire them?

Check your sketch against each row of the truth table. Q should connect to the supply or to ground, but never to both.

## The common wrong idea

"AND is the simplest two-input gate, so it should need the fewest transistors."

Think back to the two switches in series. Both have to close for the bulb to light.

Now put two n-types in series between Q and ground. When both inputs are 1, both switches close and Q goes to 0. Add a pull-up that connects Q to the supply in the other three rows. Now you have NAND. In this CMOS circuit, NAND takes four transistors. AND needs two more to flip the output.

## The idea

A CMOS gate has two networks around the output Q.

- The **pull-down** network has n-types and joins Q to ground.
- The **pull-up** network has p-types and joins Q to the supply.

**NAND gives 0 only when A = 1 and B = 1.**

For the pull-down, two n-types go in series: Q, then n-type A, then n-type B, then ground. Both must be ON for a path, so it's closed only for A = 1 and B = 1.

The pull-up must be closed in every other row. That's "A is 0, or B is 0, or both." Two p-types go in parallel from the supply to Q. A p-type is ON when its gate is 0, and either one gives a path.

Series in the pull-down becomes parallel in the pull-up, and the n-types become p-types. That swap is why the two networks are opposites. For any row, one is closed and the other is open.

**AND is a NAND followed by a NOT.** Call the NAND's output X. The NOT stage takes X in and gives Q. That's 4 + 2 = 6 transistors.

| A | B | X (NAND) | Q (AND) |
|---|---|---|---|
| 0 | 0 | 1 | 0 |
| 0 | 1 | 1 | 0 |
| 1 | 0 | 1 | 0 |
| 1 | 1 | 0 | 1 |

NAND is also called a **universal** gate, because you can build every other gate from NAND gates alone.

## Play with it

[![Transistor switches make gates simulation](../../../sims/transistor-switch/preview.png)](../../../sims/transistor-switch/index.html)

Open the sim: [Transistor switches make gates](../../../sims/transistor-switch/index.html)

Pick **NAND** with **3** or **AND** with **4**. Press **A** or **B** to flip that input. You can also click a transistor or use the buttons.

Try this:
1. In **NAND**, set A = 1 and B = 0. Which transistors are ON? Which path is closed, up or down?
2. Find the one row where the n-types are both ON. What is Q there?
3. Press **Try every row**. Is there any row where a path up and a path down are both closed?
4. Pick **AND**. Count the transistors. Then find X on the screen and say what it is in the rows where Q = 0.

Optional, in Logisim-evolution: in the Wiring folder, find the Transistor, Power, and Ground parts. A Transistor has a Type attribute for n-type or p-type. Place four, wire them like the NAND above, and check all four rows with a pin on A and B and a pin on Q. If you get stuck, the sim shows the wiring.

## Worked example

Walk through every row of NAND and check the transistors.

| A | B | p-type A (on at 0) | p-type B (on at 0) | n-type A (on at 1) | n-type B (on at 1) | Q |
|---|---|---|---|---|---|---|
| 0 | 0 | ON | ON | OFF | OFF | 1 |
| 0 | 1 | ON | OFF | OFF | ON | 1 |
| 1 | 0 | OFF | ON | ON | OFF | 1 |
| 1 | 1 | OFF | OFF | ON | ON | 0 |

1. Take row 00. Both p-types are ON, so Q connects up to the supply. The n-types are OFF. Q = 1.
2. Take row 01. The p-type for A is ON, so there's a path up. The n-type for A is OFF, so there's no path down. Q = 1.
3. Take row 10. The p-type for B is ON, so there's a path up. The n-type for B is OFF, so there's no path down. Q = 1.
4. Take row 11. Both p-types are OFF, so there's no path up. Both n-types are ON, so Q joins ground. Q = 0.
5. The Q column is 1, 1, 1, 0, which is NAND. In row 00, both paths up are closed. Both lead to the same supply, and neither n-type is ON.

## Your turn (faded example)

Finish the AND. The NAND stage gives X. The NOT stage has a p-type and an n-type, both with gate X.

1. Row 00: X is ___, so the ___-type in the NOT stage is ON and Q = ___.
2. Row 01: X is ___, so the ___-type is ON and Q = ___.
3. Row 10: X is ___, so the ___-type is ON and Q = ___.
4. Row 11: X is ___, so the ___-type is ON and Q = ___.
5. How many transistors are in the whole AND?

<details><summary>Answer</summary>

X is 1, 1, 1, 0 for the rows 00, 01, 10, 11. In the first three rows X is 1, so the n-type is ON and pulls Q down to 0. In row 11 X is 0, so the p-type is ON and pulls Q up to 1. So Q is 0, 0, 0, 1. That's AND. The NAND stage has 4 transistors and the NOT stage has 2, so the AND has 6.

</details>

## Say why

Why does an AND take more transistors than a NAND? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The natural CMOS circuit gives NAND.
- AND needs a NOT added after it.

</details>

## Practice

1. How many transistors does a three-input NAND need? How many does a three-input AND need?

<details><summary>Answer</summary>

A three-input NAND has three n-types in series and three p-types in parallel, so 6. The AND adds a NOT stage of 2, so 8.

</details>

2. Join the two inputs of a NAND together, so A and B are the same wire. What does the gate do?

<details><summary>Answer</summary>

Only rows 00 and 11 can happen. For 00, Q = 1. For 11, Q = 0. So Q is NOT A.

</details>

3. In NAND, is there any row where a path from the supply to Q and a path from Q to ground are both closed?

<details><summary>Answer</summary>

No. The pull-down is closed only for 11. The pull-up is closed for 00, 01, and 10. They never overlap, and together they cover all four rows. Both facts matter. No overlap means no short circuit, and covering every row means Q never floats.

</details>

4. Stretch. Design NOR, where Q = 1 only when A = 0 and B = 0. Which transistors go in series, and which go in parallel? How many transistors?

<details><summary>Answer</summary>

Q = 1 needs a path up for A = 0 and B = 0 together, so two p-types in series. Q = 0 needs a path down when A is 1 or B is 1, so two n-types in parallel. That's 4 transistors. It's the NAND wiring with series and parallel swapped.

</details>

## Check yourself

1. Why are the two n-types in a NAND wired in series?
2. How many transistors are in a two-input NAND, and in a two-input AND?
3. In a NAND gate, A goes from 0 to 1. What happens to Q if B stays at 0? What if B stays at 1?

<details><summary>Answer</summary>

1. The path to ground must close only when both inputs are 1, and a series path needs every part to be ON.
2. NAND has two n-types and two p-types, so 4 transistors. AND adds a NOT with one of each, so 4 + 2 = 6.
3. If B is 0, its p-type stays ON and its n-type stays OFF. Q stays at 1. If B is 1, raising A closes the path to ground and turns off the last p-type. Q goes from 1 to 0.

</details>

## Try it outside the lesson

**One thing to do today:** draw the pull-down for NAND on paper, then draw the pull-up by turning series into parallel.

**Worth keeping:** in CMOS a NAND takes four transistors and an AND takes six.

## Where this goes next

You can build the adder and the latch from earlier lessons using NAND gates alone. Next, [Taking away](../08-taking-away/index.md) makes the adder subtract, the first step toward a whole machine. Or visit [Electricity and electronics](../../electricity/index.md) to see how a transistor amplifies a signal.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
