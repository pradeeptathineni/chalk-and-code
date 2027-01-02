---
id: logic-and-circuits.logic-gates.the-map-that-shrinks-circuits
title: "The map that shrinks circuits"
summary: "Lay a truth table out as a map, circle blocks of 1s, and read off a circuit with far fewer gates."
level: 3
tags: [logic, circuits, computer-science, design]
track: logic-and-circuits
unit: logic-gates
prerequisites: [logic-and-circuits.logic-gates.rules-that-shrink-circuits, logic-and-circuits.logic-gates.a-circuit-from-any-table, logic-and-circuits.logic-gates.more-inputs]
sims: [logic-map]
sources:
  - { title: "Wikipedia, Karnaugh map", url: "https://en.wikipedia.org/wiki/Karnaugh_map", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8 and up"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - lay out a table of three or four inputs as a map
> - circle blocks of 1s by the rules, around the edges too
> - read each circle as one AND gate and write the smaller circuit
> - say when a circuit can't be made smaller this way

## From earlier lessons

- From [Rules that shrink a circuit](./05b-rules-that-shrink-circuits.md), unit 2: if the table is the same, the smaller circuit does the same job.
- From [A circuit from any table](./04-a-circuit-from-any-table.md), unit 2: one AND for each 1 row, then one OR.
- From [More inputs: three-input gates and eight-row tables](./02-more-inputs.md), unit 2: each new input doubles the number of rows.

How many rows does a table with four inputs have?

<details><summary>Answer</summary>

16.

</details>

## Start here

A friend says, "Bring a red sock with stripes, or a red sock without stripes." Do the stripes matter?

<details><summary>Answer</summary>

No. You already know this one: when both versions will do, you can stop mentioning the difference. The map uses that to drop inputs.

</details>

A greenhouse fan has four sensors. A is 1 when it is too hot. B is 1 when the air is damp. C is 1 when the roof vents are open. D is 1 in daytime. The grower filled in all 16 rows by hand, and ten of them are 1.

The method in [A circuit from any table](./04-a-circuit-from-any-table.md) gives ten AND gates, four NOT gates, and an OR: 15 gates. The grower's daughter looks at the same table for a minute and builds it with 3.

[![Logic map simulation](../../../sims/logic-map/preview.png)](../../../sims/logic-map/index.html?mode=map&table=fan)

Open the sim: [The map that shrinks a circuit](../../../sims/logic-map/index.html?mode=map&table=fan)

Look before you tap. Where do the 1s sit? What is true of A in every cell of the bottom two rows?

## The common wrong idea

"To shrink a circuit you have to be good at algebra."

The rules in the last lesson do shrink circuits. But with ten ANDs, which two do you pair first? People who try it by rules alone go in circles, and conclude it takes talent.

The map turns the hunt into looking. Pairs that the rule **Either way** can join end up side by side, where you can see them.

## The idea

**The map is the table, folded.** Each cell is one row of the table and holds that row's output. With three inputs, A runs down the side and B and C run along the top. With four, A and B are down the side and C and D along the top.

Here is the judges' light from "A circuit from any table":

| | BC 00 | BC 01 | BC 11 | BC 10 |
|---|---|---|---|---|
| **A 0** | 0 | 0 | 1 | 0 |
| **A 1** | 0 | 1 | 1 | 1 |

**The order is 00, 01, 11, 10.** That is not counting order, and the reason matters. Going from 01 to 11 changes only B. Going from 11 to 10 changes only C. In counting order, 01 to 10 would change both. On the map, any two cells that touch differ in **exactly one** input. Touching means sharing a side. Cells that meet only at a corner don't count.

**Two 1s that touch make a smaller AND.** Cells 011 and 111 are both 1. They are B AND C without A, and B AND C with A. By Either way, together they are B AND C. The input that changes inside the circle drops out.

**Bigger circles drop more.** A circle of 2 drops one input. A circle of 4 drops two. A circle of 8 drops three.

**The rules for circles.**

1. A circle holds only 1s.
2. It is a rectangle of 1, 2, 4, 8, or 16 cells.
3. Make each circle as big as you can.
4. Every 1 must be inside at least one circle. Circles may overlap.
5. The edges wrap. The left column touches the right column, because 00 and 10 differ in one input. The top row touches the bottom row.
6. Use as few circles as you can. If every 1 in a circle is also inside other circles, leave that circle out.

**Reading a circle.** Keep the inputs that stay the same across the whole circle. An input that stays 1 goes in straight. An input that stays 0 goes through a NOT. Each circle is one AND gate. One OR joins them. A circle that keeps just one input needs no AND: it is a wire, or a NOT if the input stays 0.

**The judges' light.** Three pairs cover the four 1s, and all three share cell 111: B AND C, A AND C, and A AND B. So Q = (A AND B) OR (A AND C) OR (B AND C). That is 3 AND gates and 1 OR gate: 4 gates where the first method used 8.

**What "smallest" means here.** The map finds the smallest circuit made of ANDs feeding one OR. Another shape can sometimes beat it, as sharing the AND did for the car chime.

**When nothing touches.** If no two 1s are neighbors, every circle is a single cell and nothing shrinks. That is what happens with XOR. Its table can't be shrunk on a map, and having XOR as a gate of its own saves you from building it out of ANDs.

**Where it came from.** Maurice Karnaugh, an engineer at Bell Labs, published the map in 1953. Engineers call it a **Karnaugh map**, or K-map. Past four inputs it gets hard to draw, and design programs do the same job by a method a computer can follow.

## Play with it

Open the sim: [The map that shrinks a circuit](../../../sims/logic-map/index.html?mode=map&table=fan)

Try this:
1. Press **Two of three**. Tap cells 011 and 111, then press **Circle the picked cells**. Read the AND it made. Circle the rest.
2. Pick three 1s in an L and try to circle them. Read why not.
3. Press **Greenhouse fan**. Circle the biggest block first. Which single input is it?
4. Two 1s are left. Circle just those two. The simulation says a circle can grow. Press **Undo last circle**, and make a circle of four that reaches down into the block you already used.
5. Compare the gates with the count read off the table. Which sensor does the fan ignore?
6. Press **Four corners**. Circle all four 1s at once.
7. Press **Odd count**. Try to circle any two.

**On the whiteboard:** draw the map for the judges' light and its three circles, each in its own color.

## Worked example

Shrink the car chime on paper. Its 1 rows are 100, 110, and 111.

1. Draw a map of 2 rows and 4 columns. Label the columns 00, 01, 11, 10.
2. Fill it in. Row A 0 is all 0s. In row A 1: column 00 is row 100, a 1. Column 01 is row 101, a 0. Column 11 is row 111, a 1. Column 10 is row 110, a 1.

| | BC 00 | BC 01 | BC 11 | BC 10 |
|---|---|---|---|---|
| **A 0** | 0 | 0 | 0 | 0 |
| **A 1** | 1 | 0 | 1 | 1 |

3. Cells 111 and 110 touch. Across them A stays 1, B stays 1, and C changes. The circle is A AND B.
4. Cell 100 looks alone. It isn't: the edges wrap, so column 00 touches column 10. Circle 100 with 110. A stays 1, C stays 0, and B changes. The circle is A AND NOT C.
5. Every 1 is in a circle. Q = (A AND B) OR (A AND NOT C).
6. Count: 1 NOT, 2 AND, 1 OR. That is 4 gates, the same circuit the rules gave, found by looking.

## Your turn (faded example)

A three-input table has Q as 1 in rows 000, 001, 100, and 101.

1. In the map, row A 0 reads: ___, ___, ___, ___.
2. Row A 1 reads: ___, ___, ___, ___.
3. The 1s make one block of ___ cells.
4. Across that block, A ___, B stays ___, and C ___.
5. Q = ___. Gates: ___.

<details><summary>Answer</summary>

Row A 0 reads 1, 1, 0, 0, and so does row A 1. The 1s make one block of 4 cells, the two left columns. Across it A changes, B stays 0, and C changes. Q = NOT B: one gate. The method from the table would have used 3 NOT gates, 4 AND gates, and an OR.

</details>

## Say why

Why can two touching 1s on the map become one smaller term? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Neighboring cells differ in only one input.
- The output is 1 either way, so that input doesn't matter there.

</details>

## Practice

1. On a four-input map, how many inputs does a circle of 4 cells keep? A circle of 8? A single cell?

<details><summary>Answer</summary>

Two, one, and four. Each doubling of the circle drops one more input. The circle of 8 keeps one input, so it needs no AND.

</details>

2. Why are the columns in the order 00, 01, 11, 10?

<details><summary>Answer</summary>

So that cells that touch differ in exactly one input. In counting order, 01 and 10 would sit side by side and differ in two, and Either way could not join them.

</details>

3. A three-input table has 1s in rows 010, 011, 110, and 111. Find the smallest circuit.

<details><summary>Answer</summary>

Q = B. Those four rows are columns 11 and 10 of the map, in both rows: one block of 4. A changes and C changes. B stays 1. It needs no gate, only a wire.

</details>

4. A three-input table has 1s in rows 001, 011, 101, 110, and 111. Find the smallest circuit and count its gates.

<details><summary>Answer</summary>

Q = C OR (A AND B). Rows 001, 011, 101, and 111 fill columns 01 and 11: a block of 4 where only C stays the same. Row 110 pairs with 111: A AND B. That is 1 AND and 1 OR, 2 gates, where the method from the table needs 9.

</details>

5. A friend circles six 1s that sit in a 2 by 3 rectangle. Why isn't that allowed, and what should they do?

<details><summary>Answer</summary>

Six isn't 1, 2, 4, 8, or 16, so no single AND fits it. Cover the six with two blocks of 4 that overlap. A block of 4 and a block of 2 would also be right, but the block of 2 can grow.

</details>

6. On a four-input map, the only 1s are rows 0000 and 1000. Do they touch? Write the circuit.

<details><summary>Answer</summary>

Yes. They are in the top and bottom rows of the same column, and the top wraps to the bottom. A changes, and the rest stay 0: Q = NOT B AND NOT C AND NOT D.

</details>

## Check yourself

1. What may a circle hold, and what shape and sizes may it be?
2. Which inputs does a circle's AND keep?
3. What kind of table can the map not shrink?

<details><summary>Answer</summary>

1. Only 1s, in a rectangle of 1, 2, 4, 8, or 16 cells, which may wrap around an edge.
2. The ones that stay the same across the whole circle.
3. One where no two 1s share a side, such as XOR.

</details>

## Try it outside the lesson

**One thing to do today:** draw the map for a rule from your own life with three inputs, such as when you may go outside. Circle it, write the circuit, and keep the page. In unit 5 the adder's carry turns out to be the judges' light.

**Worth keeping:** two 1s that touch differ in one input, so that input drops out.

## Where this goes next

- [Your first circuit in Logisim](../03-building-in-logisim/01-your-first-circuit.md), where you can build what you design here
- [Counting in binary](../04-counting-in-binary/01-why-two-digits.md)

## Sources and credits

The tables, examples, and problems are original to this lesson. See [Credits](../../../credits.md) for licenses.
