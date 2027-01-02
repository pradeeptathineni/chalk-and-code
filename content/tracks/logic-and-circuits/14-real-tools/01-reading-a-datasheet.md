---
id: logic-and-circuits.real-tools.reading-a-datasheet
title: "Reading a datasheet"
summary: "Find a chip's pins, what it does and its limits on a datasheet."
level: 4
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: real-tools
prerequisites: [logic-and-circuits.keeping-time.build-the-keeping-parts, logic-and-circuits.the-bus.one-sender, logic-and-circuits.gates-from-transistors.transistor-as-a-switch, logic-and-circuits.logic-gates.and-or-not]
sims: [datasheet]
sources:
  - { title: "Wikipedia, Datasheet", url: "https://en.wikipedia.org/wiki/Datasheet", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Nexperia, 74HC574; 74HCT574 product data sheet", url: "https://assets.nexperia.com/documents/data-sheet/74HC_HCT574.pdf", license: "All rights reserved", use: reference }
  - { title: "Nexperia, 74HC161 product data sheet", url: "https://assets.nexperia.com/documents/data-sheet/74HC161.pdf", license: "All rights reserved", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 15
---

> **After this lesson you can:**
> - find a pin, a row of the function table and a limit on a datasheet
> - say what a bar over a pin's name means
> - tell a working range from a never-exceed line

## From earlier lessons

- From [Build it: a latch, a flip-flop, a register bit and a counter](../10-keeping-time/05-build-the-keeping-parts.md), unit 10: build it once, test it, then use it as a block.
- From [The bus: one sender at a time](../12-the-bus/01-one-sender-at-a-time.md), unit 12: one part at a time may speak on a shared wire.
- From [The transistor as a switch](../07-gates-from-transistors/01-transistor-as-a-switch.md), unit 7: a transistor is a switch that a voltage opens or closes.
- From [AND, OR, and NOT gates](../02-logic-gates/01-and-or-not.md), unit 2: a truth table lists the output for every input.

What are gates made of?

<details><summary>Answer</summary>

Transistors.

</details>

## Start here

A box of pasta says: boil for 9 to 11 minutes. You boil it for 3 and it comes out crunchy. Did the pasta fail?

<details><summary>Answer</summary>

No. You already know this one: the maker promised good pasta if you did your part. A chip comes with promises like that too.

</details>

## The common wrong idea

"A chip either works or it is broken."

On the bench in this course every part worked the moment you wired it, so it is natural to think real parts do too.

A real chip works when its conditions are met. It needs the right voltage, and its inputs used the right way. Break a condition and a good chip can give a wrong answer. The conditions are not secret. The maker prints them.

## The idea

**A datasheet says what a chip promises, and what you must do to get it.**

A **datasheet** is a few pages the maker publishes for every chip. Most have the same four parts.

| Page | What it answers |
|---|---|
| Pins | Which leg of the chip is which? |
| What it does | For each setting of the inputs, what do the outputs do? |
| Limits | What voltage and temperature does it need? What must never be exceeded? |
| Timing | How long does it take? That page is the next lesson. |

The "what it does" page holds a **function table**: a truth table under a new name.

**A bar over a name.** A pin written with a bar over it acts when it is 0. The register on this lesson's sheet has a pin named OE with a bar, for "output enable". At 0 the outputs are on. At 1 they let go of their wires. That pin is how a real register obeys the one-sender rule of the bus.

## Play with it

[![Datasheet simulation](../../../sims/datasheet/preview.png)](../../../sims/datasheet/index.html)

Open the sim: [Datasheet](../../../sims/datasheet/index.html)

The sheet is for two parts you have built from gates: an eight-bit register and a four-bit counter. On the Pins page the chip is drawn from above. Tap a pin, or step through them.

Try this:
1. Press **Next pin** until you reach pin 11. What is it called, and when does the part act?
2. Find the pin with a bar over its name. What does the bar tell you?
3. Press **What it does**. OE is 1 and the clock rises. What do the outputs do?
4. Press **Limits**. Could this part run straight from a 9 V battery?
5. Press **Counter**, then **Pins**. Which pin loads a new value, and which pins must be 1 for it to count?

## Worked example

The register's clock rises while OE is at 0 and D3 is 1. What does Q3 show?

1. Open the function table and find the row with OE at 0 and the clock rising.
2. With D at 1 that row says Q is 1.
3. So Q3 shows 1.

Now OE goes to 1. The row for OE at 1 says the output lets go of its pin, so Q3 no longer drives its wire.

## Your turn (faded example)

The counter shows 0011. Its reset pin MR and its load pin PE both have bars, and both are at 1. Its two count pins, CEP and CET, are at 1. The clock rises.

1. The row that fits is the one where the part ___.
2. Q shows ___.

<details><summary>Answer</summary>

It counts up by one, so Q shows 0100.

</details>

## Say why

Why does a datasheet state conditions with its promises? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The transistors inside behave only within them.
- Outside them nothing is promised.

</details>

## Practice

1. On the register, which pin number is ground, and which is the positive supply?

<details><summary>Answer</summary>

Pin 10 is GND and pin 20 is VCC.

</details>

2. The counter's MR pin has a bar. You want the counter to count. What do you hold MR at, and why?

<details><summary>Answer</summary>

At 1. The bar means MR acts at 0, and its action is to reset the count to 0000. Held at 1 it stays out of the way.

</details>

3. In your machine, the program counter has two control lines, "PC in" and "PC count". Which pins of the counter on this sheet do those jobs?

<details><summary>Answer</summary>

PE does the job of "PC in": at 0, the next clock rise copies D into the count. CEP and CET do the job of "PC count": both at 1, the count goes up by one. PE has a bar, so a real control unit would have to send it 0 where yours sends 1.

</details>

## Check yourself

1. What does a bar over a pin's name mean?
2. What is a function table?

<details><summary>Answer</summary>

1. The pin acts when it is 0.
2. A table that says what the outputs do for each setting of the inputs.

</details>

## Try it outside the lesson

**One thing to do today:** search the web for "74HC574 datasheet" and open the PDF from a chip maker. Find the pin list. It is the real part this lesson's register is modeled on, and you can now read it.

**Worth keeping:** a chip keeps its promises only inside the conditions on its datasheet.

## Where this goes next

- [Timing on a datasheet](./01b-datasheet-timing.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
