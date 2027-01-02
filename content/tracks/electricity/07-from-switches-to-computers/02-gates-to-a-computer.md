---
id: electricity.from-switches-to-computers.gates-to-a-computer
title: "From gates to a computer"
summary: "Trace how a clock, memory and arithmetic gates carry out a short program, one step at a time."
level: 4
tags: [electronics, computer-science]
track: electricity
unit: from-switches-to-computers
prerequisites: [electricity.from-switches-to-computers.signals-and-chips, logic-and-circuits.a-machine-that-adds.adding-two-bits, logic-and-circuits.remembering.loop-that-remembers, logic-and-circuits.counting-in-binary.why-two-digits]
sims: [adder-lab, latch-lab]
sources:
  - { title: "Wikipedia, Central processing unit", url: "https://en.wikipedia.org/wiki/Central_processing_unit", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Instruction cycle", url: "https://en.wikipedia.org/wiki/Instruction_cycle", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Clock signal", url: "https://en.wikipedia.org/wiki/Clock_signal", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 50
---

> **After this lesson you can:**
> - name what a processor needs besides arithmetic
> - say what a clock does
> - trace fetch, decode and execute through a short program

## From earlier lessons

- From [From switches to signals and chips](./01-signals-and-chips.md), unit 10: two bands with a gap between them let small wobbles do no harm.
- From [Adding two bits: the half adder](../../logic-and-circuits/05-a-machine-that-adds/01-adding-two-bits.md), unit 5 of Logic and circuits: the sum is XOR and the carry is AND.
- From [A loop that remembers](../../logic-and-circuits/06-remembering/01-a-loop-that-remembers.md), unit 6 of Logic and circuits: a loop lets a circuit's output depend on what happened before.
- From [Why two digits are enough](../../logic-and-circuits/04-counting-in-binary/01-why-two-digits.md), unit 4 of Logic and circuits: each extra bit doubles the number of patterns, and a pattern can stand for a number.

How many patterns can 3 bits make?

<details><summary>Answer</summary>

8.

</details>

## Start here

A recipe says: crack the eggs, whisk them, then cook them. Can you cook them before cracking them?

<details><summary>Answer</summary>

No. You already know this one: the steps happen one at a time, in order. A processor works the same way.

</details>

You can build a circuit that [adds two numbers](../../logic-and-circuits/05-a-machine-that-adds/index.md) and one that [remembers a bit](../../logic-and-circuits/06-remembering/index.md). What else would you need before a machine could add three numbers on its own?

## The common wrong idea

"A computer understands what you want."

It feels right because apps often seem to guess what you want.

A computer does one very small step, then the next, exactly as written. Ask for 2 − 7 when you meant 7 − 2, and you get −5. The cleverness is in the program people wrote and in the enormous number of steps each second.

## The idea

**A processor fetches an instruction, decodes it, carries it out, and repeats.**

A simple computer needs:

| Part | Job | Built from |
|---|---|---|
| **memory** | holds numbers and instructions | latches, which are small circuits that keep a 0 or a 1 |
| **arithmetic unit** | adds, compares | gates, such as the adder |
| **control** | picks which part acts | more gates |
| **clock** | a signal ticking on, off, on, off | a timing circuit |
| **inputs and outputs** | keys, screen, sensors | whatever connects to the world |

The **clock** keeps everyone in step: new values are stored on a tick, after the gates have had time to settle. A processor at 1 GHz ticks a billion times a second.

The processor repeats one loop:

1. **Fetch** the next instruction from memory.
2. **Decode** it: work out which instruction it is.
3. **Execute** it, then move on to the next.

The instructions themselves are stored as numbers in the same kind of memory as the data.

## Play with it

[![Adder lab simulation](../../../sims/adder-lab/preview.png)](../../../sims/adder-lab/index.html)

Open the sim: [Adder lab](../../../sims/adder-lab/index.html), the arithmetic part.

[![Latch lab simulation](../../../sims/latch-lab/preview.png)](../../../sims/latch-lab/index.html)

Open the sim: [Latch lab](../../../sims/latch-lab/index.html), the memory part.

Try this:
1. In the adder lab, pick **Four-bit adder** and make it add 3 and 2.
2. In the latch lab, pick the **SR latch**, the latch with a set switch and a reset switch. Set Q with S, then let go of S. What keeps the value?
3. Press **Power off and on** in the latch lab. Does the stored value survive? Does the adder store anything at all?

**Paper computer.** Draw one box marked **Total**, a coin as the **pointer**, and a column of numbered memory slips:

| Address | Contents |
|---|---|
| 1 | LOAD 5 |
| 2 | ADD 7 |
| 3 | ADD 4 |
| 4 | SHOW |
| 5 | STOP |

One clap is one tick. Fetch the slip under the coin, decode it, do it, then move the coin down.

## Worked example

Trace the program above.

| Tick | Instruction | Total after | Shown |
|---|---|---|---|
| 1 | LOAD 5 | 5 | |
| 2 | ADD 7 | 12 | |
| 3 | ADD 4 | 16 | |
| 4 | SHOW | 16 | 16 |
| 5 | STOP | 16 | |

Each tick is one full loop. On tick 1, fetch the slip at address 1, decode it as "load the number 5", execute it by putting 5 in Total, then move on to address 2.

LOAD replaces whatever was in Total. ADD sends Total and the number through the adder and stores the result back. Real processors take several ticks, or overlap several instructions. One tick each keeps the paper version simple.

## Your turn (faded example)

The program is: LOAD 9, ADD 6, ADD 6, SHOW, STOP.

1. After tick 1, Total is $\square$.
2. After tick 2, $\square$.
3. After tick 3, $\square$, and tick 4 shows $\square$.

<details><summary>Answer</summary>

9, then 15, then 21, and it shows 21.

</details>

## Say why

Why does a computer need a clock? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The gates take a little time to settle after an input changes.
- The clock lets each step start only after the last one has settled.

</details>

## Practice

1. Name the three steps of the loop.

<details><summary>Answer</summary>

Fetch, decode, execute.

</details>

2. In the program at the start, what happens if the slips at 3 and 4 are swapped?

<details><summary>Answer</summary>

SHOW happens before ADD 4, so it shows 12. Total still ends at 16. Order matters.

</details>

3. A processor ticks at 2 GHz. How many ticks happen in one millionth of a second?

<details><summary>Answer</summary>

2 GHz is 2,000,000,000 ticks each second. Divide by 1,000,000 to get 2,000 ticks.

</details>

4. Transfer. Add a new instruction, **JUMP 2**, which moves the pointer to address 2. Trace LOAD 0 at address 1, ADD 3 at address 2 and JUMP 2 at address 3 for seven ticks. What does it do, and what would you need to make it stop?

<details><summary>Answer</summary>

The ticks are: LOAD 0 (0), ADD 3 (3), JUMP, ADD 3 (6), JUMP, ADD 3 (9), JUMP. It is a [loop](../../coding/02-loops-and-patterns/index.md) that counts in threes forever. Stopping needs a jump that happens only if a condition holds, such as "jump back while Total is under 12". That comparison is done by gates, and it is where a machine starts to decide.

</details>

## Check yourself

1. What does the clock do?
2. Where are the instructions kept?
3. Which part does the adding?

<details><summary>Answer</summary>

1. It keeps the parts in step, so values are stored after they have settled.
2. In memory, as numbers.
3. The arithmetic unit, built from gates.

</details>

## Try it outside the lesson

**One thing to do today:** write a four-step program for a morning routine, and notice what happens if two steps swap places.

**Worth keeping:** a computer does one small step at a time, exactly as written.

## Where this goes next

- [Coding](../../coding/index.md), which writes the instructions
- [Robots](../../robots/index.md), where a program drives real motors and reads sensors
- [Logic and circuits](../../logic-and-circuits/index.md), to build the parts yourself

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
