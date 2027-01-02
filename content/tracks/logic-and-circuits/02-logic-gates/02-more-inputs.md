---
id: logic-and-circuits.logic-gates.more-inputs
title: "More inputs: three-input gates and eight-row tables"
summary: "Extend AND and OR to three inputs, write all eight rows of a table in order, and read a table back into a circuit."
level: 1
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: logic-gates
prerequisites: [logic-and-circuits.logic-gates.gates-from-switches, logic-and-circuits.logic-gates.and-or-not, math.powers-and-roots.exponents]
sims: [truth-table-explorer]
sources:
  - { title: "Wikipedia, Truth table (rows, counting order, how tables are read)", url: "https://en.wikipedia.org/wiki/Truth_table", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Logic gate (gates with more than two inputs)", url: "https://en.wikipedia.org/wiki/Logic_gate", license: "CC-BY-SA-4.0", use: reference }
  - { title: "CircuitVerse (browser circuit simulator)", url: "https://circuitverse.org", license: "MIT", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - write all eight rows of a three-input truth table in counting order
> - say what a three-input AND and a three-input OR do
> - explain why each new input doubles the number of rows
> - read an eight-row table and say which switches and gates would make it

## From earlier lessons

- From [Gates made from switches](./01b-gates-from-switches.md), unit 2: series makes AND, parallel makes OR, and a switch across the bulb makes NOT.
- From [AND, OR, and NOT gates](./01-and-or-not.md), unit 2: AND needs every input, and OR needs at least one.
- From [Exponents: multiplying again and again](../../math/11-powers-and-roots/01-exponents.md), unit 10 of Math: 2 to the power 3 means 2 × 2 × 2.

How many rows does a table for two inputs have?

<details><summary>Answer</summary>

4.

</details>

## Start here

A shed has two locks, and each of two friends holds one key. Only one friend turns up. Can the shed be opened?

<details><summary>Answer</summary>

No. You already know this one: when every key is needed, one missing key is enough to keep it shut.

</details>

A bank vault has three locks. It opens only when all three keys are turned. A second vault has three window sensors, and its alarm sounds if any one window opens.

You want to test each vault on every combination of keys or windows, with none missed or repeated. Write them all out for two keys, then for three. How many are there, and what pattern did you use?

## The common wrong idea

"One more input means one more row."

It feels right because adding one thing to a list usually adds one line.

Take row 01 from the two-input table. If C is 0, you get 010. If C is 1, you get 011. Each of the four rows gives you two rows, so you get eight. Each new input doubles the count.

## The idea

AND and OR can have more than two inputs. The rules stay the same.

**AND** gives 1 only when **every** input is 1.

**OR** gives 1 when **at least one** input is 1.

With $n$ inputs the table has $2^n$ rows. For three inputs, that's $2^3 = 8$.

**Writing the rows in order.** Keep A on the left. A changes slowest, B twice as often, and C on every row. This order is also how binary counts, which unit 4 teaches.

| A | B | C | A AND B AND C | A OR B OR C |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 0 | 1 |
| 0 | 1 | 0 | 0 | 1 |
| 0 | 1 | 1 | 0 | 1 |
| 1 | 0 | 0 | 0 | 1 |
| 1 | 0 | 1 | 0 | 1 |
| 1 | 1 | 0 | 0 | 1 |
| 1 | 1 | 1 | 1 | 1 |

Look at the C column. It goes 0, 1, 0, 1, and so on. B goes 0, 0, 1, 1, 0, 0, 1, 1. A is four 0s, then four 1s. If your table follows that pattern, you haven't skipped or repeated a row.

**Wiring.** Three switches in series with a bulb make a three-input AND. Three switches in parallel make a three-input OR.

**Gates feeding gates.** You can build a three-input AND with a pair of two-input AND gates. Feed the first gate's output and C into the second gate.

A AND B AND C = (A AND B) AND C = A AND (B AND C)

The grouping doesn't change the answer. OR works the same way. When you mix AND and OR, grouping matters. Try row 100. (A OR B) AND C gives 0 because C is 0. A OR (B AND C) gives 1 because A is 1.

## Play with it

[![Truth table explorer simulation](../../../sims/truth-table-explorer/preview.png)](../../../sims/truth-table-explorer/index.html)

Open the sim: [Truth table explorer](../../../sims/truth-table-explorer/index.html)

Click a switch or a table row, use the buttons, or press the keys: **A**, **B**, and **C** flip the inputs, **1** and **2** pick AND and OR, and **I** switches between two and three inputs. Nothing needs dragging.

Try this:
1. Pick **AND** and press **Use three inputs**. Before you test anything, predict how many of the eight rows light the bulb. Then press **Try every row** and count.
2. Pick **OR**. How many rows are dark? Which row is it?
3. Click the table row 011. Which switches are on? Is the bulb lit for AND? For OR?
4. Switch back to two inputs and count the rows. Then go to three. Does the count match the table above?

## Worked example

A lamp is controlled by three switches. Here is its table, with the rows in counting order from 000 to 111.

| A | B | C | Q |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 0 |
| 0 | 1 | 0 | 0 |
| 0 | 1 | 1 | 0 |
| 1 | 0 | 0 | 0 |
| 1 | 0 | 1 | 1 |
| 1 | 1 | 0 | 1 |
| 1 | 1 | 1 | 1 |

Which gates and wiring make it?

1. Find the rows where Q is 1. They are 101, 110, and 111. That's three rows out of eight.
2. Look for what they share. A is 1 in all three. So A must be on, and no row with A = 0 lights the lamp. That points to AND with A.
3. Row 100 has A = 1 but Q = 0. So A alone isn't enough. The three lit rows all have B or C on, and 100 has neither.
4. The lamp needs A and at least one of B and C. That's A AND (B OR C).
5. Wire it. Put B and C in parallel, because either one is enough. Then put that pair in series with A, because A must also be on.
6. Check every row. With A = 0, Q is 0 in all four rows. With A = 1, Q follows B OR C: 100 gives 0, and the other three give 1. All eight rows match.

## Your turn (faded example)

Here is another lamp. Q for rows 000 to 111 is 0, 0, 0, 1, 1, 1, 1, 1.

1. Which rows give Q = 1? Write them as three digits.
2. Look at the rows with A = 1. If A is on, is anything else needed?
3. Which lit rows have A = 0? What must B and C be there?
4. Put it together: Q is on when ___ is 1, or when ___ and ___ are both 1.
5. How would you wire it?
6. Check rows 001 and 010.

<details><summary>Answer</summary>

The lit rows are 011, 100, 101, 110, and 111. Whenever A is 1, the lamp is on, so A alone is enough. With A = 0, only 011 lights it, which needs B and C both on. So Q = A OR (B AND C). Wire B and C in series, then put A in parallel with that pair. Rows 001 and 010 each have only one of B and C, and A is 0, so Q is 0, as the table says.

</details>

## Say why

Why does a third input double the rows? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The new input can be 0 or 1.
- Every old row appears once with each.

</details>

## Practice

1. How many rows does a four-input table have? A five-input table? A ten-input table?

<details><summary>Answer</summary>

Each new input doubles the rows. Four inputs give $2^4 = 16$, five give $2^5 = 32$, and ten give $2^{10} = 1024$.

</details>

2. For a four-input AND and a four-input OR, how many rows give 1 in each?

<details><summary>Answer</summary>

There are 16 rows. AND is 1 only when all four inputs are 1, so only one row (1111). OR is 0 only when all four are 0, so 15 of the 16 rows give 1.

</details>

3. The second vault from the start has three window sensors, and the alarm sounds if any window opens. Which gate is it? Which rows keep the alarm quiet?

<details><summary>Answer</summary>

Let 1 mean the window is open. Any one open window sets off the alarm, so it's a three-input OR. The alarm is quiet only when no window is open, which is row 000. The other seven rows sound it. If each switch closes when its window opens, wire the switches in parallel.

</details>

4. Check that (A AND B) AND C gives the same answer as A AND (B AND C) for the rows 101 and 111.

<details><summary>Answer</summary>

Row 101: (1 AND 0) = 0, then 0 AND 1 = 0. On the other side, 0 AND 1 = 0, then 1 AND 0 = 0. Both give 0. Row 111: every step gives 1, so both give 1. The grouping doesn't matter for AND.

</details>

5. Stretch. A door opens when A and B are on and C is off. Write its eight-row table and say which row opens it.

<details><summary>Answer</summary>

Q is 1 only when A = 1, B = 1, and C = 0. That's row 110. In order from 000 to 111, Q is 0, 0, 0, 0, 0, 0, 1, 0. In words, A AND B AND (NOT C). It uses a NOT on C, then a three-input AND.

</details>

## Check yourself

1. How many rows does a three-input truth table have, and why?
2. When does a three-input AND give 1?
3. When does a three-input OR give 0?

<details><summary>Answer</summary>

1. Eight. Each of the four two-input rows splits in two, because the new input can be 0 or 1.
2. Only when all three inputs are 1. In series, one open switch breaks the loop.
3. Only when all three inputs are 0. In parallel, any one closed switch completes the loop.

</details>

## Try it outside the lesson

**One thing to do today:** write the eight rows for A, B, and C on paper without looking. Check that the C column switches every row, B every two rows, and A every four.

**Worth keeping:** each new input doubles the number of rows.

## Where this goes next

AND and OR can take more than two inputs. NOT flips a single input. Next, try [NAND, NOR, and XOR](./03-nand-nor-xor.md).

To try it on screen, open [CircuitVerse](https://circuitverse.org), place an AND gate, set its inputs to 3 in its properties, and check all eight rows.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
