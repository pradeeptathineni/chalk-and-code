---
id: logic-and-circuits.remembering.loop-that-remembers
title: "A loop that remembers"
summary: "See how wiring a gate's output back into its own input gives a circuit a memory, and why a ring of two NOT gates holds one bit."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: remembering
prerequisites: [logic-and-circuits.a-machine-that-adds.four-bit-adder, logic-and-circuits.logic-gates.and-or-not, logic-and-circuits.true-or-false.and-or-not-in-words]
sims: [latch-lab]
sources:
  - { title: "Wikipedia, Sequential logic (circuits whose output depends on past inputs)", url: "https://en.wikipedia.org/wiki/Sequential_logic", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Static random-access memory (cross-coupled inverters as a memory cell)", url: "https://en.wikipedia.org/wiki/Static_random-access_memory", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - say what feedback is and why it lets a circuit of gates remember
> - show that a ring of two NOT gates has exactly two steady states
> - explain why the same inputs can give different outputs once a circuit has a memory
> - predict what a gate with its output fed back does over a run of inputs

## From earlier lessons

- From [Adding four bits: a row of full adders](../05-a-machine-that-adds/03-adding-four-bits.md), unit 5: each column waits for the carry from its right.
- From [AND, OR, and NOT gates](../02-logic-gates/01-and-or-not.md), unit 2: OR needs at least one input, and NOT flips.
- From [AND, OR, and NOT in words](../01-true-or-false/02-and-or-not-in-words.md), unit 1: OR needs at least one.

What is the output of an OR gate with one input already 1?

<details><summary>Answer</summary>

1, whatever the other is.

</details>

## Start here

You flip a wall switch up and walk away. Is the light still on a minute later?

<details><summary>Answer</summary>

Yes. You already know this one: something that stays after you let go is remembering. This lesson makes gates do that.

</details>

Every circuit you've built so far forgets. Let go of the switch and the bulb goes dark. Change the inputs of your adder and the sum changes at once. The output always depends on the inputs right now.

Here's a puzzle. You have a push button and a lamp. You want the lamp to come on when you tap the button and stay on after you let go. The only parts you may use are gates and wire. Nothing mechanical holds the button down.

Where could the holding come from? Sketch an idea before you read on. Hint: what if a gate's output were wired back into one of its own inputs?

## The common wrong idea

"Gates only calculate. A circuit made of gates can't remember anything."

It feels right because every circuit so far worked that way. The same inputs gave the same output every time.

That's true only when no output is wired back to an input. Add a loop and the output can depend on what happened earlier. The gates still just calculate, but now they can use their own last answer.

## The idea

A microphone too close to its own speaker hears itself, and the sound goes round and round. A circuit can be wired to hear itself too.

**Feedback** means sending a circuit's output back around to one of its own inputs.

**One OR gate, fed back.** Wire the output Q of an OR gate to its own second input. The other input is A. The rule is Q = A OR Q, where the Q on the right is the value Q had a moment ago.

Say Q starts at 0.

- A is 0: Q = 0 OR 0 = 0.
- Tap A to 1: Q = 1 OR 0 = 1.
- Let go, so A is 0 again: Q = 0 OR 1 = **1**.

The lamp stays on. The circuit is remembering that A was 1 once.

Now look at the row where A is 0. In one case Q is 0 and in another Q is 1, with the same input. A table with only A in it can't describe that. The circuit has **state**: something stored inside it that depends on its history.

There's a problem. Once Q is 1, nothing turns it off. Q = A OR 1 is 1 whatever A does. Only cutting the power clears it.

**Two NOT gates in a ring.** Wire gate 1 so its output Q feeds gate 2. Wire gate 2 so its output, called Q-bar, feeds gate 1. Each gate flips what it hears:

- Q = NOT Q-bar
- Q-bar = NOT Q

Try all four combinations.

| Q | Q-bar | Is Q = NOT Q-bar? | Is Q-bar = NOT Q? | Steady? |
|---|---|---|---|---|
| 0 | 0 | no | no | no |
| 0 | 1 | yes | yes | **yes** |
| 1 | 0 | yes | yes | **yes** |
| 1 | 1 | no | no | no |

Two states agree with both gates. The ring sits in one of them and stays there. That's one **bit** of memory: the stored 0 or 1 is which of the two steady states the ring is in. Q is the bit, and Q-bar is its opposite.

If the ring starts in a state that doesn't agree, such as 0 and 0, the gates change their outputs until it settles into one of the two that do. Tiny differences between the gates decide which, so at power-on you can't predict it.

The ring has a flaw. It holds a bit but has no input to change it. The next lesson adds one.

## Play with it

[![Latch lab simulation](../../../sims/latch-lab/preview.png)](../../../sims/latch-lab/index.html?mode=not)

Open the sim: [Latch lab](../../../sims/latch-lab/index.html?mode=not)

Click or tap the Q lamp or the buttons, or press keys: **1** and **0** force Q, **G** lets go, **P** powers off and on. Nothing needs dragging.

Try this:
1. Look at the starting picture. Check each NOT gate by hand: does the output equal the opposite of the input?
2. Press **Force Q = 1**, then **Let go**. What is Q now? Do it again with 0.
3. Press **Power off and on** six times. Does the loop always start the same way?

## Worked example

An OR gate has its output fed back to one input. Input A is tapped over seven steps: 0, 0, 1, 0, 0, 1, 0. Q starts at 0. Find Q after each step.

1. The rule is Q(new) = A OR Q(old). Use the old Q each time.
2. Step 1: A is 0, Q(old) is 0. 0 OR 0 = 0.
3. Step 2: A is 0, Q(old) is 0. Q is 0.
4. Step 3: A is 1. 1 OR 0 = 1. Q is 1.
5. Step 4: A is 0, Q(old) is 1. 0 OR 1 = 1. Q is 1.
6. Steps 5, 6, and 7: Q(old) is 1, so OR gives 1 whatever A is. Q stays 1.

Q is 0, 0, 1, 1, 1, 1, 1. A went back to 0 in step 4, yet Q didn't. Steps 1 and 4 have the same input and different outputs, so a table of A alone can't predict Q.

## Your turn (faded example)

Now use an AND gate with its output fed back. The rule is Q(new) = A AND Q(old). Q starts at 1. A is 1, 1, 0, 1, 1.

1. Step 1: 1 AND 1 = ___.
2. Step 2: 1 AND 1 = ___.
3. Step 3: A is 0, so Q is ___.
4. Step 4: A is back to 1 and Q(old) is ___, so Q is ___.
5. Step 5: A is 1 and Q(old) is ___, so Q is ___.
6. What does this circuit remember, compared with the OR version?

<details><summary>Answer</summary>

Q is 1, 1, 0, 0, 0. In step 4, 1 AND 0 = 0, so Q stays at 0 once it has dropped. The OR version remembers that A was ever 1 and the AND version remembers that A was ever 0. Each can change in one direction only.

</details>

## Say why

Why can a circuit with a loop remember? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- An output is fed back as an input.
- The gate then uses its own last answer.

</details>

## Practice

1. Wire three NOT gates in a ring, so each feeds the next and the last feeds the first. Is there a steady state? Call the outputs A, B, and C, with B = NOT A, C = NOT B, and A = NOT C.

<details><summary>Answer</summary>

No. Try A = 0. Then B = 1, C = 0, and A = NOT C = 1, which breaks the guess. Try A = 1. Then B = 0, C = 1, and A = NOT C = 0, which breaks it too. Nothing agrees, so the outputs keep flipping around the ring.

</details>

2. An OR gate has its output fed back, Q is 1, and A is 0. Can you make Q go to 0 by changing A?

<details><summary>Answer</summary>

No. Q(new) = 0 OR 1 = 1, whatever A is. The loop holds the 1 for good. To be useful, a memory also needs a way to clear it.

</details>

3. A ring of two NOT gates is holding Q = 1 and Q-bar = 0. You force Q to 0 for a moment and let go. What are Q and Q-bar afterward?

<details><summary>Answer</summary>

Forcing Q to 0 makes gate 2 output Q-bar = NOT 0 = 1. After you let go, Q = NOT Q-bar = NOT 1 = 0, which agrees. The ring stays at Q = 0, Q-bar = 1.

</details>

4. Stretch. A ring of four NOT gates has outputs A, B, C, and D, with B = NOT A, C = NOT B, D = NOT C, and A = NOT D. How many steady states does it have?

<details><summary>Answer</summary>

Two. Try A = 0. Then B = 1, C = 0, D = 1, and NOT D = 0 agrees with A. Try A = 1. Then B = 0, C = 1, D = 0, and NOT D = 1 agrees. Both guesses work, so an even ring has two steady states. More gates don't add memory. It's still one bit.

</details>

## Check yourself

1. What is feedback?
2. Which two states can a ring of two NOT gates hold?
3. Why can't a truth table with only A in it describe the OR gate with feedback?

<details><summary>Answer</summary>

1. Feedback is sending a circuit's output back around to one of its own inputs.
2. Q = 0 with Q-bar = 1, or Q = 1 with Q-bar = 0. In both, each gate's output is the opposite of its input.
3. With A = 0, Q can be 0 or 1, depending on what happened before. The output depends on the stored state as well as on A.

</details>

## Try it outside the lesson

**One thing to do today:** find something at home that stays as you left it after you let go, such as a wall light switch. Say what it is remembering.

**Worth keeping:** a loop lets a circuit's output depend on what happened before.

## Where this goes next

A ring of two NOT gates is the idea inside a common memory cell called SRAM. It keeps its bit in two inverters wired in a ring, with a few extra transistors to read and write it.

You can't change this ring from outside. [The SR latch](./02-the-sr-latch.md) swaps each NOT gate for a gate with a spare input, so you can set the bit or clear it.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
