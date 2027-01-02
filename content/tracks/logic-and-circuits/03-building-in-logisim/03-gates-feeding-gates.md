---
id: logic-and-circuits.building-in-logisim.gates-feeding-gates
title: "Gates feeding gates"
summary: "Build a two-level circuit in Logisim, send one input to two gates, and test the whole thing row by row."
level: 2
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: building-in-logisim
prerequisites: [logic-and-circuits.building-in-logisim.testing-every-row, logic-and-circuits.logic-gates.nand-nor-xor, logic-and-circuits.logic-gates.a-circuit-from-any-table, logic-and-circuits.true-or-false.mixing-and-or-not]
sims: [gate-bench]
sources:
  - { title: "Logisim-evolution (circuit simulator)", url: "https://github.com/logisim-evolution/logisim-evolution", license: "GPL-3.0", use: reference }
  - { title: "Logisim (original site, Carl Burch's user's guide)", url: "http://www.cburch.com/logisim/", license: "GPL-2.0", use: reference }
  - { title: "Wikipedia, XOR gate", url: "https://en.wikipedia.org/wiki/XOR_gate", license: "CC-BY-SA-4.0", use: reference }
  - { title: "CircuitVerse (browser circuit simulator)", url: "https://circuitverse.org", license: "MIT", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - wire the output of one gate into the input of another
> - send one input to two gates, and tell a joined wire from a crossing wire
> - work out each stage of a circuit and predict its final table
> - build XOR from AND, OR, and NOT, and prove it with a test of every row

## From earlier lessons

- From [Testing every row](./02-testing-every-row.md), unit 3: a circuit is tested when every row is tested.
- From [NAND, NOR, and XOR](../02-logic-gates/03-nand-nor-xor.md), unit 2: XOR gives 1 when two inputs differ.
- From [A circuit from any table](../02-logic-gates/04-a-circuit-from-any-table.md), unit 2: one AND for each 1 row, then one OR.
- From [Mixing AND, OR, and NOT](../01-true-or-false/02b-mixing-and-or-not.md), unit 1: inside the parentheses first, one column at a time.

What is 1 XOR 1?

<details><summary>Answer</summary>

0.

</details>

## Start here

A washing machine hands its load to a dryer. A blue shirt comes out of the washer. What color shirt goes into the dryer?

<details><summary>Answer</summary>

Blue. You already know this one: what comes out of one step goes into the next. Gates pass values along the same way.

</details>

Logisim has an XOR gate built in. But suppose it didn't. You only have AND, OR, and NOT.

XOR is 1 when the inputs differ. In words: "A or B, but not both." You already have the two pieces. OR says "at least one." AND says "both."

How would you wire OR, AND, and NOT to get 1 for 01 and 10, and 0 for 00 and 11? Sketch which gate feeds which before you open the program.

## The common wrong idea

"If one input feeds two gates, each gate gets half of it."

Think of water flowing through a pipe. At a fork, the flow splits between the two branches.

In Logisim, both branches carry the same logic value. If A is 1, both gates see a 1. If A is 0, both see a 0.

Look closely where two wires cross in Logisim. A dot means the wires join there. Without a dot, they pass straight through.

## The idea

Count the gates along the longest path from an input to the output. In a **two-level circuit**, that path goes through two gates. An input can also go straight to the second gate.

To predict the output, add a column for each gate. Fill in the columns in the order the gates feed each other.

This XOR circuit uses four gates. Follow the path from A through gates 2, 3, and 4. Counting NOT, that's three levels.

- Gate 1: A OR B
- Gate 2: A AND B
- Gate 3: NOT of gate 2's output
- Gate 4: gate 1's output AND gate 3's output, which is the final Q

In symbols, Q = (A OR B) AND NOT (A AND B). Read it as: "at least one, and not both."

| A | B | A OR B | A AND B | NOT (A AND B) | Q |
|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 1 | 0 |
| 0 | 1 | 1 | 0 | 1 | 1 |
| 1 | 0 | 1 | 0 | 1 | 1 |
| 1 | 1 | 1 | 1 | 0 | 0 |

Q is 0, 1, 1, 0. That is XOR.

A feeds both the OR gate and the first AND gate. So does B. To make a **branch**, draw a wire from A to the OR gate. Then draw a wire from the first AND gate's input to the middle of that wire. Look for a dot at the join.

Logisim's **splitter** part does a different job. It separates a bundle of bits on one wire. You won't need it until you work with multi-bit numbers.

## Play with it

[![Gate bench simulation](../../../sims/gate-bench/preview.png)](../../../sims/gate-bench/index.html?mode=feeding)

Open the sim: [Gate bench](../../../sims/gate-bench/index.html?mode=feeding)

Build XOR on the bench first: Q is 1 when A or B is 1, but not both. You have four slots and only OR, AND, and NOT.

1. Decide which gate says "at least one" and which says "both".
2. Wire it, then press **Check my circuit**. If a row is wrong, set the inputs to that row and follow the yellow wires.

Then build it in Logisim.

[![Gate bench simulation](../../../sims/gate-bench/preview.png)](../../../sims/gate-bench/index.html?mode=feeding)

Open the sim: [Gate bench](../../../sims/gate-bench/index.html?mode=feeding)

Build XOR on the bench first: Q is 1 when A or B is 1, but not both. You have four slots and only OR, AND, and NOT.

1. Decide which gate says "at least one" and which says "both".
2. Wire it, then press **Check my circuit**. If a row is wrong, set the inputs to that row and follow the yellow wires.

Then build it in Logisim.

Use Logisim-evolution (or CircuitVerse). The steps below are for Logisim.

1. Place two input pins, A and B, and one output pin, Q. Add an OR gate, two AND gates, and a NOT gate. Set the OR and both AND gates to two inputs each.
2. Wire A to one input of the OR gate. Branch that wire to one input of the first AND gate.
3. Do the same for B, which goes to the other input of each gate.
4. Wire the first AND gate's output into the NOT gate. Wire the OR gate's output into one input of the second AND gate. Wire the NOT gate's output into its other input. Wire the second AND gate's output to Q.
5. Predict the table first, then use the Poke tool to test all four rows.
6. Set A to 1 and B to 0. Follow the wire colors from left to right, and say what each gate's output is.
7. Route the wires from A and B so they cross without a dot. Toggle A. Does the wire from B still carry the same value?
8. Add a built-in XOR gate beside your circuit, fed by the same A and B, with its own output pin. Check that both outputs match in all four rows.

## Worked example

Predict the table for "A and B, or C." Then build the circuit and test it. Q = (A AND B) OR C.

1. There are three inputs, so $2^3 = 8$ rows. List them in counting order: 000 to 111.
2. The AND gate takes A and B. The OR gate takes the AND gate's output and C.
3. Each input goes to just one gate, so no branching is needed.
4. Fill the middle column first. A AND B is 1 only for 110 and 111.
5. Now Q is 1 whenever the middle column is 1 or C is 1.

| A B C | A AND B | Q |
|---|---|---|
| 000 | 0 | 0 |
| 001 | 0 | 1 |
| 010 | 0 | 0 |
| 011 | 0 | 1 |
| 100 | 0 | 0 |
| 101 | 0 | 1 |
| 110 | 1 | 1 |
| 111 | 1 | 1 |

6. Build the circuit in Logisim and test all eight rows. If Q is wrong, check the AND output first. If it matches the table, check the wires into and out of the OR gate.

## Your turn (faded example)

Predict the table for Q = (A AND B) OR (NOT A). This time one input needs a branch.

1. Rows, in counting order: 00, 01, 10, 11.
2. Fill in A AND B: ___, ___, ___, ___.
3. Fill in NOT A: ___, ___, ___, ___.
4. Q is 1 when either of those columns is 1. Q = ___, ___, ___, ___.
5. How many gates are there? Which ones take A directly from the input pin?

<details><summary>Answer</summary>

A AND B is 0, 0, 0, 1. NOT A is 1, 1, 0, 0. Q is 1, 1, 0, 1. Only row 10 gives the OR gate two zeros. There are three gates. A feeds the AND and NOT gates, and their outputs feed the OR gate.

</details>

## Say why

Why work out the table one column for each gate? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each gate's output feeds the next.
- A later column needs the earlier one finished.

</details>

## Practice

1. How many gates are in the XOR circuit above? Which ones take B directly from the input pin?

<details><summary>Answer</summary>

Four. B feeds the OR gate and the first AND gate. The other two gates, NOT and the final AND, take their inputs from other gates.

</details>

2. In Logisim, you draw a vertical wire across a horizontal wire and see no dot where they cross. Are the two wires connected? What would you do to join them?

<details><summary>Answer</summary>

No. The wires cross without a dot. To join them, redraw one wire in two parts. End the first part on the other wire and start the second part at that same point. Look for a dot there.

</details>

3. A NOT gate feeds one input of an AND gate, and input B feeds the other. The NOT gate's input is A. Predict Q for A and B in counting order.

<details><summary>Answer</summary>

Q = (NOT A) AND B. The NOT column is 1, 1, 0, 0 for rows 00, 01, 10, 11. AND with B (0, 1, 0, 1) gives 0, 1, 0, 0. Q is 1 only when A is 0 and B is 1.

</details>

4. Stretch. Replace the AND and NOT pair in the XOR circuit with one NAND gate. The circuit becomes Q = (A OR B) AND (A NAND B). How many gates does it use now? Does its table change?

<details><summary>Answer</summary>

It uses three gates. NAND replaces the first AND and the NOT because it gives NOT (A AND B). Its column is still 1, 1, 1, 0, so Q stays 0, 1, 1, 0.

</details>

## Check yourself

1. If an input pin feeds two gates, does each gate get half the signal?
2. Two wires cross and there's no dot. Are they connected?
3. To predict a two-level circuit, which values do you fill in first?

<details><summary>Answer</summary>

1. No. Each gate sees the full 1 or 0. A branch carries a copy.
2. No. A dot marks a join. Without a dot, the wires only cross.
3. Fill in the first-level outputs first. You need those values to work out the final output. Remember to include any input wired straight to the last gate, like C in the worked example.

</details>

## Try it outside the lesson

**One thing to do today:** on paper, draw the four-gate XOR from memory and fill in one column for each gate.

**Worth keeping:** fill in one column per gate, in the order the gates feed each other.

## Where this goes next

In [Why two digits?](../04-counting-in-binary/01-why-two-digits.md), you'll see how computers write numbers using only 0s and 1s. In unit 5, you'll come back to Logisim and build a circuit that adds.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
