---
id: logic-and-circuits.keeping-time.machines-with-states
title: "Machines with states: a traffic light"
summary: "Run a traffic light from two flip-flops and a few gates, and read the table that says where it goes at each tick."
level: 3
tags: [logic, circuits, computer-science, design]
track: logic-and-circuits
unit: keeping-time
prerequisites: [logic-and-circuits.keeping-time.build-the-keeping-parts, logic-and-circuits.keeping-time.clock-and-flip-flop, logic-and-circuits.logic-gates.a-circuit-from-any-table, logic-and-circuits.choosing.decoder]
sims: [state-machine]
sources:
  - { title: "Wikipedia, Finite-state machine", url: "https://en.wikipedia.org/wiki/Finite-state_machine", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, State-transition table", url: "https://en.wikipedia.org/wiki/State-transition_table", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 25
---

> **After this lesson you can:**
> - say what a state is, and how many states a set of flip-flops can hold
> - read a state table to find where a machine goes at the next tick
> - follow a machine through a list of ticks when its input changes
> - say which part of the machine holds the state and which part works out the next one

## From earlier lessons

- From [Build it: a latch, a flip-flop, a register bit and a counter](./05-build-the-keeping-parts.md), unit 10: build it once, test it, then use it as a block.
- From [The clock and the flip-flop](./02-the-clock-and-the-flip-flop.md), unit 10: a flip-flop looks at D only on the tick.
- From [A circuit from any table](../02-logic-gates/04-a-circuit-from-any-table.md), unit 2: a truth table can always be built from gates.
- From [The decoder: one line out of many](../09-choosing/02-the-decoder.md), unit 9: a decoder turns a number into one live wire.

What holds a bit between ticks?

<details><summary>Answer</summary>

A flip-flop.

</details>

## Start here

A traffic light shows green. What will it show next?

Yellow. Now it shows yellow. What next?

Red. You answered without knowing the time, the street, or what the light did an hour ago. One fact was enough each time: what the light shows now.

What is the smallest thing a machine has to remember to know what to do next?

## The common wrong idea

"A machine that does things in order needs a list of everything it has done."

A recipe has steps, and you keep your place by remembering what you have finished.

A traffic light keeps no list. It holds one small fact, which of its few situations it is in, and that fact is enough to pick the next one. Two flip-flops hold it. The light could run for a year and never need a third.

## The idea

**A state machine holds a state in flip-flops, and at each tick it moves to the next state that its table names.**

A **state** is one of the situations a machine can be in. A crossing of a main road and a side road has four:

| State | Main road | Side road |
|---|---|---|
| Main green | green | red |
| Main yellow | yellow | red |
| Side green | red | green |
| Side yellow | red | yellow |

The main road is busy, so it should keep its green until a car is waiting on the side road. A sensor in the side road gives one wire: 1 when a car waits, 0 when none does. That wire is the machine's **input**.

A **state table** says where the machine goes at the next tick. It has one row for each state and each value of the input that matters:

| Now | Car waiting? | Next |
|---|---|---|
| Main green | no | Main green |
| Main green | yes | Main yellow |
| Main yellow | either | Side green |
| Side green | either | Side yellow |
| Side yellow | either | Main green |

The car matters in one state only. Once the light has left Main green it goes all the way around, whatever the car does.

To build it, give each state a number in binary. Four states need two bits, so two flip-flops, Q1 and Q0, hold the state:

| State | Q1 Q0 |
|---|---|
| Main green | 00 |
| Main yellow | 01 |
| Side green | 10 |
| Side yellow | 11 |

One flip-flop holds 2 states, two hold 4, three hold 8. Each flip-flop doubles the count, as each bit doubled the numbers you could write.

The machine has three parts:

- **Flip-flops** hold the state. They change only at a tick.
- **Next-state gates** look at the state and the input and work out the next state. Their answer waits at the flip-flops' inputs, D1 and D0, all the time. For this light, D1 is Q1 XOR Q0, and D0 is NOT Q0 AND (Q1 OR Car). The worked example shows where those come from.
- **Output gates** turn the state into lamps. The main road's red lamp is Q1 itself. The side road's green lamp is Q1 AND NOT Q0. It is the decoder from Unit 9, with lamps on its output wires.

At each tick the flip-flops take what the gates worked out, the state changes, and the gates start on the state after that.

You have built one of these already. The counter is a state machine whose table says "next is one more".

## Play with it

[![Machines with states simulation](../../../sims/state-machine/preview.png)](../../../sims/state-machine/index.html?mode=light)

Open the sim: [A traffic light with states](../../../sims/state-machine/index.html?mode=light)

The lamps are at the top left. Beside them are the two flip-flops and, above them, the bits the gates have waiting. The ring shows the four states, and the table under it marks the row in use. **T** ticks the clock and **C** puts a car on the side road, or use the buttons.

Try this:
1. No car is waiting. Press **Tick** three times. Which state is the light in, and which row of the table is marked?
2. Check the box **A car waits on the side road**, and do not press Tick yet. What changed above the flip-flops? Did the lamps change?
3. Press **Tick** once. What do the flip-flops hold now, and where did that number come from?
4. Uncheck the box so the car is gone, and press **Tick** three more times. Does the light finish its round?
5. Press **Back to the start**, then **Run the clock**. Put the car on and take it off at different moments. In which state does the car make a difference?
6. While the clock runs, watch both sets of lamps. Is one road always red? Go down the rows of the first table and check.

## Worked example

**Following the light.** The light starts in Main green. A car arrives after the second tick and stays.

| Tick | Car waiting before the tick | State after the tick | Why |
|---|---|---|---|
| 1 | no | Main green | the main road keeps its green |
| 2 | no | Main green | still no car |
| 3 | yes | Main yellow | a car waits, so the light starts around |
| 4 | yes | Side green | yellow always goes on |
| 5 | yes | Side yellow | one tick of green for the side road |
| 6 | yes | Main green | around to the start |
| 7 | yes | Main yellow | the car is still there, so around again |

**Where the gates come from.** Write the state table in bits, with a row for every case, and it is a truth table with three inputs and two outputs:

| Q1 | Q0 | Car | D1 | D0 |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 0 | 1 |
| 0 | 1 | 0 | 1 | 0 |
| 0 | 1 | 1 | 1 | 0 |
| 1 | 0 | 0 | 1 | 1 |
| 1 | 0 | 1 | 1 | 1 |
| 1 | 1 | 0 | 0 | 0 |
| 1 | 1 | 1 | 0 | 0 |

D1 is 1 in the four rows where Q1 and Q0 differ. That is XOR. D0 is 1 in three rows. In all three Q0 is 0, and either Q1 is 1 or the car is waiting. That is NOT Q0 AND (Q1 OR Car). You can build [a circuit from any truth table](../02-logic-gates/04-a-circuit-from-any-table.md), so you can build the gates for any state table.

## Your turn (faded example)

The light is in Main green. A car waits before the first tick, then drives off, and no other car comes.

1. After tick 1 the light is in ___, because ___.
2. After tick 2 it is in ___, although ___.
3. After tick 3 it is in ___.
4. After tick 4 it is in ___.
5. After tick 5 it is in ___, because ___.

<details><summary>Answer</summary>

1. Main yellow, because a car was waiting in Main green.
2. Side green, although the car has gone. After Main green the car makes no difference.
3. Side yellow.
4. Main green.
5. Main green, because no car is waiting.

</details>

## Say why

Why do the flip-flops and gates have different jobs in a state machine? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The flip-flops remember the state now.
- The gates only work out the next one, and the tick makes the move.

</details>

## Practice

1. The flip-flops hold 10. What do the two roads show, and what will the flip-flops hold after one tick?

<details><summary>Answer</summary>

The main road shows red and the side road shows green. After one tick the flip-flops hold 11, Side yellow.

</details>

2. A machine has six states. How many flip-flops does it need, and how many of their patterns go unused?

<details><summary>Answer</summary>

Three flip-flops. Two hold only 4 states. Three hold 8, so 2 patterns go unused.

</details>

3. The light is in Side yellow and three cars are waiting on the side road. What is the next state?

<details><summary>Answer</summary>

Main green. In Side yellow the next state is Main green whatever the input is. The cars get their turn on the tick after that.

</details>

4. Use the gates. The flip-flops hold Q1 = 0 and Q0 = 0, and Car is 1. Work out D1 and D0.

<details><summary>Answer</summary>

D1 is Q1 XOR Q0, which is 0 XOR 0 = 0. D0 is NOT Q0 AND (Q1 OR Car), which is 1 AND (0 OR 1) = 1. The next state is 01, Main yellow, as the table says.

</details>

5. Stretch. The town wants the side road to keep its green while cars are still waiting there. Which row of the state table changes, and into what?

<details><summary>Answer</summary>

The Side green row splits in two, as the Main green row does. Side green with a car waiting goes to Side green. Side green with no car goes to Side yellow.

</details>

## Check yourself

1. What is a state?
2. Which part of a state machine holds the state, and which part works out the next one?
3. How many states can four flip-flops hold?

<details><summary>Answer</summary>

1. One of the situations a machine can be in. It is all the machine remembers.
2. Flip-flops hold it. Gates work out the next one from the state and the input.
3. Sixteen.

</details>

## Try it outside the lesson

**One thing to do today:** watch a real crossing from the sidewalk and write down its states in order. Most have more than four. Look for the moment when every road shows red.

**Worth keeping:** flip-flops hold the state, gates pick the next one, and a tick makes the move.

## Where this goes next

So far the table was given to you. In the next lesson you write one yourself, for a lock that opens on three presses in the right order.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
