---
id: logic-and-circuits.building-in-logisim.testing-every-row
title: "Testing every row"
summary: "Test a circuit by flipping its inputs through every row of the truth table in counting order, and catch a gate that only looks right."
level: 2
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: building-in-logisim
prerequisites: [logic-and-circuits.building-in-logisim.first-circuit, logic-and-circuits.logic-gates.more-inputs, logic-and-circuits.logic-gates.nand-nor-xor]
sims: [truth-table-explorer]
sources:
  - { title: "Logisim-evolution (circuit simulator)", url: "https://github.com/logisim-evolution/logisim-evolution", license: "GPL-3.0", use: reference }
  - { title: "Logisim (original site, Carl Burch's user's guide)", url: "http://www.cburch.com/logisim/", license: "GPL-2.0", use: reference }
  - { title: "Wikipedia, Truth table", url: "https://en.wikipedia.org/wiki/Truth_table", license: "CC-BY-SA-4.0", use: reference }
  - { title: "CircuitVerse (browser circuit simulator)", url: "https://circuitverse.org", license: "MIT", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - list every input combination of a circuit in counting order
> - poke each row in Logisim and record the output
> - compare your recorded table with the table you expected
> - explain why testing only some rows can miss a mistake

## From earlier lessons

- From [Your first circuit in Logisim](./01-your-first-circuit.md), unit 3: parts that sit side by side are not connected until a wire joins them.
- From [More inputs: three-input gates and eight-row tables](../02-logic-gates/02-more-inputs.md), unit 2: each new input doubles the number of rows.
- From [NAND, NOR, and XOR](../02-logic-gates/03-nand-nor-xor.md), unit 2: XOR gives 1 when two inputs differ.

How many rows must you try for three inputs?

<details><summary>Answer</summary>

8.

</details>

## Start here

A hallway has two lamps, each with its own switch. You try one switch and its lamp lights. Do you know yet that the other one works?

<details><summary>Answer</summary>

No. You already know this one: what you haven't tried, you haven't checked. A circuit's rows are the same.

</details>

A friend gives you a sealed box with two switches, A and B, and one bulb. They say it's an OR gate.

You flip A on, with B off. The bulb lights. You flip B on, with A off. The bulb lights. It behaves like OR so far.

Suppose the bulb depends only on the current switch settings. How many rows must you test to be sure the box behaves like OR?

Which rows would you try next?

## The common wrong idea

"If it works on a few rows, it works."

It feels right because each correct row feels like proof.

Two gates can agree on three rows and differ on the fourth. If you skip that row, how will you tell them apart?


## The idea

A circuit with $n$ binary inputs has $2^n$ rows in its truth table. Test them in counting order so you can spot a missing row.

| Inputs | Rows |
|---|---|
| 1 | 2 |
| 2 | 4 |
| 3 | 8 |
| 4 | 16 |

**Counting order** is the order from [More inputs](../02-logic-gates/02-more-inputs.md): the right input changes on every row, the next one every two rows, and the left one every four. It is also how binary counts, which unit 4 teaches. For three inputs A, B, and C, with A first:

000, 001, 010, 011, 100, 101, 110, 111

The rightmost input changes every row. The next one changes every two rows. The left one changes every four. If you list rows this way, each combination appears exactly once.


1. **Predict.** Write the expected table before you test. Use the gate you meant to build.
2. **Set the inputs.** Use the Poke tool. Set the row, then look at the output pin.
3. **Record.** Write the output next to the row. Don't rely on memory.
4. **Compare.** Put your recorded column beside your predicted column. Every row must match.

Moving from one row to the next, you only have to flip the inputs that change. Going from 011 to 100 means flipping all three. Going from 100 to 101 means flipping only C.

Label your pins before you start, as you did in the last lesson. When a table says A, B, and Q, you'll know which pin is which.

**A second check.** In Logisim-evolution, use **Analyze Circuit** to see the truth table for your circuit. Check the order of the input labels, then compare each row with the one you recorded.

## Play with it

[![Truth table explorer simulation](../../../sims/truth-table-explorer/preview.png)](../../../sims/truth-table-explorer/index.html)

Open the sim: [Truth table explorer](../../../sims/truth-table-explorer/index.html)

Start with the sealed box from above.

1. Press **Mystery gate**. Flip switches, then press the name of the gate you think it is. Try to name it in as few flips as you can.
2. Read what it says after you name it. Could another gate have fitted the rows you saw?
3. Play again, and this time find every row before you name the gate.

Then build and test one yourself.

Use Logisim-evolution (or CircuitVerse). The labels matter, so name your pins.

1. Connect input pins A and B to a two-input XOR gate. Connect its output to output pin Q.
2. Before poking anything, write down the XOR table you expect, in counting order.
3. With the Poke tool, set the row 00. Read Q. Then set 01, 10, and 11, and read Q each time. Write each answer down.
4. Compare your recorded Q with your prediction.
5. Replace the XOR gate with an OR gate. Test only rows 01 and 10. Do they look the same as XOR? Now test the other two rows. Which row tells them apart?
6. In Logisim-evolution, use **Analyze Circuit** to check your OR table.
7. Challenge. Replace the OR gate with a 3-input AND gate. Connect A, B, and a new input C to the gate. Connect its output to Q. How many rows must you test? In which row is Q 1?

## Worked example

Test the sealed box from the start on all four rows. You can't see inside, so you only watch Q.

1. Name the inputs A and B and the output Q. Two inputs make $2^2 = 4$ rows.
2. List the rows in counting order: 00, 01, 10, 11.
3. Test each row and record Q.

| A | B | Q (recorded) |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

4. Compare with OR, which should be 0, 1, 1, 1. The last row differs. The box gave 0 where OR gives 1.
5. The recorded column is 0, 1, 1, 0. The box behaves like XOR. Q is 1 when the inputs differ.

Your first two tests, 10 and 01, fit both OR and XOR. So does 00. Only 11 tells them apart.

If you knew the box had to be OR or XOR, testing 11 alone would be enough. With no such clue, you need all four rows. The box could differ from OR on any row you skip.

## Your turn (faded example)

A circuit with three inputs, A, B, and C, has a 3-input AND gate inside. You want to test it fully.

1. How many rows are there? ___
2. Write the rows in counting order. Start with 000, 001, 010 and carry on until you run out.
3. What should Q be in each row?
4. If you tested only 000 and 111, would you catch a gate that was really an OR?

<details><summary>Answer</summary>

There are $2^3 = 8$ rows: 000, 001, 010, 011, 100, 101, 110, 111. AND gives 1 only when all three inputs are 1, so Q is 0 in seven rows and 1 in the last. A gate that was really OR would give 0 at 000 and 1 at 111, which matches AND on both rows. So no, those two tests would not catch it. You'd need a row like 001, where AND gives 0 and OR gives 1.

</details>

## Say why

Why isn't it enough to test most of the rows? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Two circuits can agree on all rows but one.
- The untested row may be the wrong one.

</details>

## Practice

1. How many rows does a circuit with 5 inputs have? How many with 6?

<details><summary>Answer</summary>

$2^5 = 32$ rows, and $2^6 = 64$. Each extra input doubles the number of rows. That's why a big circuit is checked in smaller parts.

</details>

2. You test a circuit with inputs A and B and record Q as 1, 1, 1, 0 for rows 00, 01, 10, 11. Which gate is it? Name a row that separates it from OR.

<details><summary>Answer</summary>

It's NAND, which is NOT of AND. NAND gives 0 only when both inputs are 1. Row 00 separates it from OR, because NAND gives 1 there and OR gives 0. Row 11 does too, since NAND gives 0 and OR gives 1.

</details>

3. A student tests a 3-input circuit and writes the rows as 000, 001, 010, 100, 011, 101, 110, 111. All eight combinations appear. What is wrong with that order?

<details><summary>Answer</summary>

All eight tests count. To put them in counting order, swap 100 and 011. In counting order, C changes on every row and A only once, halfway down.

</details>

4. Stretch. A circuit matches the AND table on rows 00, 01, and 11, but not on row 10. Write its table. Which circuit is it?

<details><summary>Answer</summary>

AND gives 0 on row 10, so this circuit gives 1 there. For rows 00, 01, 10, and 11, Q is 0, 0, 1, and 1. Q always equals A, so you can wire A directly to Q and leave B unused.

</details>

## Check yourself

1. How many rows does a 4-input circuit have?
2. What comes after 011 in counting order, for three inputs?
3. Why do you write your predicted table before testing?

<details><summary>Answer</summary>

1. Each input can be 0 or 1, so four inputs give $2^4 = 16$ rows.
2. The answer is 100. C goes back to 0, B goes back to 0, and A changes to 1.
3. A prediction gives you something to compare against. If you only watch the output, you may believe whatever it shows.

</details>

## Try it outside the lesson

**One thing to do today:** pick a switch or button you use every day and write down each setting it can be in. Check that you have listed every one before you test any.

**Worth keeping:** a circuit is tested when every row is tested.

## Where this goes next

You can test a circuit this way as long as its output depends only on the current inputs. In [Gates feeding gates](./03-gates-feeding-gates.md), you'll join two levels of gates, send one input to two places, and test the result row by row.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
