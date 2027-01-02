---
id: logic-and-circuits.logic-gates.a-circuit-from-any-table
title: "A circuit from any table"
summary: "Take any truth table at all and build a circuit that matches it, with one AND gate for each row that is 1 and one OR gate to join them."
level: 2
tags: [logic, circuits, computer-science, design]
track: logic-and-circuits
unit: logic-gates
prerequisites: [logic-and-circuits.logic-gates.nand-nor-xor, logic-and-circuits.logic-gates.more-inputs, logic-and-circuits.logic-gates.and-or-not]
sims: [logic-map]
sources:
  - { title: "Wikipedia, Canonical normal form (sum of products)", url: "https://en.wikipedia.org/wiki/Canonical_normal_form", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - write the AND that is 1 in one chosen row of a table and 0 in every other row
> - turn any truth table into a circuit of NOT, AND, and OR gates
> - count the gates that circuit needs before you build it
> - say why the method can never give a wrong circuit

## From earlier lessons

- From [NAND, NOR, and XOR](./03-nand-nor-xor.md), unit 2: XOR gives 1 when two inputs differ.
- From [More inputs: three-input gates and eight-row tables](./02-more-inputs.md), unit 2: a table for three inputs has eight rows.
- From [AND, OR, and NOT gates](./01-and-or-not.md), unit 2: AND needs every input, OR needs at least one, and NOT flips.

Which single gate makes a 0 into a 1?

<details><summary>Answer</summary>

NOT.

</details>

## Start here

A porch light should come on when it is dark and someone is at the door. It is dark, and nobody is there. Should the light be on?

<details><summary>Answer</summary>

No. You already know this one: you read a rule and decided the output for one case. A table does that for every case.

</details>

A talent show has three judges: A, B, and C. Each has a button. A light, Q, should come on when **at least two** judges press yes.

| A | B | C | Q |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 0 |
| 0 | 1 | 0 | 0 |
| 0 | 1 | 1 | 1 |
| 1 | 0 | 0 | 0 |
| 1 | 0 | 1 | 1 |
| 1 | 1 | 0 | 1 |
| 1 | 1 | 1 | 1 |

None of the six gates has this table. A three-input AND waits for all three judges. A three-input OR lights for one.

So far every circuit in this course was handed to you, and you worked out its table. This time you have the table and need the circuit. How would you start? Give it two minutes with a pencil before reading on.

## The common wrong idea

"Designing a circuit takes a clever guess. Some people see the answer and some don't."

Most people who try the judges' light poke at it: an AND here, an OR there, test, and try again. That feels like the only way, because nobody has shown them another.

There is a method that needs no cleverness. It works on every table ever written, and it works the first time.

## The idea

**Any truth table can be built: make one AND for each row that gives 1, then join them with one OR.**

**Step 1. Make an AND that fits one row.**

Take row 101. You want a gate that gives 1 for those inputs and 0 for all others. Use an AND with three inputs. Send in each input that is 1 in the row as it is. Send each input that is 0 through a NOT first.

Row 101 gives: A AND NOT B AND C.

Check it. In row 101, A is 1, NOT B is 1, and C is 1, so the AND gives 1. Any other row has at least one input that is different. That input reaches the AND as a 0, and one 0 is enough to shut an AND.

**Step 2. Make one of these for every row where Q is 1.**

The judges' table has four such rows:

| Row | Its AND |
|---|---|
| 011 | NOT A AND B AND C |
| 101 | A AND NOT B AND C |
| 110 | A AND B AND NOT C |
| 111 | A AND B AND C |

**Step 3. Join them with one OR.**

Q = (NOT A AND B AND C) OR (A AND NOT B AND C) OR (A AND B AND NOT C) OR (A AND B AND C)

**Why it can't be wrong.** Set the inputs to any row. If it is a 1 row, its own AND gives 1, and the OR passes that on. If it is a 0 row, no AND was made for it, every AND gives 0, and so does the OR. That covers every row, so the circuit matches the table.

**Counting gates.** You need a NOT for each input that is used flipped. One NOT can feed several ANDs, so three NOT gates are enough here. Add four AND gates and one OR gate: 8 gates.

**A shorter way to write it.** Engineers draw a bar over a letter for NOT. A with a bar is NOT A. The simulation writes the row 011 gate as A, B, C with a bar over the A.

**What engineers call it.** This is a **sum of products**. The name comes from arithmetic: AND acts like multiplying 0s and 1s, and OR acts a little like adding them.

**Three tables that need less.** If no row is 1, tie Q to 0. If every row is 1, tie Q to 1. If just one row is 1, its AND is the whole circuit and there is nothing for an OR to join.

**What the method doesn't promise.** It gives a circuit that is right. It doesn't give the smallest one. The judges' light can be built with 4 gates. The next lessons show how.

## Play with it

[![Logic map simulation](../../../sims/logic-map/preview.png)](../../../sims/logic-map/index.html?mode=table)

Open the sim: [From a table to a circuit](../../../sims/logic-map/index.html?mode=table)

Try this:
1. It opens on **Two of three**, the judges' light. Tap each row's inputs in turn. In the 1 rows, which AND lights? Do two ANDs ever light together?
2. Press **Only one**. Before you look at the drawing, say how many AND gates it will have.
3. Make your own table: tap outputs until Q is 1 exactly when A and C are equal. Read the circuit under the drawing. Does each AND match its row?
4. Set every output to 1. How many gates does the method use? What would you build?
5. Change to 2 inputs. Make Q 1 for rows 01 and 10, the staircase light from [NAND, NOR, and XOR](./03-nand-nor-xor.md). How many gates?

**On the whiteboard:** draw the three ANDs for **Only one**, with a bar over each flipped letter, and the OR that joins them.

## Worked example

A car's chime. A is 1 when the key is in. B is 1 when the driver's door is open. C is 1 when the seat belt is buckled. The chime sounds when the key is in and either the door is open or the belt is off.

1. Fill in the table by thinking about each row. With no key (A is 0) the chime is silent: four rows of 0.
2. With the key in, row 100 is door closed, belt off: chime. Row 101 is door closed, belt on: silent. Rows 110 and 111 have the door open: chime.
3. The 1 rows are 100, 110, and 111.
4. Their ANDs: A AND NOT B AND NOT C. A AND B AND NOT C. A AND B AND C.
5. Join them: Q = (A AND NOT B AND NOT C) OR (A AND B AND NOT C) OR (A AND B AND C).
6. Count: B and C are each used flipped, so 2 NOT gates. Add 3 AND gates and 1 OR gate: 6 gates.
7. Test a 0 row to be sure. In row 101 the first AND gets NOT C, which is 0. The second and third get B, which is 0. All three give 0, and the chime is silent.

## Your turn (faded example)

A table with three inputs has Q as 1 in rows 001 and 110 only.

1. The AND for row 001: NOT A AND ___ AND ___.
2. The AND for row 110: ___ AND ___ AND ___.
3. Q = (___) OR (___).
4. NOT gates: ___. AND gates: ___. OR gates: ___.

<details><summary>Answer</summary>

Row 001 gives NOT A AND NOT B AND C. Row 110 gives A AND B AND NOT C. Q = (NOT A AND NOT B AND C) OR (A AND B AND NOT C). Every input is used flipped somewhere, so there are 3 NOT gates, with 2 AND gates and 1 OR gate: 6 gates.

</details>

## Say why

Why does "one AND for each 1 row, then an OR" match any table? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each AND is 1 for exactly its own row.
- The OR is 1 when any of them is.

</details>

## Practice

1. Write the AND that is 1 only in row 010 of a three-input table.

<details><summary>Answer</summary>

NOT A AND B AND NOT C. B is the only input that is 1 in that row, so it goes in straight, and the other two go through NOT gates.

</details>

2. A three-input table has five rows where Q is 1. How many AND gates and OR gates does the method use? What is the most NOT gates it could need?

<details><summary>Answer</summary>

Five AND gates, one for each 1 row, and one OR gate. At most three NOT gates, one for each input, because a NOT can feed as many ANDs as want it.

</details>

3. In a table with four inputs, in which row is A AND NOT B AND C AND NOT D equal to 1?

<details><summary>Answer</summary>

Row 1010. The inputs that go in straight are 1 in that row, and the flipped ones are 0.

</details>

4. A two-input table has Q as 1, 0, 0, 1 in rows 00, 01, 10, 11. Write the circuit. In plain words, when is Q on?

<details><summary>Answer</summary>

Q = (NOT A AND NOT B) OR (A AND B). Q is on when the two inputs are equal.

</details>

5. Your circuit gives 1 in a row where the table says 0. Name two mistakes that could cause it.

<details><summary>Answer</summary>

An AND was made for a 0 row, or a NOT was left out of an AND, so that AND fits a different row from the one it was made for. Set the inputs to the bad row and find which AND gives 1.

</details>

6. Why can two of the ANDs never give 1 together?

<details><summary>Answer</summary>

Each AND fits exactly one row. The inputs are in only one row at a time.

</details>

## Check yourself

1. Which rows of the table get an AND gate?
2. Inside one of those ANDs, which inputs go through a NOT?
3. Does the method give the smallest circuit?

<details><summary>Answer</summary>

1. The rows where the output is 1.
2. The inputs that are 0 in that row.
3. No. It gives a circuit that is right. Making it smaller is a second job.

</details>

## Try it outside the lesson

**One thing to do today:** make a two-input table for a rule of your own. Write one AND for each row that is 1, and join them with OR.

**Worth keeping:** one AND for each 1 row, then one OR, matches any table.

## Where this goes next

- [Same circuit, and De Morgan's rules](./05-the-rules-of-logic.md), for telling when two different circuits do the same job
- [The map that shrinks circuits](./06-the-map-that-shrinks-circuits.md), for turning 8 gates into 4

## Sources and credits

The tables, examples, and problems are original to this lesson. See [Credits](../../../credits.md) for licenses.
