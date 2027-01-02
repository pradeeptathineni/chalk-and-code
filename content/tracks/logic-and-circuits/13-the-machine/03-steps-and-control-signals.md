---
id: logic-and-circuits.the-machine.steps-and-control-signals
title: "Steps and control signals"
summary: "Carry out an instruction by hand, one clock tick at a time, by choosing which parts send and which parts take."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: the-machine
prerequisites: [logic-and-circuits.the-machine.instructions-are-numbers, logic-and-circuits.the-machine.fetch, logic-and-circuits.the-bus.one-sender]
sims: [the-machine]
sources:
  - { title: "Wikipedia, Control unit", url: "https://en.wikipedia.org/wiki/Control_unit", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Bus (computing)", url: "https://en.wikipedia.org/wiki/Bus_(computing)", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 20
---

> **After this lesson you can:**
> - name the signals that are on during each step of LOAD, ADD and OUT
> - say why only one part may send on the bus at a time
> - count the clock ticks an instruction takes
> - work out the steps for an instruction you have not seen

## From earlier lessons

- From [The bus: one sender at a time](../12-the-bus/01-one-sender-at-a-time.md), unit 12: everyone listens to the bus, and one part at a time may speak.
- From [Fetch: how a computer finds its next instruction](./01-fetch.md), unit 13: a computer keeps its place with a counter.
- From [Instructions are numbers](./02-instructions-are-numbers.md), unit 13: the left four bits say what to do (the opcode), and the right four bits say where.

Before you go on: register A has out on. May register B also turn its out on, to send a second number?

<details><summary>Answer</summary>

No. Two senders clash. The second number has to wait for another tick. If that was new, open the first lesson above.

</details>

## Start here

Two friends share a pair of walkie-talkies. Both press the button and talk at the same moment. What does each of them hear?

Nothing useful. On a shared line, one talks and the others listen, and then they swap.

The bus is a shared line. Who tells each part of the machine when to talk and when to listen?

## The common wrong idea

"ADD is one action. The computer just adds."

ADD is one line of the program, and the answer seems to appear at once.

Inside, ADD is five small moves. A number has to be found in memory, carried to the adder, added, and carried back, and every one of those trips uses the same bus. The machine does them one tick at a time.

## The idea

**Every instruction is a short list of steps, and each step is a few wires switched on.**

### Why ADD needs a second register

The part that adds and subtracts is the **ALU**. Like the adder you built, it needs both numbers on its inputs at the same time, for as long as it takes to read the answer. The bus carries one byte at a time.

Predict: A holds 38, and 27 is in memory. Can the ALU add them if its second input is wired straight to the bus, and A takes the answer from the bus?

<details><summary>Answer</summary>

No. To put the sum on the bus the ALU must be the sender. Then memory is not sending, so the 27 is gone from its input. The 27 has to be held somewhere first.

</details>

So the machine has a second register, **B**. A and B are wired straight into the ALU's two inputs, not through the bus. The 27 goes from memory into B on one tick. On the next, the ALU sends the sum and A takes it.

Those wires are **control signals**. Each one does one small thing to one part. They come in three kinds:

- An **out** signal lets a part put its value on the bus. "PC out" makes the program counter send.
- An **in** signal makes a part take the value that is on the bus. "A in" makes register A take it.
- A few signals act inside one part: "PC count" moves the program counter on by one, "subtract" switches the ALU, the part that adds and subtracts, from adding to subtracting, "flags in" makes the flags remember how the sum went, and "halt" stops the clock.

The rule from the walkie-talkies holds for every step: **one out signal at most, and any number of in signals.** Two parts sending at once would push different bits onto the same wires, and no part could trust what it read.

The part that switches the signals on is the **control unit**. It looks at two things: the opcode in the instruction register, and which step it is on. From those it turns on the right wires. It does not think. It is a lookup, built from gates like the ones you already know, and in [Build the control unit](./05-build-the-control-unit.md) you build it.

You have met the first two steps. A fetch is:

| Step | Signals on | What moves |
|---|---|---|
| 1 | PC out, MAR in | the address of the next instruction goes to the memory address register |
| 2 | memory out, IR in, PC count | the instruction goes to the instruction register, and the counter moves on |

Every instruction begins with those two. What comes after depends on the opcode.

## Play with it

[![The machine simulation](../../../sims/the-machine/preview.png)](../../../sims/the-machine/index.html?mode=control)

Open the sim: [The machine](../../../sims/the-machine/index.html?mode=control)

In this view you are the control unit. The line above the buttons says what the next step is for. Press the signals that do it, then press **Tick the clock** or the **T** key. A wrong set shows what it would have done and is taken back, so try anything. **Show me this step** turns on the right signals for you.

Try this:
1. The first step is to send the address of the next instruction to the memory address register. Which part sends, and which part takes? Turn on those two signals and tick.
2. Do the second fetch step. It needs three signals.
3. The instruction register now holds LOAD 12. Carry it out. It takes two more steps.
4. Turn on **PC out** and **A out** together and tick. Read what the machine says happened.
5. Carry on to the end of the program. Count how many ticks ADD 13 takes, fetch included.

OUT needs just one step after the fetch: **A out, display in**. A puts its value on the bus, and the display takes it.

## Worked example

Carry out LOAD 12. Memory holds the number 38 at address 12. The instruction has already been fetched, so the instruction register holds 0001 1100.

| Step | Aim | Signals on | On the bus | After the tick |
|---|---|---|---|---|
| 3 | Tell memory which row to look at | IR out, MAR in | 0000 1100 | memory address register holds 12 |
| 4 | Copy that row into A | memory out, A in | 0010 0110 | A holds 38 |

Step 3: the address is the right half of the instruction, so the instruction register sends it. "IR out" sends only those four bits. The memory address register takes them, and from then on memory is looking at row 12.

Step 4: memory sends the byte in that row, and A takes it.

Each step has exactly one out signal. With the two fetch steps in front, LOAD takes four ticks.

## Your turn (faded example)

Carry out ADD 13. A holds 38, and memory holds 27 at address 13. The instruction has been fetched.

1. Step 3 sends the address to memory. The signals are ___ and ___.
2. Step 4 copies the byte at address 13 into register B, the ALU's second input. The signals are ___ and ___.
3. Step 5 puts the sum into A and lets the flags remember how it went. The signals are ___, ___ and ___.
4. After step 5, A holds ___.
5. With the fetch, ADD takes ___ ticks.

<details><summary>Answer</summary>

1. IR out and MAR in, the same as step 3 of LOAD.
2. Memory out and B in.
3. ALU out, A in and flags in. The ALU is always working out A plus B, or A minus B while subtract is on, so its answer is ready as soon as B has its number.
4. 65, which is 38 + 27.
5. Five: two to fetch and three to carry out.

</details>

A case you haven't seen: a machine has two buses, and memory can send on the second one, which is wired to the ALU's other input. Would ADD still need register B to hold the number?

<details><summary>Answer</summary>

No. Memory could hold the number on the second bus while the ALU sends the sum on the first, so ADD could finish in one step after the address. The price is eight more wires and more gates.

</details>

## Say why

Why does ADD take three steps after the fetch when LOAD takes two? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Both must first send the address to memory, which is one step.
- LOAD then moves the byte from memory to A, and is done.
- ADD has two numbers to bring together over a bus that carries one at a time. The second is held in B on one tick, and the sum comes back on another.

</details>

## Practice

1. OUT copies A to the display. It needs one step after the fetch. Which two signals are on?

<details><summary>Answer</summary>

A out and display in. A puts its value on the bus and the display takes it. A keeps its value: sending a value does not empty the part that sent it.

</details>

2. The program is LOAD 12, ADD 13, OUT, HALT. HALT needs one step after the fetch. How many ticks does the whole program take?

<details><summary>Answer</summary>

15 ticks. LOAD takes 4, ADD takes 5, OUT takes 3 and HALT takes 3, and $4 + 5 + 3 + 3 = 15$.

</details>

3. A control unit turns on memory out and ALU out in the same step. What goes wrong?

<details><summary>Answer</summary>

Two parts drive the bus at once. Where one sends a 1 and the other a 0 on the same wire, the bits clash, and no part can trust the value. In this machine the step is refused and nothing is loaded. In a real circuit the two outputs fight each other, which can waste power and damage parts.

</details>

4. STORE 13 copies A into memory at address 13. Work out its two steps after the fetch.

<details><summary>Answer</summary>

Step 3 is IR out and MAR in, so memory looks at row 13. Step 4 is A out and memory in, so the value from A is written into that row. It is LOAD with the last step turned around: A sends and memory takes.

</details>

5. Stretch. Invent the steps for a new instruction, SHOW, that puts the byte at an address straight on the display without changing A.

<details><summary>Answer</summary>

Step 3: IR out and MAR in. Step 4: memory out and display in. No new parts are needed, only a new row in the control unit's lookup and an unused opcode such as 1001. Adding an instruction to a machine like this is often just a matter of choosing which existing wires to switch on.

</details>

## Check yourself

1. What is a control signal?
2. How many parts may put a value on the bus in one step, and how many may take it?
3. What two things does the control unit look at to choose the signals?

<details><summary>Answer</summary>

1. A wire that makes one part do one small thing: send its value, take a value, or act inside itself.
2. One may send. Any number may take.
3. The opcode in the instruction register, and which step of the instruction it is on.

</details>

## Try it outside the lesson

**One thing to do today:** open the simulation and carry out the whole adding program as the control unit without pressing Show me this step.

**Worth keeping:** every instruction is a short list of steps, and each step is a few wires switched on.

## Where this goes next

So far the machine always runs straight down the list. The next lesson, [Jumps and flags](./04-jumps-and-flags.md), lets it go back and choose.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
