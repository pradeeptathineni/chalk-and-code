---
id: logic-and-circuits.keeping-time.register
title: "The register: holding a byte"
summary: "Line up eight flip-flops on one clock, add an in signal, and hold one byte until the register is told to take a new one."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: keeping-time
prerequisites: [logic-and-circuits.keeping-time.clock-and-flip-flop, logic-and-circuits.choosing.multiplexer, logic-and-circuits.counting-in-binary.converting-numbers]
sims: [logic-parts]
sources:
  - { title: "Wikipedia, Hardware register", url: "https://en.wikipedia.org/wiki/Hardware_register", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Byte", url: "https://en.wikipedia.org/wiki/Byte", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 15
---

> **After this lesson you can:**
> - say what a register and a byte are
> - say what a register holds after any sequence of ticks, with its in signal on or off
> - read a byte as a number from 0 to 255

## From earlier lessons

- From [The clock and the flip-flop](./02-the-clock-and-the-flip-flop.md), unit 10: a flip-flop looks at D only on the tick.
- From [The multiplexer: picking one input](../09-choosing/01-the-multiplexer.md), unit 9: a multiplexer passes the input its select line names.
- From [Converting numbers](../04-counting-in-binary/02-converting-numbers.md), unit 4: a byte is eight places, each worth twice the one to its right.

When does a flip-flop take in D?

<details><summary>Answer</summary>

On the tick.

</details>

## Start here

You are adding up a shopping list in your head and someone starts reading out game scores. What do you do with the total so far?

You hold on to it and let the scores go past. Keeping a number means ignoring other numbers until you choose to take a new one.

A flip-flop takes whatever is on D at every tick. How does it let a tick go past?

## The common wrong idea

"A flip-flop remembers, so a row of flip-flops will keep a number for as long as it is needed."

There is some truth in it: a flip-flop does hold its bit between ticks.

But the clock never stops, and at every tick a flip-flop takes D again. If D has moved on to something else, the old bit is gone one tick later. Holding between ticks is not enough. A part that keeps a number must be able to sit through a tick unchanged.

## The idea

**A register holds one number until it is told to take a new one.**

A **register** is a row of flip-flops that share one clock, with one more wire called the **in signal**.

- A tick with the in signal on: the register takes the bits waiting at its input, all at once.
- A tick with the in signal off: the register keeps what it has. The input is ignored.

The in signal is a control wire, like subtract on the ALU. It carries no data. It says whether this tick counts for this register.

Inside, each flip-flop has a two-input multiplexer in front of its D. The in signal is the select. With in off, the multiplexer feeds the flip-flop its own Q, so at the tick it takes the value it already has. With in on, the multiplexer feeds it the input bit. Nothing new had to be invented.

The registers in this course's machine have eight flip-flops. Eight bits held together are called a **byte**. The places of a byte are 128, 64, 32, 16, 8, 4, 2 and 1, so a byte holds a number from 0 to 255. It is usually written in two groups of four: 0101 1010 is 64 + 16 + 8 + 2, which is 90.

## Play with it

[![Parts of a computer simulation](../../../sims/logic-parts/preview.png)](../../../sims/logic-parts/index.html?mode=register)

Open the sim: [The register](../../../sims/logic-parts/index.html?mode=register)

A byte waits at the input, in the top row. The register is the box below it. Tap an input bit to flip it. The buttons under the drawing do the same, and **T** and **I** work from a keyboard.

Try this:
1. The register holds 0 and the in signal is off. Press **Tick** three times. What does the register hold?
2. Turn on the **In signal** and press **Tick** once. What does it hold now?
3. Turn the in signal off. Change several input bits, then tick twice. Did the register change?
4. Make the input read 1111 0000. What number is that? Store it.
5. Store the number 3. Which input bits are 1?
6. With the in signal on, change an input bit but don't tick. Has the register changed?

## Worked example

A register holds 0000 0000. Follow it through five ticks.

| Tick | Input | In signal | Register after the tick | Why |
|---|---|---|---|---|
| 1 | 0101 1010 | off | 0000 0000 | in is off, so the input is ignored |
| 2 | 0101 1010 | on | 0101 1010 | in is on, so it takes the input |
| 3 | 1111 1111 | off | 0101 1010 | in is off, so it keeps its byte |
| 4 | 0000 0011 | off | 0101 1010 | still off |
| 5 | 0000 0011 | on | 0000 0011 | in is on, so it takes the input |

The register changed at ticks 2 and 5 only. Between them it held 90 while two other bytes went past its input.

## Your turn (faded example)

A register holds 0000 1001, which is 9. The input shows 0001 0000.

1. As a number, the input is ___.
2. A tick comes with the in signal off. The register holds ___.
3. The in signal turns on. Before the next tick, the register holds ___.
4. A tick comes. The register holds ___.
5. The input changes to 1111 1111 and the in signal turns off. After the next tick the register holds ___.

<details><summary>Answer</summary>

1. 16.
2. 9. In is off, so the tick changes nothing.
3. 9. The in signal by itself does nothing. It takes a tick.
4. 16. In is on at the tick, so the register takes the input.
5. 16. In is off, so the register keeps its byte.

</details>

## Say why

Why must a register feed itself its own output to keep a value? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A flip-flop loads again on every tick.
- The multiplexer gives it its own Q until the in signal is on.

</details>

## Practice

1. What number is the byte 0010 0101?

<details><summary>Answer</summary>

37. The 1s are in the 32s, 4s and 1s places: 32 + 4 + 1.

</details>

2. A register holds 7. The in signal is off for twenty ticks while the input changes at every one. What does the register hold at the end?

<details><summary>Answer</summary>

7. With the in signal off, no tick changes it.

</details>

3. What is the largest number a byte can hold, and what does that byte look like?

<details><summary>Answer</summary>

255, written 1111 1111. That is 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1.

</details>

4. The in signal is on and the input is steady at 12. The register holds 5. Nobody ticks the clock. What does the register hold?

<details><summary>Answer</summary>

5. A register changes only at a tick. The in signal says what the next tick will do, and until a tick comes nothing happens.

</details>

5. Stretch. The ALU's answer disappears when its inputs change. How could a register keep an answer for later?

<details><summary>Answer</summary>

Wire the ALU's answer to the register's input, turn the in signal on, and tick once. The register now holds the answer, and with the in signal off it keeps it whatever the ALU shows next.

</details>

## Check yourself

1. What is a byte?
2. What two things must happen for a register to take a new value?
3. What does a register do on a tick when its in signal is off?

<details><summary>Answer</summary>

1. Eight bits held together.
2. Its in signal is on, and the clock ticks.
3. It keeps what it has.

</details>

## Try it outside the lesson

**One thing to do today:** write your age as a byte, store it in the simulation, and check the number it shows.

**Worth keeping:** a register holds its byte until a tick finds its in signal on.

## Where this goes next

A register only keeps what it is given. The next lesson, [The counter](./04-the-counter.md), is a register that can also change its own number.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
