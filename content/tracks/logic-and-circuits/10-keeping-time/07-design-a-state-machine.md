---
id: logic-and-circuits.keeping-time.design-a-state-machine
title: "Design a state machine: a lock"
summary: "Write the state table for a lock that opens on three presses in the right order, test it against every list of presses, and turn it into gates."
level: 3
tags: [logic, circuits, computer-science, design]
track: logic-and-circuits
unit: keeping-time
prerequisites: [logic-and-circuits.keeping-time.machines-with-states, logic-and-circuits.logic-gates.a-circuit-from-any-table]
sims: [state-machine]
sources:
  - { title: "Wikipedia, Finite-state machine", url: "https://en.wikipedia.org/wiki/Finite-state_machine", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Sequential logic", url: "https://en.wikipedia.org/wiki/Sequential_logic", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - choose the states a machine needs by asking what it has to remember
> - fill in a state table, one box for each state and each input
> - find the box that is wrong from a list of presses that goes wrong
> - turn a finished state table into truth tables for gates

## From earlier lessons

- From [Machines with states: a traffic light](./06-machines-with-states.md), unit 10: flip-flops hold the state, gates pick the next one, and a tick makes the move.
- From [A circuit from any table](../02-logic-gates/04-a-circuit-from-any-table.md), unit 2: a truth table can always be built from gates.

What decides the next state?

<details><summary>Answer</summary>

The state now and the inputs.

</details>

## Start here

A door code is 1 then 2. You have just pressed 1. Which key comes next?

<details><summary>Answer</summary>

2. You already know this one: you only had to know how far along you were. That is what a machine's state holds.

</details>

A lock has two buttons, Left and Right. It opens when the last three presses were Left, Right, Right.

Someone presses Left, then Left again, then Right, then Right. Should the lock open?

Yes. The last three presses were Left, Right, Right. The first Left did no harm.

After that second Left, what did the lock need to remember?

## The common wrong idea

"A wrong press sends the lock back to the start."

It sounds fair: you made a mistake, so you begin again.

But a wrong press can also be the first press of a fresh try. After Left, a second Left is wrong as a second press and right as a first one. A lock that goes back to the start there throws away a good Left, and then Left, Left, Right, Right fails to open it. For each box in the table, ask what the latest presses still match.

## The idea

**To design a state machine, decide what it has to remember, give each of those a state, and fill in where every input leads from every state.**

Work in four steps.

**1. Choose the states.** The lock does not need the whole list of presses. It needs to know how much of the code the latest presses match:

| State | What the lock remembers |
|---|---|
| None right | the latest presses match nothing |
| One right | the last press was Left |
| Two right | the last two presses were Left, Right |
| Open | the last three presses were Left, Right, Right |

**2. Fill in the table.** There is one box for each state and each button, so 4 × 2 = 8 boxes. For each box, picture the presses that got the lock to that state, add the new press, and ask which state fits now. Take the state One right and the button Left. The presses end in Left, Left. The last press is a Left, so the lock is still at One right.

**3. Test it.** Try lists of presses, and above all the awkward ones: a press repeated, the code straight after a mistake, a press after the lock has opened.

**4. Turn it into gates.** Number the states in binary, write the table in bits, and it is a truth table. The flip-flops hold the state and the gates work out the next one, as they did for the traffic light.

The finished table for this lock:

| The lock is in | Left sends it to | Right sends it to |
|---|---|---|
| None right | One right | None right |
| One right | One right | Two right |
| Two right | One right | Open |
| Open | One right | None right |

Look down the Left column. Left always leads to One right, because a Left is always a good first press.

## Play with it

[![Machines with states simulation](../../../sims/state-machine/preview.png)](../../../sims/state-machine/index.html?mode=lock)

Open the sim: [Design a lock](../../../sims/state-machine/index.html?mode=lock)

The table starts empty. Tap a box to change where that press leads, and tap again for the next state. The row the lock is in is marked. **L** and **R** press the lock's buttons, or use the buttons under the table.

Try this:
1. Fill in the two boxes of the row None right. Where should Left lead? Where should Right lead?
2. Fill in the other six boxes. For each one, ask how much of the code the latest presses match.
3. Use **Press Left** and **Press Right** to enter the code. Does the lock open? Press **Start again** and try Left, Left, Right, Right.
4. Press **Check my table**. If it names a list of presses, enter that list one press at a time and watch for the box that sends the lock the wrong way. Fix it and check again.
5. Press **Show the bits**. Find the row for Two right with a Right press. What are D1 and D0 there, and which state is that?
6. Press **Code: Left, Right, Left** and then **Empty the table**. Design the table for the new code. One box in the Open row is different in kind from anything in the first lock. Which one?

## Worked example

**From the table to gates.** Number the states 00, 01, 10 and 11 in the order above, and write Left as 0 and Right as 1. The table becomes a truth table. Q1 and Q0 are the state now, and D1 and D0 are the next state:

| Q1 | Q0 | Press | D1 | D0 |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 1 |
| 0 | 0 | 1 | 0 | 0 |
| 0 | 1 | 0 | 0 | 1 |
| 0 | 1 | 1 | 1 | 0 |
| 1 | 0 | 0 | 0 | 1 |
| 1 | 0 | 1 | 1 | 1 |
| 1 | 1 | 0 | 0 | 1 |
| 1 | 1 | 1 | 0 | 0 |

D1 is 1 in two rows. In both, Press is 1 and Q1 differs from Q0. So D1 is Press AND (Q1 XOR Q0).

D0 is 1 in every row where Press is 0, and in one more row, where Q1 is 1 and Q0 is 0. So D0 is NOT Press OR (Q1 AND NOT Q0).

The lock's output is one wire, Open, and it is 1 only in state 11. So Open is Q1 AND Q0.

The whole lock is two flip-flops, one XOR, three ANDs, one OR, and two NOTs. It remembers nothing but two bits, and it gets every list of presses right.

## Your turn (faded example)

A new lock opens when the last three presses were Right, Right, Left. Its states are None right, One right (the last press was Right), Two right (the last two were Right, Right), and Open.

1. From None right, Right leads to ___ and Left leads to ___.
2. From One right, Right leads to ___ and Left leads to ___.
3. From Two right, Left leads to ___.
4. From Two right, Right leads to ___, because ___.
5. From Open, Right leads to ___ and Left leads to ___.

<details><summary>Answer</summary>

1. One right, and None right.
2. Two right, and None right. A Left is never a good first press for this code.
3. Open.
4. Two right, because the presses now end in Right, Right, Right, and the last two of those are still Right, Right.
5. One right, and None right.

</details>

## Say why

Why is a state "what must be remembered"? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The machine can't look back at old inputs.
- Whatever matters about them has to be held in the state.

</details>

## Practice

1. The first lock (Left, Right, Right) is in Two right. Left is pressed. Which state is it in now, and why not None right?

<details><summary>Answer</summary>

One right. The presses end in Left, Right, Left, and that last Left is a good first press.

</details>

2. A learner's table sends One right to None right on a Left. Give the shortest list of presses that shows the fault.

<details><summary>Answer</summary>

Left, Left, Right, Right. The lock should open, because the last three presses are the code. With that table the second Left sends the lock back to None right, and the two Rights that follow leave it there.

</details>

3. A machine has to remember which of five floors an elevator is on, and whether its door is open or shut. How many states is that, and how many flip-flops?

<details><summary>Answer</summary>

Ten states, 5 × 2, and four flip-flops. Three hold only 8 states, and four hold 16.

</details>

4. Use the gates for the first lock. The flip-flops hold Q1 = 1 and Q0 = 0, and Right is pressed, so Press is 1. Work out D1 and D0.

<details><summary>Answer</summary>

D1 is Press AND (Q1 XOR Q0), which is 1 AND 1 = 1. D0 is NOT Press OR (Q1 AND NOT Q0), which is 0 OR (1 AND 1) = 1. The next state is 11, Open.

</details>

5. Stretch. A lock opens on four presses in a row: Left, Right, Left, Right. How many states does it need, how many flip-flops, and how many boxes are in its table?

<details><summary>Answer</summary>

Five states: nothing right, one, two and three right, and open. Five states need three flip-flops. The table has 5 × 2 = 10 boxes.

</details>

## Check yourself

1. What question picks the states of a machine?
2. How many boxes does a state table have?
3. Why does a wrong press not always send the lock back to the start?

<details><summary>Answer</summary>

1. What does the machine have to remember to know what to do next?
2. The number of states times the number of values the input can take.
3. The wrong press may be a good start to a fresh try, so the latest presses still match part of the code.

</details>

## Try it outside the lesson

**One thing to do today:** pick something at home that works in states, such as a washing machine, a microwave, or a pen that clicks, and write its state table on paper.

**Worth keeping:** choose what to remember, fill in every box, and test the awkward cases.

## Where this goes next

The machine at the end of this course is run by a state machine. Its control unit steps through the same few states for every instruction, and at each step its gates look at the state and the instruction and switch on the right wires. The next unit, Memory, gives that machine somewhere to keep its program.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
