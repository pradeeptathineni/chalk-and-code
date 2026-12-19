---
id: logic-and-circuits.gates-from-transistors.making-and
title: "Making NAND, then AND"
summary: "Build NAND from four transistors, then AND by adding a NOT, and explain why AND costs more than NAND."
level: 4
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: gates-from-transistors
prerequisites: [logic-and-circuits.gates-from-transistors.making-not]
sims: [transistor-switch]
sources:
  - { title: "Wikipedia, NAND gate (CMOS construction and universality)", url: "https://en.wikipedia.org/wiki/NAND_gate", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, CMOS (pull-up and pull-down networks)", url: "https://en.wikipedia.org/wiki/CMOS", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Logisim-evolution (circuit simulator, has Transistor, Power, and Ground parts)", url: "https://github.com/logisim-evolution/logisim-evolution", license: "GPL-3.0", use: reference }
  - { title: "OpenStax University Physics Volume 3, 9.7 Semiconductor Devices", url: "https://openstax.org/books/university-physics-volume-3/pages/9-7-semiconductor-devices", license: "CC-BY-4.0", use: reference }
---

> **After this lesson you can:**
> - build a NAND gate from four transistors
> - explain why the pull-up and pull-down paths are opposites
> - build AND from a NAND and a NOT, and count its transistors
> - say why AND costs more than NAND

## Start here

Build a gate with two inputs, A and B, where Q is 0 only when A and B are both 1. Use n-types for the path from Q to ground.

Sketch the pull-down first. Then sketch the pull-up, so Q is never left floating. Which transistors do you use there, and how do you wire them?

Check your own sketch against this rule. For every row of the table, exactly one of the two paths should be closed.

## The common wrong idea

"AND is the simplest two-input gate, so it should need the fewest transistors."

It feels right because AND is the first gate people learn.

The simplest gate to build is NAND, which is AND with its output flipped. It takes four transistors. AND takes six. The reason is in the transistors. When an input rises to 1, an n-type turns ON and pulls Q down. A single stage of these parts can only flip the signal. AND needs a second stage to flip it back.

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

<iframe src="../../../sims/transistor-switch/index.html" title="Transistor switches make gates simulation" width="100%" height="760" loading="lazy" style="border:0;border-radius:8px"></iframe>

[Open the sim on its own page](../../../sims/transistor-switch/index.html)

Pick **NAND**, then **AND**. You can click a transistor, use the buttons, or press **A** and **B** and the keys **1** to **4**. Nothing needs dragging.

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
2. Take row 01. The p-type for A is ON, so there's a path up. The two n-types in series are broken at A, so there's no path down. Q = 1.
3. Take row 10. The p-type for B is ON, so there's a path up. The n-types are broken at B. Q = 1.
4. Take row 11. Both p-types are OFF, so there's no path up. Both n-types are ON, so Q joins ground. Q = 0.
5. Check the pattern. The Q column is 1, 1, 1, 0, which is NAND. Every row has exactly one closed path, so nothing floats and nothing shorts.

## Your turn (faded example)

Finish the AND. The NAND stage gives X. The NOT stage has a p-type and an n-type, both with gate X.

1. Row 00: X is ___, so the NOT stage gives Q = ___.
2. Row 01: X is ___, so Q = ___.
3. Row 10: X is ___, so Q = ___.
4. Row 11: X is ___, so Q = ___.
5. How many transistors are in the whole AND?

<details><summary>Answer</summary>

X is 1, 1, 1, 0 for the rows 00, 01, 10, 11. The NOT stage flips it, so Q is 0, 0, 0, 1. That's AND. The NAND stage has 4 transistors and the NOT stage has 2, so the AND has 6.

</details>

## Practice

1. How many transistors does a three-input NAND need? How many does a three-input AND need?

<details><summary>Answer</summary>

A three-input NAND has three n-types in series and three p-types in parallel, so 6. The AND adds a NOT stage of 2, so 8.

</details>

2. Join the two inputs of a NAND together, so A and B are the same wire. What does the gate do?

<details><summary>Answer</summary>

Only rows 00 and 11 can happen. For 00, Q = 1. For 11, Q = 0. So Q is NOT A. Tied-together NAND is a NOT, which is one reason NAND is universal.

</details>

3. In NAND, is there any row where a path from the supply to Q and a path from Q to ground are both closed?

<details><summary>Answer</summary>

No. The pull-down is closed only for 11. The pull-up is closed for 00, 01, and 10. They never overlap, and together they cover all four rows. Both facts matter. No overlap means no short circuit, and covering every row means Q never floats.

</details>

4. Stretch. Design NOR, where Q = 1 only when A = 0 and B = 0. Which networks go in series, and which in parallel? How many transistors?

<details><summary>Answer</summary>

Q = 1 needs a path up for A = 0 and B = 0 together, so two p-types in series. Q = 0 needs a path down when A is 1 or B is 1, so two n-types in parallel. That's 4 transistors. It's the NAND wiring with series and parallel swapped.

</details>

## Check yourself

1. Why are the two n-types in a NAND wired in series?
2. How many transistors are in a two-input NAND, and in a two-input AND?
3. Why can a single stage of CMOS only flip a signal?

<details><summary>Answer</summary>

1. The path to ground must close only when both inputs are 1, and a series path needs every part to be ON.
2. 4 for the NAND and 6 for the AND.
3. A rising input turns an n-type ON and pulls Q down, so the output moves the opposite way to the input.

</details>

## Where this goes next

You've now gone from true and false to the switches inside a chip. Every gate in the earlier units, the adder, and the latch can be built from these four-transistor and six-transistor pieces. Return to the [Logic and circuits track](../index.md), or visit [Electricity and electronics](../../electricity/index.md) to see how the same transistor amplifies a signal.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
