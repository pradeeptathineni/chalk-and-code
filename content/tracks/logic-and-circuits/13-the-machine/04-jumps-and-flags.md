---
id: logic-and-circuits.the-machine.jumps-and-flags
title: "Jumps and flags"
summary: "Trace a program that goes back, repeats, and stops by itself, and say what the program counter and the zero flag do at each jump."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: the-machine
prerequisites: [logic-and-circuits.the-machine.steps-and-control-signals, logic-and-circuits.keeping-time.counter, logic-and-circuits.taking-away.two-flags-zero-and-carry, logic-and-circuits.keeping-time.clock-and-flip-flop]
sims: [the-machine]
sources:
  - { title: "Wikipedia, Branch (computer science)", url: "https://en.wikipedia.org/wiki/Branch_(computer_science)", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Status register", url: "https://en.wikipedia.org/wiki/Status_register", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 20
---

> **After this lesson you can:**
> - say what a jump does to the program counter
> - say when the zero flag changes and what it remembers
> - trace a loop and predict when it ends
> - explain how a machine with no judgment can still make a choice

## From earlier lessons

- From [Steps and control signals](./03-steps-and-control-signals.md), unit 13: every instruction is a short list of steps, and each step is a few wires switched on.
- From [The counter: a register that counts](../10-keeping-time/04-the-counter.md), unit 10: a counter counts by itself and jumps when it is given a number.
- From [Two flags: zero and carry](../08-taking-away/03-two-flags-zero-and-carry.md), unit 8: the flags say whether the result was zero and whether it carried.
- From [The clock and the flip-flop](../10-keeping-time/02-the-clock-and-the-flip-flop.md), unit 10: a flip-flop remembers a bit from one tick to the next.

What makes a counter jump?

<details><summary>Answer</summary>

Loading a new number into it.

</details>

## Start here

A recipe says: stir until the sauce is thick. How many times will you stir?

You can't say before you start. You stir, you look, and you either stir again or move on. Repeating means going back to a step, and stopping means checking something first.

So far the machine has only run straight down its list. How could it go back, and how could it check?

## The common wrong idea

"To repeat something or make a choice, a computer needs a special part that thinks."

Choosing feels like thinking when a person does it.

The machine needs nothing new. Going back is one control signal you have not used yet. Choosing is that same signal, switched on only when a single remembered bit is 1.

## The idea

**A jump puts a new address in the program counter, and a flag decides whether the jump happens.**

The program counter holds the place. Change the number in it and the machine carries on from somewhere else. That is all a **jump** is. JUMP 1 has one step after the fetch:

| Step | Signals on | What moves |
|---|---|---|
| 3 | IR out, PC in | the right four bits of the instruction go into the program counter |

The next fetch then comes from address 1. If address 1 is earlier in the program, the machine runs the same instructions again. Instructions that repeat like this are a **loop**.

A loop that only goes back never ends. To get out, the machine has to check something. It uses the two flags for that. You met both in [Two flags](../08-taking-away/03-two-flags-zero-and-carry.md). Here each one has a flip-flop, so it remembers something about the last sum the ALU did:

- the **zero flag**, Z, is 1 if the answer was zero
- the **carry flag**, C, is 1 if the adder had a carry out of its top bit

The flags take new values only when the signal "flags in" is on, and that happens only in the last step of ADD and SUB. LOAD, STORE, OUT and the jumps leave them alone. So a flag still holds the news about the last sum several instructions later.

JUMPZ 5 means: jump to address 5 if the zero flag is 1. If Z is 1, it does the same step as JUMP. If Z is 0, it does nothing at all, and since the fetch already moved the program counter on, the machine carries on with the next instruction in line.

That is the whole of choosing. One remembered bit decides whether one signal is switched on.

## Play with it

[![The machine simulation](../../../sims/the-machine/preview.png)](../../../sims/the-machine/index.html?mode=run&program=count)

Open the sim: [The machine](../../../sims/the-machine/index.html?mode=run&program=count)

The program counts down from the number at address 15. Press **Tick the clock** or the **T** key for one step, **R** to run and pause, **S** to start over. The flags sit under the ALU.

Try this:
1. Read the program in memory before you tick. Which instruction sends the machine back, and to which address?
2. Tick until SUB 14 has finished, which is tick 12. What does A hold, and what does the zero flag say?
3. Tick through JUMPZ 5. The flag is 0. What does the machine say happened, and where does the program counter point?
4. Tick through JUMP 1. What crossed the bus on its last step, and what does the program counter hold now?
5. Press **R** and watch until A reaches 0. What does JUMPZ 5 do this time?
6. Start over. Go to address 15 and change the number to 3. Say what the display will show, then run it.

## Worked example

Trace the end of the countdown, from the moment A holds 2 and the machine is about to fetch address 1. Address 14 holds the number 1.

| Address | Instruction | What happens | A | Z | PC after |
|---|---|---|---|---|---|
| 1 | OUT | the display shows 2 | 2 | 0 | 2 |
| 2 | SUB 14 | 2 − 1 = 1, not zero | 1 | 0 | 3 |
| 3 | JUMPZ 5 | Z is 0, so nothing | 1 | 0 | 4 |
| 4 | JUMP 1 | goes back | 1 | 0 | 1 |
| 1 | OUT | the display shows 1 | 1 | 0 | 2 |
| 2 | SUB 14 | 1 − 1 = 0, zero | 0 | 1 | 3 |
| 3 | JUMPZ 5 | Z is 1, so it jumps | 0 | 1 | 5 |
| 5 | OUT | the display shows 0 | 0 | 1 | 6 |
| 6 | HALT | the clock stops | 0 | 1 | 7 |

The same four instructions ran twice. The only difference was the zero flag after SUB. On the first pass JUMPZ did nothing, so the machine reached JUMP 1 and went around again. On the second pass JUMPZ took the machine past JUMP 1, and the loop was over.

Notice OUT at address 5. The flag was still 1 from the subtraction two instructions earlier, because OUT does not touch the flags.

## Your turn (faded example)

This program is in memory. Address 15 holds the number 1.

| Address | Instruction |
|---|---|
| 0 | LOADI 3 |
| 1 | SUB 15 |
| 2 | JUMPZ 4 |
| 3 | JUMP 1 |
| 4 | OUT |
| 5 | HALT |

1. After LOADI 3, A holds ___.
2. After the first SUB 15, A holds ___ and Z is ___.
3. JUMPZ 4 then does ___, so the next instruction comes from address ___.
4. SUB 15 runs ___ times in all before Z becomes 1.
5. The display shows ___.

<details><summary>Answer</summary>

1. 3.
2. A holds 2 and Z is 0.
3. Nothing, so the next instruction comes from address 3, which is JUMP 1.
4. Three times: A goes 3, 2, 1, 0.
5. 0. OUT is outside the loop, so the display gets one value, after the loop has ended.

</details>

## Say why

Why must the flag be remembered? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The jump comes after the sum is over.
- A flip-flop keeps the answer until the jump asks.

</details>

## Practice

1. The instruction JUMP 7 is fetched from address 2 and carried out. What does the program counter hold afterward?

<details><summary>Answer</summary>

7. The fetch moved the counter on to 3, and then the jump's own step put 7 in its place. The 3 is simply written over.

</details>

2. JUMPZ 9 is fetched from address 4 while the zero flag is 0. Where does the next instruction come from?

<details><summary>Answer</summary>

Address 5. With the flag at 0 the jump does nothing, and the fetch had already moved the program counter from 4 to 5.

</details>

3. A jump that happens takes 3 ticks. How many ticks does JUMPZ take when the zero flag is 0, and why?

<details><summary>Answer</summary>

2 ticks. The two fetch steps always happen, because the machine can't know what the instruction is until it has fetched it. After that there is no step to do, so the machine goes straight to the next fetch.

</details>

4. In the countdown, someone swaps the two jumps: address 3 holds JUMP 1 and address 4 holds JUMPZ 5. What does the display show?

<details><summary>Answer</summary>

5, 4, 3, 2, 1, 0, 255, 254 and on without end. JUMP 1 always goes back, so the machine never reaches JUMPZ 5 and nothing ever checks the flag. After 0 the subtraction wraps around to 255, because A is eight bits wide. The check has to come before the jump back.

</details>

5. Stretch. A holds 200 and the program runs ADD on a byte that holds 100, then JUMPC 9. What does A hold, what is the carry flag, and where does the next instruction come from?

<details><summary>Answer</summary>

A holds 44, the carry flag is 1, and the next instruction comes from address 9. The true sum is 300, which does not fit in eight bits. The adder keeps $300 - 256 = 44$ and sends the lost 256 out as a carry, which the carry flag remembers. JUMPC sees the 1 and jumps. A program can use this to notice that a sum has grown too large.

</details>

## Check yourself

1. What does a jump change?
2. Which instructions change the flags?
3. What does JUMPZ do when the zero flag is 0?

<details><summary>Answer</summary>

1. The number in the program counter, and so where the next instruction comes from.
2. ADD and SUB only.
3. Nothing. The machine carries on with the next instruction in line.

</details>

## Try it outside the lesson

**One thing to do today:** find a "repeat until" in your day, such as brushing until the timer ends, and say which part is the jump back and which part is the check.

**Worth keeping:** a jump puts a new address in the program counter, and a flag decides whether it happens.

## Where this goes next

You have now seen every instruction this machine has. One part is still a mystery: the one that has been switching the signals on for you. In the next lesson, [Build the control unit](./05-build-the-control-unit.md), you make it.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
