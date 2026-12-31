---
id: logic-and-circuits.keeping-time.counter
title: "The counter: a register that counts"
summary: "Feed a register its own value plus one, so it counts ticks, and keep its in signal so it can still be given a new number."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: keeping-time
prerequisites: [logic-and-circuits.keeping-time.register]
sims: [logic-parts]
sources:
  - { title: "Wikipedia, Counter (digital)", url: "https://en.wikipedia.org/wiki/Counter_(digital)", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 15
---

> **After this lesson you can:**
> - say what a counter holds after any number of ticks
> - say what its count signal and its in signal do, and which wins
> - say what happens when a counter passes its largest value

## Start here

You are reading a book and your bookmark is at page 5. You read one page. Where does the bookmark go? Later a friend says "the good part starts on page 9". Where does it go now?

Page 6, and then page 9. You already know this one. A bookmark does two things: it moves on by one, and now and then it is moved to somewhere else.

What part of a computer keeps its place like that?

## The common wrong idea

"Counting needs a part that is nothing like the ones so far."

It feels right because a register only keeps what it is handed, and nothing you have built changes its own number.

But "one more than the number I hold" is an addition, and you have an adder. Wire a register's output into an adder that adds 1, and wire the adder's answer back to the register's input. At each tick the register takes its own value plus one. Counting is a register in a loop with an adder.

## The idea

**A counter is a register that goes up by one on a tick, and can still be given a new number.**

A **counter** holds a number, like a register. It has two control wires:

- The **count signal**. A tick with count on: the number goes up by one.
- The in signal. A tick with in on: the counter takes the number waiting at its input, as a register does.

If both are on at the same tick, in wins. If both are off, the counter keeps its number.

| Count | In | At the tick the counter |
|---|---|---|
| off | off | keeps its number |
| on | off | goes up by one |
| off | on | takes the input |
| on | on | takes the input |

The counter in this lesson has four bits, so it counts 0 to 15. One more tick after 15 takes it round to 0, the same ring of sixteen you met with the adder: the carry out of the top bit has nowhere to go.

Why keep the in signal at all? A counter that can only count walks through 0, 1, 2, 3 for ever. A counter that can be given a number can be sent somewhere else and carry on from there. The machine at the end of this course keeps its place in a program with a counter, and a jump is nothing more than giving that counter a new number.

## Play with it

[![Parts of a computer simulation](../../../sims/logic-parts/preview.png)](../../../sims/logic-parts/index.html?mode=counter)

Open the sim: [The counter](../../../sims/logic-parts/index.html?mode=counter)

The counter is the box in the middle. Four bits wait at its input above. **T** ticks the clock, **C** flips the count signal and **I** flips the in signal, or use the buttons.

Try this:
1. The counter holds 0 and count is on. Press **Tick** five times. What does it hold?
2. Turn the **Count signal** off and tick twice. What happens?
3. The input reads 9. Turn the **In signal** on and tick once. What does the counter hold?
4. Turn in off and count on, and tick twice. Where does the count carry on from?
5. Keep ticking until the counter passes 15. What comes next?
6. Turn both signals on, set the input to 3, and tick. Which signal won?

## Worked example

A counter holds 0. The input shows 12 the whole time.

| Tick | Count | In | Counter after the tick | Why |
|---|---|---|---|---|
| 1 | on | off | 1 | up by one |
| 2 | on | off | 2 | up by one |
| 3 | off | off | 2 | both off, so it keeps its number |
| 4 | off | on | 12 | takes the input |
| 5 | on | off | 13 | up by one, from the new number |
| 6 | on | on | 12 | both on: in wins |

After tick 4 the counter carried on from 12, not from 2. Giving it a number moved the bookmark.

## Your turn (faded example)

A counter holds 14. The input shows 4. Count is on and in is off.

1. After one tick the counter holds ___.
2. After another tick it holds ___, because ___.
3. In turns on. After the next tick it holds ___.
4. In turns off. After two more ticks it holds ___.
5. Count turns off. After ten more ticks it holds ___.

<details><summary>Answer</summary>

1. 15.
2. 0, because 15 is the largest four-bit number and the count goes round.
3. 4. In wins over count, and the counter takes the input.
4. 6. It counts on from 4: 5, then 6.
5. 6. With both signals off, ticks change nothing.

</details>

## Practice

1. A counter holds 7 with count on and in off. What does it hold after four ticks?

<details><summary>Answer</summary>

11. It goes up by one at each tick: 8, 9, 10, 11.

</details>

2. A four-bit counter holds 13 with count on. What does it hold after five ticks?

<details><summary>Answer</summary>

2. It goes 14, 15, then round to 0, then 1, 2.

</details>

3. Count and in are both on. The counter holds 6 and the input shows 10. What does it hold after one tick?

<details><summary>Answer</summary>

10. When both signals are on, in wins and the counter takes the input.

</details>

4. A counter is built from a register and an adder. What is wired to the register's input?

<details><summary>Answer</summary>

The adder's answer. The adder takes the register's output and adds 1, so at each tick the register takes its own value plus one.

</details>

5. Stretch. A program's instructions sit at addresses 0, 1, 2 and so on. The machine wants to go back and repeat the instruction at address 3. Which signal does it use on its counter, and what is at the counter's input?

<details><summary>Answer</summary>

The in signal, with 3 waiting at the input. At the next tick the counter holds 3, and counting carries on from there. That is a jump.

</details>

## Check yourself

1. What does a counter do on a tick with count on and in off?
2. What comes after 15 on a four-bit counter?
3. Which signal wins when count and in are both on?

<details><summary>Answer</summary>

1. It goes up by one.
2. 0.
3. In.

</details>

## Where this goes next

One thing to do today: in the simulation, make the counter show 9, 10, 11, 3, 4 on five ticks in a row.

One sentence to keep: a counter counts by itself and jumps when it is given a number.

You can now hold a byte and keep a place. The next unit, Memory, lines up sixteen registers and uses a decoder to pick one of them.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
