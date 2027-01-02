---
id: logic-and-circuits.real-tools.describe-a-circuit-in-text
title: "Describe a circuit in text"
summary: "Write a NAND gate, a multiplexer, a decoder and one bit of the ALU in Verilog, the language chips are designed in, and let a tool check them and count their gates."
level: 4
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: real-tools
prerequisites: [logic-and-circuits.choosing.build-the-choosing-parts, logic-and-circuits.a-machine-that-adds.full-adder, logic-and-circuits.logic-gates.nand-nor-xor, logic-and-circuits.the-bus.one-sender]
sims: [verilog-bench]
sources:
  - { title: "Wikipedia, Hardware description language", url: "https://en.wikipedia.org/wiki/Hardware_description_language", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Verilog", url: "https://en.wikipedia.org/wiki/Verilog", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Icarus Verilog, documentation", url: "https://steveicarus.github.io/iverilog/", license: "GPL-2.0-or-later", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - read and write a small part as a Verilog module with assign lines
> - say why the order of assign lines does not matter
> - turn a line of Verilog into the gates it stands for, and back

## From earlier lessons

- From [Build it: a multiplexer, a decoder and one bit of the ALU](../09-choosing/04-build-the-choosing-parts.md), unit 9: a part is built when every input has been tried.
- From [The full adder: adding a carry](../05-a-machine-that-adds/02-the-full-adder.md), unit 5: a full adder counts three bits and writes the count in binary.
- From [NAND, NOR, and XOR](../02-logic-gates/03-nand-nor-xor.md), unit 2: XOR gives 1 when two inputs differ.
- From [The bus: one sender at a time](../12-the-bus/01-one-sender-at-a-time.md), unit 12: one part at a time may speak on a shared wire.

Which gate gives the sum bit of two bits?

<details><summary>Answer</summary>

XOR.

</details>

## Start here

On the phone, you ask a friend to draw a square with a dot in the middle. Can words alone get it drawn?

<details><summary>Answer</summary>

Yes. You already know this one: words can describe a picture well enough to make it. This lesson does that with circuits.

</details>

You built a multiplexer on the gate bench: four gates and eight wires. A friend is on the phone and wants to build the same one. You can't send the picture. What do you say?

Something like: "Out is A and not Select, or B and Select."

That one sentence holds the whole circuit. Your friend could build it from the sentence alone. Could a machine?

## The common wrong idea

"Verilog, a way of writing a circuit as text, looks like a program, so its lines run one after another, top to bottom."

The machine you built runs its instructions in order, and this text has lines and semicolons, so it looks like the same kind of thing.

It is a different kind of thing. A program is a list of steps that happen in time. This text is a description of a circuit that sits there, with every wire carrying its value all the time. Each line names one wire and says what feeds it. Put the lines in any order and you have described the same circuit, the way a list of the wires in a drawing can be read in any order.

## The idea

**A hardware description language describes gates and wires as text, and a tool builds the circuit from it.**

Engineers stopped drawing chips gate by gate long ago. A phone's processor has billions of transistors, and nobody could draw that. They write the circuit as text in a **hardware description language**. The most used one is called **Verilog**. Tools then do two jobs with the text. One tool runs it and checks what it does, before anything is built. Another turns it into real gates and wires.

Here is your sentence about the multiplexer, in Verilog.

```text
module mux(
  input sel, a, b,
  output y
);
  assign y = (a & ~sel)
           | (b & sel);
endmodule
```

A **module** is one part, like a block on the gate bench. Its first lines list its pins: three inputs and one output. Everything up to `endmodule` is inside the block.

An `assign` line says what a wire always carries. The marks on the right side are the gates you know.

| Mark | Gate | Example |
|---|---|---|
| `~` | NOT | `~a` |
| `&` | AND | `a & b` |
| `\|` | OR | `a \| b` |
| `^` | XOR | `a ^ b` |

`~` is worked out first, then `&`, then `^`, then `|`. Parentheses group things, as in arithmetic. Count the marks in the multiplexer's line: one `~`, two `&`, one `|`. That is the one NOT, two AND and one OR you placed on the bench.

A wire inside the part, one that is neither an input nor an output, is declared with the word `wire` and then given its own `assign` line.

Two rules catch most mistakes. Every `assign` line ends with a semicolon, and it may run over two lines of the page before it gets there. And a wire has one sender. This bench refuses two `assign` lines for the same wire, for the same reason two parts may not send on the bus at once. A real simulator may let the two lines through, and then shows the wire as x, its mark for "unknown", whenever the two senders disagree.

## Play with it

[![Verilog bench simulation](../../../sims/verilog-bench/preview.png)](../../../sims/verilog-bench/index.html?mode=wires)

Open the sim: [Verilog bench](../../../sims/verilog-bench/index.html?mode=wires)

Type in the box. The check tries every combination of inputs and draws the truth table. What you write here is real Verilog: the same text runs unchanged in the simulators engineers use.

Try this:
1. The box holds an AND gate. Press **Check my part** without changing it. Which row does the check name, and why is it wrong for a NAND?
2. Change one line so the part is a NAND gate, and check again.
3. Press **A multiplexer**. Replace the 0 with the right side from this lesson and check it. What does "As gates" say?
4. Press **A decoder for two bits**. One line is written. Add the other three and check.
5. Move your last line up to be the first assign line. Check again. Did anything change?
6. Delete one semicolon. What does the bench say, and which line does it name? Put it back.
7. Press **One bit of the ALU**. The wire bx is made for you. Write sum and cout from a, bx and cin.

## Worked example

Write the decoder's line 2 from its truth table. Line 2 is 1 only when a1 is 1 and a0 is 0.

| Step | What happens | Result |
|---|---|---|
| 1 | Say the row in words | "a1 is 1 and a0 is 0" |
| 2 | "a0 is 0" is the same as "not a0 is 1" | "a1 and not a0" |
| 3 | Swap the words for marks | `a1 & ~a0` |
| 4 | Name the wire it feeds | `assign line2 = a1 & ~a0;` |
| 5 | Count the gates | one NOT and one AND |

Step 2 is the step that matters. An AND gate asks for 1s, so any input that should be 0 goes through a NOT first.

## Your turn (faded example)

Write the full adder's two outputs. The sum is 1 when an odd number of a, b and cin are 1. The carry is 1 when at least two of them are.

1. "An odd number of 1s" is what the ___ gate works out.
2. So: `assign sum = a ___ b ___ cin;`
3. One way to get a carry is for a and b both to be 1: `a ___ b`.
4. The other is for cin to be 1 while exactly one of a and b is: `cin & (a ___ b)`.
5. Either way gives a carry, so the two are joined with ___.

<details><summary>Answer</summary>

1. XOR.
2. `assign sum = a ^ b ^ cin;`
3. `a & b`.
4. `cin & (a ^ b)`.
5. `|`, giving `assign cout = (a & b) | (cin & (a ^ b));`

</details>

## Say why

Why doesn't the order of assign lines matter? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each line names a wire and what always feeds it.
- It is a description of wiring, not steps to run.

</details>

## Practice

1. Which gate does `assign y = a ^ b;` describe?

<details><summary>Answer</summary>

An XOR gate: y is 1 when exactly one of a and b is 1.

</details>

2. How many gates, and of what kinds, does `assign y = ~a & ~b;` stand for?

<details><summary>Answer</summary>

Three: two NOT gates and one AND gate. Each mark is one gate.

</details>

3. With a at 1, b at 0 and c at 0, what is `a | b & c`?

<details><summary>Answer</summary>

1. The `&` is worked out first: b & c is 0. Then a | 0 is 1.

</details>

4. A module has these two lines. What does this bench say, and why?

```text
assign y = a;
assign y = b;
```

<details><summary>Answer</summary>

It refuses the second line, because y already has a sender. If a were 1 and b were 0, the wire would be driven both ways at once, like two parts sending on the bus. A real simulator may accept the text and show y as x, for unknown, in that case.

</details>

5. Stretch. Verilog has a mark for choosing: `sel ? b : a` means "b if sel is 1, otherwise a". Write the multiplexer with it, check it on the bench, and read "As gates".

<details><summary>Answer</summary>

`assign y = sel ? b : a;` passes every row. The bench counts it as 1 multiplexer. The four-gate line and this one describe the same part at two levels: one names the gates, the other names what the part is for.

</details>

## Check yourself

1. What is a module?
2. What does an assign line say?
3. Does the order of the assign lines matter? Why?

<details><summary>Answer</summary>

1. One part, with its inputs and outputs listed at the top.
2. What one wire always carries, worked out from other wires.
3. No. Each line describes a wire that is always there. They are not steps that run in turn.

</details>

## Try it outside the lesson

**One thing to do today:** pick any gate circuit from an earlier unit, such as the half adder, and write it as a module on paper. Count its marks and check the count against the gates in the drawing.

**Worth keeping:** a line of Verilog is a wire and the gates that feed it, written down.

Keep it: Keep my Verilog, under the box, puts every part you wrote in your bright notebook, and they are back in the box the next time you open this lesson.

## Where this goes next

- [A flip-flop in one line](./04-a-flip-flop-in-one-line.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
