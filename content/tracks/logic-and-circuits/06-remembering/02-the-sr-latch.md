---
id: logic-and-circuits.remembering.sr-latch
title: "The SR latch"
summary: "Build a latch from two NOR gates, set and reset the bit it holds, and explain why S and R must never be 1 together."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: remembering
prerequisites: [logic-and-circuits.remembering.loop-that-remembers, logic-and-circuits.logic-gates.nand-nor-xor, logic-and-circuits.counting-in-binary.why-two-digits]
sims: [latch-lab]
sources:
  - { title: "Wikipedia, Flip-flop (electronics) (SR latch, NOR and NAND forms)", url: "https://en.wikipedia.org/wiki/Flip-flop_(electronics)", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Sequential logic", url: "https://en.wikipedia.org/wiki/Sequential_logic", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Logisim-evolution (circuit simulator used in unit 3)", url: "https://github.com/logisim-evolution/logisim-evolution", license: "GPL-3.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - build an SR latch from two NOR gates and say what S and R do
> - trace Q through a run of set and reset pulses
> - explain why S and R both at 1 is the pair to avoid
> - say how many bits a latch stores and how many patterns several latches hold

## From earlier lessons

- From [A loop that remembers](./01-a-loop-that-remembers.md), unit 6: a loop lets a circuit's output depend on what happened before.
- From [NAND, NOR, and XOR](../02-logic-gates/03-nand-nor-xor.md), unit 2: NOR gives 1 only when both inputs are 0.
- From [Why two digits are enough](../04-counting-in-binary/01-why-two-digits.md), unit 4: two bits make four patterns.

What is NOR of 0 and 0?

<details><summary>Answer</summary>

1.

</details>

## Start here

A remote has an On button and an Off button. You press On and let go. Does the TV stay on?

<details><summary>Answer</summary>

Yes. You already know this one: each button gives a command, and the TV keeps the last one. The circuit here does the same.

</details>

A ring of two NOT gates holds a bit, but you can't change it. You'd like two buttons: one that makes the bit 1, and one that makes it 0.

Here's the puzzle. Replace each NOT gate with a two-input gate. When the spare input is 0, the gate must act exactly like NOT on its other input. When the spare input is 1, it must force the output to a fixed value. Which gate has that behavior? Test AND, OR, NAND, and NOR against their truth tables before you read on.

## The common wrong idea

"When both inputs are 0, the output must be 0, because nothing is switched on."

It feels right because that's how the gates in earlier units behaved. Inputs off, bulb dark.

A latch breaks that. S and R are not the stored value. They're two commands: **set** and **reset**. When neither is pressed, the latch holds whatever it had, 0 or 1. Q is the memory, and the inputs only change it.

## The idea

**A latch is a ring of two gates with two commands, one that stores a 1 and one that stores a 0.**

NOR is the gate from the puzzle. Check its table: A NOR 0 = NOT A. A spare input of 0 makes NOR act like NOT. A spare input of 1 forces the output to 0.

Put two NOR gates in a ring, each also getting one command input:

- Q = NOR(R, Q-bar)
- Q-bar = NOR(S, Q)

This is an **SR latch**. S means set and R means reset. Q is the stored bit, and Q-bar is its opposite.

**Set (S = 1, R = 0).** Gate 2 sees an S of 1, so Q-bar = 0. Gate 1 now sees R = 0 and Q-bar = 0, so Q = NOR(0, 0) = 1. Q is 1 and Q-bar is 0.

**Hold (S = 0, R = 0).** Let go of S. Gate 2 sees S = 0 and Q = 1, so Q-bar = 0. Gate 1 still sees 0 and 0, so Q = 1. Nothing changed. The ring is remembering.

**Reset (S = 0, R = 1).** Gate 1 sees an R of 1, so Q = 0. Gate 2 sees S = 0 and Q = 0, so Q-bar = 1. Let go of R and Q stays 0, because Q-bar = 1 keeps gate 1's output at 0.

| S | R | What happens to Q |
|---|---|---|
| 0 | 0 | keeps its old value |
| 0 | 1 | becomes 0 |
| 1 | 0 | becomes 1 |
| 1 | 1 | both outputs are 0 (avoid) |

**The pair to avoid.** With S = R = 1, both gates have a 1 input, so Q = 0 and Q-bar = 0. They aren't opposites any more. Let go of just one input and the other one wins. Let go of both at the same moment and each gate sees two 0s and tries to output 1. The gates race, and the one that's a hair faster wins. You can't predict which. So a latch's rule is that S and R are never 1 together.

One latch stores **one bit**. Eight latches store eight bits, which is enough for $2^8 = 256$ different patterns.

## Play with it

[![Latch lab simulation](../../../sims/latch-lab/preview.png)](../../../sims/latch-lab/index.html?mode=sr)

Open the sim: [Latch lab](../../../sims/latch-lab/index.html?mode=sr)

Click or tap the S and R circles, use the buttons, or press **S** and **R**. **P** powers off and on. Nothing needs dragging.

Try this:
1. Press **S**, then press it again to let go. Is Q still 1? Do the same with **R**.
2. Predict Q before each press: start from Q = 1, press R, let go of R, press S, let go of S.
3. Press **S** and **R** so both are 1. What are Q and Q-bar?
4. Let go of one input first, then the other. Then do the pair again with **Let go of both at once**, five times. What changes?

## Worked example

A door alarm has a sensor that sends a brief 1 on S when the door opens. A keypad button sends a 1 on R to switch the alarm off. The alarm lamp is Q. Q starts at 0. Find Q over time.

| Moment | S | R | Q | Q-bar | Why |
|---|---|---|---|---|---|
| start | 0 | 0 | 0 | 1 | holding a 0 |
| door opens | 1 | 0 | 1 | 0 | set: Q-bar = NOR(1, 0) = 0, then Q = NOR(0, 0) = 1 |
| door closes | 0 | 0 | 1 | 0 | hold: Q-bar = NOR(0, 1) = 0, Q = NOR(0, 0) = 1 |
| keypad pressed | 0 | 1 | 0 | 1 | reset: Q = NOR(1, 0) = 0, then Q-bar = NOR(0, 0) = 1 |
| keypad released | 0 | 0 | 0 | 1 | hold: Q = NOR(0, 1) = 0 |

The lamp stayed on after the door closed, because the latch remembered the door had been opened. That's the job a plain gate can't do.

## Your turn (faded example)

Q starts at 0 and Q-bar at 1. Fill in Q after each step.

1. S goes to 1 (R is 0). Q becomes ___.
2. S goes back to 0. Q is ___.
3. R goes to 1. Q becomes ___.
4. R goes back to 0. Q is ___.
5. Now S and R are both pressed, so Q = Q-bar = 0. You let go of R first, then S. Where does Q end up?

<details><summary>Answer</summary>

Q is 1, 1, 0, 0. Steps 2 and 4 are holds, so Q keeps its last value. For step 5, after R is released, S is still 1, so Q-bar = NOR(1, 0) = 0, and Q = NOR(0, 0) = 1. Letting go of S then changes nothing. Q ends at 1. The input held longest wins.

</details>

## Say why

Why does the latch keep its bit when S and R are both 0? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A NOR with a 0 on its spare input acts as NOT.
- The two NOTs in a ring keep each other as they are.

</details>

## Practice

1. Q starts at 1. S and R follow this run: (0, 0), (0, 1), (0, 0), (1, 0), (0, 0). Write Q after each pair.

<details><summary>Answer</summary>

Q is 1, 0, 0, 1, 1. (0, 0) holds the 1. (0, 1) resets to 0. (0, 0) holds the 0. (1, 0) sets to 1. (0, 0) holds the 1.

</details>

2. You power on a latch with S = 0 and R = 0. Is Q 0, 1, or impossible to say?

<details><summary>Answer</summary>

Impossible to say. Both Q = 0 with Q-bar = 1 and Q = 1 with Q-bar = 0 agree with the gates, and S = R = 0 doesn't favor either. Tiny differences between the gates decide. Real circuits set the latch with S or R first, so they know what it holds.

</details>

3. A computer stores one letter in 8 latches. How many latches store 3 letters? How many different patterns can the 8 latches hold?

<details><summary>Answer</summary>

Three letters need $3 \times 8 = 24$ latches. Eight latches hold $2^8 = 256$ patterns, because each latch has two states and the choices multiply.

</details>

4. Stretch. Build the latch from two NAND gates instead: Q = NAND(S', Q-bar) and Q-bar = NAND(R', Q). The primes mean these inputs work the opposite way. Which input pair holds the value, and which pair is the one to avoid?

<details><summary>Answer</summary>

Holding is S' = 1 and R' = 1, because NAND(1, x) = NOT x, so each gate acts like a NOT in the ring. Avoid S' = 0 and R' = 0. Then both gates output 1, so Q = Q-bar = 1, and they aren't opposites. Taking S' to 0 sets Q to 1, and taking R' to 0 resets it to 0. A NAND latch is a NOR latch with the inputs flipped.

</details>

## Check yourself

1. What does the pair S = 0, R = 0 do to Q?
2. Which input pair must never be used on a NOR latch, and why?
3. How many bits does one SR latch store?

<details><summary>Answer</summary>

1. It keeps Q at whatever value it already had.
2. S = 1 and R = 1. Both outputs go to 0, so they aren't opposites, and letting go of both at once leaves the result to a race between the gates.
3. One bit. Q is the stored 0 or 1.

</details>

## Try it outside the lesson

**One thing to do today:** write the four rows of the latch table from memory and say which row means "keep what you had."

**Worth keeping:** with S and R both 0, the latch holds its bit.

## Where this goes next

Many memory circuits add one more step, so you don't need two buttons. A bit of data and a signal that says "store now" are turned into the right S and R pulses. Chips pack huge numbers of memory cells together, though not all are latches. A computer's main memory stores each bit as electric charge instead.

So far each gate has been a symbol. [Unit 7](../07-gates-from-transistors/01-transistor-as-a-switch.md) opens a gate up and shows it's built from transistors, tiny electric switches. You can try the NOR latch yourself in Logisim-evolution from unit 3, with two NOR gates and two input pins.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
