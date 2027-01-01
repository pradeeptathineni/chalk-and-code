---
id: logic-and-circuits.real-tools.reading-a-datasheet
title: "Reading a datasheet"
summary: "Find a chip's pins, what it does, its limits and its timing on a datasheet, and use two of its numbers to work out how fast a clock can tick."
level: 4
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: real-tools
prerequisites: [logic-and-circuits.keeping-time.build-the-keeping-parts, logic-and-circuits.the-bus.one-sender]
sims: [datasheet]
sources:
  - { title: "Wikipedia, Datasheet", url: "https://en.wikipedia.org/wiki/Datasheet", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Flip-flop (electronics): timing considerations", url: "https://en.wikipedia.org/wiki/Flip-flop_(electronics)#Timing_considerations", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Nexperia, 74HC574; 74HCT574 product data sheet", url: "https://assets.nexperia.com/documents/data-sheet/74HC_HCT574.pdf", license: "All rights reserved", use: reference }
  - { title: "Nexperia, 74HC161 product data sheet", url: "https://assets.nexperia.com/documents/data-sheet/74HC161.pdf", license: "All rights reserved", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 25
---

> **After this lesson you can:**
> - find a pin, a row of the function table, a limit and a timing number on a datasheet
> - say what setup time and hold time ask of you
> - work out the fastest clock two parts can share from two numbers on the sheet

## Start here

A box of pasta says: boil for 9 to 11 minutes. You boil it for 3 and it comes out crunchy. Did the pasta fail?

No. The maker promised good pasta if you did your part. You didn't do your part, so the promise was off.

A chip comes with promises like that. Where are they written down, and what is your part?

## The common wrong idea

"A chip either works or it is broken."

On the bench in this course every part worked the moment you wired it, so it is natural to think real parts do too.

A real chip works when its conditions are met. It needs the right voltage. It needs its inputs to arrive in time. Break a condition and a good chip gives a wrong answer, sometimes only once in a thousand ticks. The conditions are not secret. The maker prints them.

## The idea

**A datasheet says what a chip promises, and what you must do to get it.**

A **datasheet** is a few pages the maker publishes for every chip. Most have the same four parts.

| Page | What it answers |
|---|---|
| Pins | Which leg of the chip is which? |
| What it does | For each setting of the inputs, what do the outputs do? This is a truth table with a new name: a function table. |
| Limits | What voltage and temperature does it need? What must never be exceeded? |
| Timing | How long does it take, and how early must its inputs arrive? |

Two things on a sheet look odd the first time.

**A bar over a name.** A pin written with a bar over it acts when it is 0. The register on this lesson's sheet has a pin named OE with a bar, for "output enable". At 0 the outputs are on. At 1 they let go of their wires. That pin is how a real register obeys the one-sender rule of the bus.

**Times in ns.** A nanosecond, written **ns**, is a billionth of a second. Chips are fast, so their sheets count in these.

The timing page is where the pasta rule lives. A flip-flop takes its input at the rise of the clock, but it cannot do that in no time at all.

- **Setup time**: how long the input must already be steady before the clock rises.
- **Hold time**: how long it must stay steady after the rise.
- **Delay**: how long after the rise the output may take to change.

Setup and hold are your part. Delay is the chip's part. If the input moves inside the setup and hold window, the sheet promises nothing.

Those numbers also set the speed of a whole computer. When one register feeds another, the first needs its delay to put out the bit, and the second needs that bit steady for its setup time before the next rise. So the time between clock rises must be at least delay plus setup. That sum is why a clock cannot be made as fast as you like.

## Play with it

[![Datasheet simulation](../../../sims/datasheet/preview.png)](../../../sims/datasheet/index.html)

Open the sim: [Datasheet](../../../sims/datasheet/index.html)

The sheet is for two parts you have built from gates: an eight-bit register and a four-bit counter. On the Pins page the chip is drawn from above. Tap a pin, or step through them.

Try this:
1. Press **Next pin** until you reach pin 11. What is it called, and when does the part act?
2. Find the pin with a bar over its name. What does the bar tell you?
3. Press **What it does**. OE is 1 and the clock rises. What do the outputs do?
4. Press **Limits**. Could this part run straight from a 9 V battery?
5. Press **Timing**. Read the setup time in the 4.5 V column. Now drag the first slider down slowly. At what number does the band turn pink?
6. Choose the 2 V supply. What happened to the delay and the setup time?
7. Go back to 4.5 V and choose the experiment with two parts. Drag the slider down until it stops working. What is the smallest time between rises that works?
8. Press **Counter**, then **Pins**. Which pin loads a new value, and which pins must be 1 for it to count?

## Worked example

A register runs on 4.5 V. Its D input settles 8 ns before the clock rises. Is the bit promised? Then: two of these registers in a row share a clock. How fast may it tick?

| Step | What happens | Result |
|---|---|---|
| 1 | Find the setup row and the 4.5 V column | at least 12 ns |
| 2 | Compare with what D was given | 8 ns is less than 12 ns |
| 3 | Decide | Not promised. The flip-flop may take the old bit or the new one |
| 4 | For two in a row, read the delay at 4.5 V | at most 30 ns |
| 5 | Add the setup time of the second register | 30 + 12 = 42 ns between rises |
| 6 | Turn that into a rate: 1,000 divided by 42 | about 24 MHz, which is 24 million ticks each second |

Step 6 works because 1,000 ns is a millionth of a second. A gap of 1,000 ns would be 1 million ticks a second, or 1 MHz.

## Your turn (faded example)

Two counters in a row share a clock, on a 6 V supply.

1. The counter's delay at 6 V is ___ ns.
2. Its setup time for D at 6 V is ___ ns.
3. The time between rises must be at least ___ ns.
4. 1,000 divided by that is about ___ MHz.

<details><summary>Answer</summary>

1. 32.
2. 14.
3. 46, because 32 + 14 = 46.
4. About 22 MHz.

</details>

## Practice

1. On the register, which pin number is ground, and which is the positive supply?

<details><summary>Answer</summary>

Pin 10 is GND and pin 20 is VCC. On chips of this kind, ground is the last pin of the first side and the supply is the last pin of all.

</details>

2. The counter's MR pin has a bar. You want the counter to count. What do you hold MR at, and why?

<details><summary>Answer</summary>

At 1. The bar means MR acts at 0, and its action is to reset the count to 0000. Held at 1 it stays out of the way.

</details>

3. A register on a 2 V supply gets its D input 40 ns before the clock rises. Promised or not?

<details><summary>Answer</summary>

Not promised. At 2 V the setup time is at least 60 ns, and 40 is less than 60. The same 40 ns would be plenty at 4.5 V, where the sheet asks for 12.

</details>

4. In your machine, the program counter has two control lines, "PC in" and "PC count". Which pins of the counter on this sheet do those jobs?

<details><summary>Answer</summary>

PE does the job of "PC in": at 0, the next clock rise copies D into the count. CEP and CET do the job of "PC count": both at 1, the count goes up by one. PE has a bar, so a real control unit would have to send it 0 where yours sends 1.

</details>

5. Stretch. The register on this sheet takes D at every clock rise. The registers in your machine take the bus only when their "in" line is 1. Name one way to get that from this chip.

<details><summary>Answer</summary>

Put a multiplexer in front of each D, as you did for the register bit: it hands the flip-flop its own Q when "in" is 0 and the bus when "in" is 1. Makers also sell registers with that built in, under a different part number. Reading sheets is how you choose between them.

</details>

## Check yourself

1. What does a bar over a pin's name mean?
2. Which of setup, hold and delay are your job, and which is the chip's?
3. Two parts share a clock. Which two numbers do you add to find the shortest time between rises?

<details><summary>Answer</summary>

1. The pin acts when it is 0.
2. Setup and hold are yours: keep the input steady. Delay is the chip's: how long its output may take.
3. The first part's delay and the second part's setup time.

</details>

## Try it outside the lesson

**One thing to do today:** search the web for "74HC574 datasheet" and open the PDF from any chip maker. Find the pin list and the setup time. It is the real part this lesson's register is modeled on, and you can now read it.

**Worth keeping:** a chip keeps its promises only inside the conditions on its datasheet.

## Where this goes next

- [A logic analyzer: every wire, every tick](./02-a-logic-analyzer.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
