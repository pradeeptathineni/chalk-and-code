---
id: logic-and-circuits.real-tools.datasheet-timing
title: "Timing on a datasheet"
summary: "Use a chip's setup, hold and delay times to work out whether a bit is caught and how fast a clock can tick."
level: 4
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: real-tools
prerequisites: [logic-and-circuits.real-tools.reading-a-datasheet, logic-and-circuits.keeping-time.clock-and-flip-flop, logic-and-circuits.keeping-time.register]
sims: [datasheet]
sources:
  - { title: "Wikipedia, Datasheet", url: "https://en.wikipedia.org/wiki/Datasheet", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Flip-flop (electronics): timing considerations", url: "https://en.wikipedia.org/wiki/Flip-flop_(electronics)#Timing_considerations", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Nexperia, 74HC574; 74HCT574 product data sheet", url: "https://assets.nexperia.com/documents/data-sheet/74HC_HCT574.pdf", license: "All rights reserved", use: reference }
  - { title: "Nexperia, 74HC161 product data sheet", url: "https://assets.nexperia.com/documents/data-sheet/74HC161.pdf", license: "All rights reserved", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 20
---

> **After this lesson you can:**
> - say what setup time, hold time and delay are
> - decide whether a sheet promises that a bit is caught
> - work out the fastest clock two parts can share

## From earlier lessons

- From [Reading a datasheet](./01-reading-a-datasheet.md), unit 14: a chip keeps its promises only inside the conditions on its datasheet.
- From [The clock and the flip-flop](../10-keeping-time/02-the-clock-and-the-flip-flop.md), unit 10: a flip-flop looks at D only on the tick.
- From [The register: holding a byte](../10-keeping-time/03-the-register.md), unit 10: a register takes its byte on a tick.

When must D be ready?

<details><summary>Answer</summary>

Before the tick.

</details>

## Start here

A bus leaves at 8:00 and it takes you 10 minutes to get to the stop. You leave home at 7:55. Will you catch it for sure?

<details><summary>Answer</summary>

No. You already know this one: you have to be there before it goes. A chip's inputs have to arrive early too.

</details>

A register takes its input when the clock rises. How early do you think the input must arrive?

## The common wrong idea

"The flip-flop takes whatever is there at the exact instant of the clock rise."

The diagrams draw the rise as a single instant, with no width.

A real flip-flop cannot do anything in no time at all. The input has to be steady a little before the rise and a little after it.

## The idea

**A part promises to catch a bit only if the bit holds still around the clock rise.**

Times on a sheet are in **ns**, a nanosecond, which is a billionth of a second.

- **Setup time**: how long the input must already be steady before the clock rises.
- **Hold time**: how long it must stay steady after the rise.
- **Delay**: how long after the rise the output may take to change.

Setup and hold are your part. Delay is the chip's part. If the input moves inside the setup and hold window, the sheet promises nothing.

These numbers also set the speed of a computer. When one register feeds another, the first needs its delay to put out the bit, and the second needs that bit steady for its setup time before the next rise. So the time between clock rises must be at least delay plus setup.

## Play with it

[![Datasheet simulation](../../../sims/datasheet/preview.png)](../../../sims/datasheet/index.html)

Open the sim: [Datasheet](../../../sims/datasheet/index.html)

Try this:
1. Press **Timing**. Read the setup time in the 4.5 V column. Now drag the first slider down slowly. At what number does the band turn pink?
2. Choose the 2 V supply. What happened to the delay and the setup time?
3. Go back to 4.5 V and choose the experiment with two parts. Drag the slider down until it stops working. What is the smallest time between rises that works?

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

## Say why

Why is there a fastest speed for a clock? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The first part takes time to change its output.
- The second needs it ready a while before the tick.

</details>

## Practice

1. A register on a 2 V supply gets its D input 40 ns before the clock rises. Promised or not?

<details><summary>Answer</summary>

Not promised. At 2 V the setup time is at least 60 ns, and 40 is less than 60. The same 40 ns would be plenty at 4.5 V, where the sheet asks for 12.

</details>

2. Stretch. The register on this sheet takes D at every clock rise. The registers in your machine take the bus only when their "in" line is 1. Name one way to get that from this chip.

<details><summary>Answer</summary>

Put a multiplexer in front of each D, as you did for the register bit: it hands the flip-flop its own Q when "in" is 0 and the bus when "in" is 1. Makers also sell registers with that built in, under a different part number.

</details>

## Check yourself

1. Which of setup, hold and delay are your job, and which is the chip's?
2. Two parts share a clock. Which two numbers do you add to find the shortest time between rises?

<details><summary>Answer</summary>

1. Setup and hold are yours: keep the input steady. Delay is the chip's: how long its output may take.
2. The first part's delay and the second part's setup time.

</details>

## Try it outside the lesson

**One thing to do today:** in the PDF for a 74HC574, find the setup time and say which supply voltage you read it for.

**Worth keeping:** the input must be early enough and stay long enough.

## Where this goes next

- [A logic analyzer: every wire, every tick](./02-a-logic-analyzer.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
