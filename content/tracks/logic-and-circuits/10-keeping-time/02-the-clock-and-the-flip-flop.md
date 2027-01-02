---
id: logic-and-circuits.keeping-time.clock-and-flip-flop
title: "The clock and the flip-flop"
summary: "Use a clock wire to give a whole circuit one shared moment, and a flip-flop to take a bit at that moment and at no other time."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: keeping-time
prerequisites: [logic-and-circuits.keeping-time.d-latch, logic-and-circuits.a-machine-that-adds.four-bit-adder]
sims: [logic-parts]
sources:
  - { title: "Wikipedia, Flip-flop (electronics)", url: "https://en.wikipedia.org/wiki/Flip-flop_(electronics)", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Clock signal", url: "https://en.wikipedia.org/wiki/Clock_signal", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 15
---

> **After this lesson you can:**
> - say what a clock wire does
> - say what a flip-flop holds after any number of ticks
> - read a timing diagram of clock, D and Q

## From earlier lessons

- From [The D latch: what to store, and when](./01-the-d-latch.md), unit 10: D says what, store says when.
- From [Adding four bits: a row of full adders](../05-a-machine-that-adds/03-adding-four-bits.md), unit 5: carries take time to pass along the row.

While store is 1, what does a D latch's Q do?

<details><summary>Answer</summary>

It follows D.

</details>

## Start here

A group is about to sing together. The leader raises a hand and brings it down. When does everyone start?

On the beat. Nobody starts when they feel ready. One shared signal gives the whole group the same moment.

A computer has thousands of parts that must change together. What is its beat?

## The common wrong idea

"A memory part should take a new value as soon as one arrives."

Faster seems better, and the D latch with store at 1 does exactly that.

But signals in a circuit don't all arrive together. The carry in an adder ripples from column to column, so for a short time the answer wires show a half-finished sum. A part that takes values the moment they arrive would store the wrong one. It is better to wait until everything has settled, then take it all at one agreed moment.

## The idea

**A flip-flop takes its input only at the moment the clock goes from 0 to 1.**

A **clock** is a wire that goes 0, 1, 0, 1 without stopping, like a beat. One change from 0 up to 1 is called a tick. The same clock wire runs to every memory part in the machine.

A **flip-flop** is a memory part for one bit. It has an input D, an output Q and a clock input. It behaves like this:

- At the moment the clock rises from 0 to 1, Q takes the value D has right then.
- At every other time Q holds. The clock sitting at 1 does nothing. The clock falling back to 0 does nothing. D can change as it likes.

That is the difference from the D latch. A latch is open for as long as store is 1. A flip-flop is open for an instant.

Inside, a flip-flop is two D latches in a row with opposite store wires. While the clock is 0 the first latch follows D and the second is shut. When the clock rises, the first one shuts, keeping what D was, and the second one opens and shows it. No moment exists when both are open, so D never reaches Q directly.

Engineers draw wires against time in a picture called a **timing diagram**. Each wire gets a row. The line is high when the wire is 1 and low when it is 0, and time runs from left to right. To read one, find each place where the clock steps up, look at D just there, and Q takes that value.

## Play with it

[![Parts of a computer simulation](../../../sims/logic-parts/preview.png)](../../../sims/logic-parts/index.html?mode=flipflop)

Open the sim: [The flip-flop](../../../sims/logic-parts/index.html?mode=flipflop)

D and the clock are on the left. Under the flip-flop, a timing diagram draws the clock, D and Q as you go. A faint upright line marks every tick.

Try this:
1. D is 1 and Q is 0. Press **Clock** once so it reads 1. What happens to Q?
2. Leave the clock at 1 and flip **D** to 0. Does Q change?
3. Press **Clock** again so it drops to 0. Does Q change?
4. Press **Tick**. It raises the clock and drops it again. What is Q now?
5. Flip D to 1 and back to 0 without ticking. Find that bump in the D row of the diagram. Did it reach Q?
6. Press **Start over**, then make Q read 1, 0, 1 on three ticks in a row.

## Worked example

Q starts at 0. Read this sequence the way the timing diagram shows it.

| Moment | What changes | Clock | D | Q | Why |
|---|---|---|---|---|---|
| 1 | D goes to 1 | 0 | 1 | 0 | no tick yet |
| 2 | clock rises | 1 | 1 | 1 | a tick: Q takes D |
| 3 | D goes to 0 | 1 | 0 | 1 | the clock is high, but the moment has passed |
| 4 | clock falls | 0 | 0 | 1 | falling does nothing |
| 5 | clock rises | 1 | 0 | 0 | a tick: Q takes D |

Q changed twice, at moments 2 and 5, and both were ticks.

## Your turn (faded example)

Q starts at 0 and D is 0. The clock is at 0.

1. The clock rises. Q is ___.
2. D goes to 1 while the clock is high. Q is ___.
3. The clock falls. Q is ___.
4. The clock rises. Q is ___, because ___.
5. D goes to 0. Q is ___ until ___.

<details><summary>Answer</summary>

1. 0. It took D, which was 0.
2. 0. The moment has passed.
3. 0. Falling does nothing.
4. 1, because D was 1 at the moment the clock rose.
5. 1 until the next tick.

</details>

## Say why

Why take D only at the tick? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Signals settle at different times.
- By the tick they have all arrived, and changes between ticks are ignored.

</details>

## Practice

1. D is 1 for a whole second, and the clock doesn't tick in that second. Does Q become 1?

<details><summary>Answer</summary>

No. Without a tick the flip-flop takes nothing, however long D waits.

</details>

2. D is 0 at one tick and 1 at the next. Between the ticks it wobbles five times. What does Q show after each tick?

<details><summary>Answer</summary>

0 after the first tick and 1 after the second. The wobbles between ticks never reach Q.

</details>

3. In a timing diagram the clock row steps up four times. What is the largest number of times Q can change?

<details><summary>Answer</summary>

Four. Q can change only at a tick, and it changes only if D is different from Q at that tick.

</details>

4. An adder takes a short time to finish its carries. Why does a flip-flop on its output still store the right answer?

<details><summary>Answer</summary>

Because it only looks at the tick. If the ticks are far enough apart for the carries to finish, the answer wires have settled by the time the clock rises, and the half-finished values in between are never taken.

</details>

5. Stretch. The machine at the end of this course remembers its carry flag and its zero flag between steps. What two parts hold them, and when do they change?

<details><summary>Answer</summary>

Two flip-flops, one for each flag. Each takes its flag wire from the ALU at a tick. This is the "small memory of its own" that the flags lesson promised.

</details>

## Check yourself

1. What is a tick?
2. When does a flip-flop take D?
3. The clock is sitting at 1 and D changes. What does Q do?

<details><summary>Answer</summary>

1. The clock going from 0 up to 1.
2. At a tick, and at no other time.
3. Nothing. It holds.

</details>

## Try it outside the lesson

**One thing to do today:** plan six ticks on paper, with the D value for each, and write the Q row you expect. Then run them in the simulation and compare its timing diagram.

**Worth keeping:** a flip-flop looks at D only on the tick.

## Where this goes next

One flip-flop holds one bit. The next lesson, [The register](./03-the-register.md), puts eight side by side to hold a whole number.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
