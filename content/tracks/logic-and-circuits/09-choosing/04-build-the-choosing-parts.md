---
id: logic-and-circuits.choosing.build-the-choosing-parts
title: "Build it: a multiplexer, a decoder and one bit of the ALU"
summary: "Put gates on a bench and wire them into a multiplexer, a two-bit decoder and one slice of the ALU, and let the bench test every input."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: choosing
prerequisites: [logic-and-circuits.choosing.alu, logic-and-circuits.a-machine-that-adds.full-adder, logic-and-circuits.choosing.multiplexer, logic-and-circuits.choosing.decoder]
sims: [gate-bench]
sources:
  - { title: "Wikipedia, Multiplexer", url: "https://en.wikipedia.org/wiki/Multiplexer", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Adder (electronics)", url: "https://en.wikipedia.org/wiki/Adder_(electronics)", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 25
---

> **After this lesson you can:**
> - wire a multiplexer and a two-bit decoder from NOT, AND and OR gates
> - wire one bit of the ALU from three XOR gates, two AND gates and an OR gate
> - read a failed test and find the wire that caused it

## From earlier lessons

- From [The ALU: one part that adds, subtracts and reports](./03-the-alu.md), unit 9: the ALU is always answering, and a control wire chooses the question.
- From [The full adder: adding a carry](../05-a-machine-that-adds/02-the-full-adder.md), unit 5: a full adder counts three bits and writes the count in binary.
- From [The multiplexer: picking one input](./01-the-multiplexer.md), unit 9: a multiplexer chooses and never changes what it chooses.
- From [The decoder: one line out of many](./02-the-decoder.md), unit 9: a decoder turns a number into one live wire.

How many outputs of a decoder with 2 inputs are on at once?

<details><summary>Answer</summary>

One.

</details>

## Start here

A recipe card for bread lists flour, water, salt and yeast, and six steps. You have read it three times. Could you say, right now, that you can bake bread?

Not yet. Reading a recipe and baking from it are different skills, and only the second one leaves you with a loaf.

The last three lessons gave you three recipes: the multiplexer, the decoder and the ALU. Which gate goes where, and which wire runs to which pin?

## The common wrong idea

"I understood the picture, so I could build the part."

A finished picture hides every choice that went into it. It shows a NOT gate before one AND gate and does not ask you which one. On an empty bench that question is yours, and a wire to the wrong AND gate gives a part that works for half its inputs.

Building is where you find out which half you had understood.

## The idea

**A part is built when every combination of its inputs gives the right outputs, and the only way to know is to try them all.**

The bench has numbered slots. You put one gate in a slot, then say where each of its pins gets its wire from: one of the part's inputs, or the output of another slot. Last, you say which slot each output of the part comes from.

**The multiplexer** takes four gates.

| Slot | Gate | Its pins come from |
|---|---|---|
| 1 | NOT | Select |
| 2 | AND | A, and slot 1 |
| 3 | AND | B, and Select |
| 4 | OR | slot 2, and slot 3 |

Out comes from slot 4. Slot 2 is A's door, open when Select is 0. Slot 3 is B's door, open when Select is 1.

**The decoder** for two bits takes six: a NOT gate for each input bit, then one AND gate for each line. Line 2 has the pattern 10, so its AND gate takes A1 as it is and A0 through its NOT gate.

**One bit of the ALU** takes six gates and does the work of one column of a sum.

| Slot | Gate | Its pins come from | What it makes |
|---|---|---|---|
| 1 | XOR | B, and Subtract | B, flipped when Subtract is 1 |
| 2 | XOR | A, and slot 1 | the sum of the two bits, without the carry |
| 3 | XOR | slot 2, and Carry in | Sum |
| 4 | AND | A, and slot 1 | a carry made by the two bits |
| 5 | AND | slot 2, and Carry in | a carry made by the carry coming in |
| 6 | OR | slot 4, and slot 5 | Carry out |

Slot 1 does subtraction's flipping; the carry in of 1 does the rest. An XOR gate with one pin at 0 passes its other pin unchanged, and with that pin at 1 it flips it. Every later slot uses slot 1 in place of B.

A slice is one bit wide. The ALU in this course's machine is eight of them in a row, each Carry out wired to the next Carry in. Build one and you have built them all.

When you press **Check my circuit**, the bench sets the inputs to every combination in turn: 8 for the multiplexer, 4 for the decoder, 16 for the slice. It stops at the first one that is wrong and tells you the inputs, the output, what it should be and what yours is.

## Play with it

[![Gate bench simulation](../../../sims/gate-bench/preview.png)](../../../sims/gate-bench/index.html?mode=choosing)

Open the sim: [Gate bench: the choosing parts](../../../sims/gate-bench/index.html?mode=choosing)

The part's inputs are on the left and its outputs on the right, with the slots between. The buttons under the picture work on the slot that is chosen: **Next slot** and **Previous slot** move the choice, **Put in** fills the slot, and each **Pin** button opens the list of places its wire can come from. The input buttons flip an input so you can watch your circuit work.

Try this:
1. Choose **A multiplexer**. Put a NOT gate in slot 1 and wire its pin from Select. Flip **Select**. What does the gate's output do?
2. Fill slots 2, 3 and 4 from the table above. Go on past slot 4 to the output Out and wire it from slot 4.
3. Set Select to 0 and flip **A**, then **B**. Which one does Out follow?
4. Press **Check my circuit**. How many combinations did it try?
5. Now break it. Change slot 2's second pin so it comes from Select, and check again. Which combination does the bench name?
6. Mend it, then choose **A decoder for two bits** and build it without a table. The goal line says what it must do.
7. Choose **One bit of the ALU** and build it from the table. Set A to 1 and B to 1 and read Sum and Carry out. Then turn Subtract on.
8. When all three say "built", press **Keep these circuits**.

## Worked example

A learner builds the multiplexer and the bench says: "With Select 0, A 0, B 1, Out should be 0 and yours is 1." Find the wire.

| Step | What you ask | What you find |
|---|---|---|
| 1 | Which input should Out copy here? | Select is 0, so A. A is 0, so Out should be 0. |
| 2 | Out is 1. Which door let a 1 through? | A is 0, so A's door gave 0. The 1 came through B's door, slot 3. |
| 3 | Should B's door be open? | No. It should open only when Select is 1. |
| 4 | What is slot 3's second pin wired from? | From slot 1, the NOT gate. It should come from Select. |
| 5 | Change that one wire and check again. | "All 8 combinations of inputs give the right outputs." |

Both doors were wired to NOT Select, so both opened together. The test message named the inputs, and the inputs pointed at the door.

## Your turn (faded example)

A decoder on the bench fails with: "With A1 0, A0 1, Line 1 should be 1 and yours is 0."

1. A1 0 and A0 1 read as the number ___.
2. So the only line that should be 1 is Line ___.
3. That line's AND gate needs NOT ___ and ___ as it is.
4. If the gate was wired right, the fault may be at the output: Line 1 may be wired from the slot that makes Line ___.
5. With two outputs swapped, the lines that are still right are Line ___ and Line ___.

<details><summary>Answer</summary>

1. 1.
2. Line 1.
3. NOT A1, and A0.
4. Line 2. Its pattern is 10, the same two bits in the other order, so the two are easy to cross.
5. Line 0 and Line 3.

</details>

## Say why

Why isn't a part built until every input has been tried? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- It can be right on most inputs and wrong on one.
- Only trying them all shows it.

</details>

## Practice

1. In the multiplexer, what is the NOT gate for?

<details><summary>Answer</summary>

It turns Select into NOT Select for A's door, so that A's door is open exactly when B's door is shut.

</details>

2. A two-bit decoder is built with only one NOT gate, on A1. Which lines can still be made correctly?

<details><summary>Answer</summary>

Line 1 and Line 3. Line 1 needs NOT A1 and A0. Line 3 needs A1 and A0. Lines 0 and 2 both need NOT A0, which is missing.

</details>

3. In the ALU slice, A is 1, B is 1, Carry in is 0 and Subtract is 0. Give the output of each of the six slots.

<details><summary>Answer</summary>

Slot 1 gives 1 (B unchanged). Slot 2 gives 0 (1 XOR 1). Slot 3 gives 0, so Sum is 0. Slot 4 gives 1 (A AND slot 1). Slot 5 gives 0. Slot 6 gives 1, so Carry out is 1. One and one is 10 in binary.

</details>

4. The same slice, same inputs, with Subtract turned on. What are Sum and Carry out?

<details><summary>Answer</summary>

Sum 1, Carry out 0. Slot 1 now gives 0, the flipped B. Slot 2 gives 1, slot 3 gives 1, and both AND gates give 0.

</details>

5. Stretch. A learner wires slot 4 of the slice from A and B, not from A and slot 1. The bench passes every test with Subtract at 0 and fails some with Subtract at 1. Why?

<details><summary>Answer</summary>

With Subtract at 0, slot 1 passes B unchanged, so B and slot 1 are the same value and the mistake cannot show. With Subtract at 1 they are opposite, and the carry is worked out from the wrong bit. A test that never turns Subtract on would have passed a broken part.

</details>

## Check yourself

1. How many gates does the multiplexer take, and of which kinds?
2. In the ALU slice, what does the first XOR gate do?
3. Why does the bench try every combination of inputs?

<details><summary>Answer</summary>

1. Four: one NOT, two AND and one OR.
2. It flips B when Subtract is 1 and passes it unchanged when Subtract is 0.
3. A wrong wire can leave a part working for some inputs. Only trying all of them shows it is right for all.

</details>

## Try it outside the lesson

**One thing to do today:** start the multiplexer again and build it with no table in front of you.

**Worth keeping:** a part is built when every input has been tried.

## Where this goes next

An answer that vanishes when the inputs change is no use to a program. The next unit, Remembering and keeping time, has the parts that catch a value and hold it. At the end of it the bench hands you your multiplexer as a single block.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
