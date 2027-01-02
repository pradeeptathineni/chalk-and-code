---
id: logic-and-circuits.keeping-time.d-latch
title: "The D latch: what to store, and when"
summary: "Put two AND gates and a NOT gate in front of the SR latch, so one wire carries the bit to remember and another says when to take it."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: keeping-time
prerequisites: [logic-and-circuits.choosing.alu, logic-and-circuits.remembering.sr-latch, logic-and-circuits.logic-gates.and-or-not]
sims: [logic-parts]
sources:
  - { title: "Wikipedia, Flip-flop (electronics): Gated D latch", url: "https://en.wikipedia.org/wiki/Flip-flop_(electronics)#Gated_D_latch", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 15
---

> **After this lesson you can:**
> - say what the D and store wires of a D latch do
> - say what Q is after any sequence of changes to D and store
> - build a D latch from an SR latch, two AND gates and a NOT gate

## From earlier lessons

- From [The ALU: one part that adds, subtracts and reports](../09-choosing/03-the-alu.md), unit 9: the ALU is always answering, and keeps nothing.
- From [The SR latch](../06-remembering/02-the-sr-latch.md), unit 6: with S and R both 0, the latch holds its bit.
- From [AND, OR, and NOT gates](../02-logic-gates/01-and-or-not.md), unit 2: AND needs every input, and NOT flips.

What must S and R be for an SR latch to hold?

<details><summary>Answer</summary>

Both 0.

</details>

## Start here

You take a photo of a friend who is waving. The friend keeps waving after the click. Does the photo change?

No. The camera took what was in front of it at the moment you pressed the button, and it kept that. What the friend does afterwards never reaches the photo.

A photo needs two things: something to look at, and a button that says "now". Can a latch work the same way?

## The common wrong idea

"To remember a 1 you press set, and to remember a 0 you press reset. That is as short as it gets."

That is how the SR latch from Unit 6 works, and it does work.

But the bit a computer wants to keep arrives on a single wire, such as one answer bit from the ALU. Nobody is there to decide which of two buttons to press. The circuit needs one input for the bit and one for the moment.

## The idea

**A D latch has one wire for the bit to remember and one wire that says when to take it.**

The bit comes in on **D**, for data. The second wire is called **store**. The output is Q, as before.

- While store is 1, Q follows D. Whatever D does, Q does.
- When store drops to 0, Q stays as it was at that moment, and D is ignored.

The **D latch** is the SR latch with three gates in front of it:

- An AND gate makes set: D AND store.
- A NOT gate turns D over.
- A second AND gate makes reset: NOT D AND store.

With store at 0 both AND gates give 0, so the SR latch gets neither set nor reset and holds. With store at 1, a D of 1 presses set and a D of 0 presses reset.

| Store | D | Set | Reset | Q |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | holds |
| 0 | 1 | 0 | 0 | holds |
| 1 | 0 | 0 | 1 | 0 |
| 1 | 1 | 1 | 0 | 1 |

The NOT gate does one more useful thing. Set and reset can never both be 1, because D and NOT D are never both 1. The forbidden input of the SR latch can't happen.

## Play with it

[![Parts of a computer simulation](../../../sims/logic-parts/preview.png)](../../../sims/logic-parts/index.html?mode=latch)

Open the sim: [The D latch](../../../sims/logic-parts/index.html?mode=latch)

D is at the top left and store is in the middle. A lit wire carries a 1. Tap D or store to flip it, or use the buttons.

Try this:
1. D is 1 and store is 0. What is Q? Flip **D** twice. Does Q change?
2. Press **Store** so it reads 1. What is Q now?
3. With store at 1, flip **D** a few times. Watch the set and reset wires take turns.
4. Leave D at 1 and drop store to 0. Then flip D to 0. What is Q?
5. Make the latch remember a 0. Which wire do you change first?
6. Try to light the set wire and the reset wire together. Can you?

## Worked example

Store and D change in this order. Q starts at 0. Find Q after each step.

| Step | Change | Store | D | Q | Why |
|---|---|---|---|---|---|
| 1 | D goes to 1 | 0 | 1 | 0 | store is 0, so D is ignored |
| 2 | store goes to 1 | 1 | 1 | 1 | the latch is open and D is 1 |
| 3 | D goes to 0 | 1 | 0 | 0 | still open, so Q follows |
| 4 | D goes to 1 | 1 | 1 | 1 | still open, so Q follows |
| 5 | store goes to 0 | 0 | 1 | 1 | shut: Q keeps what it had |
| 6 | D goes to 0 | 0 | 0 | 1 | shut, so D is ignored |

Q ends at 1, the value D had at the moment store dropped.

## Your turn (faded example)

Q starts at 1. D is 0 and store is 0.

1. Q is ___, because store is ___.
2. Store goes to 1. Q becomes ___.
3. D goes to 1. Q becomes ___.
4. Store goes to 0, then D goes to 0. Q is ___.
5. The value Q holds is the value D had when ___.

<details><summary>Answer</summary>

1. 1, because store is 0 and the latch holds.
2. 0. The latch opens and D is 0.
3. 1. It is still open, so Q follows D.
4. 1. The latch shut while D was 1.
5. Store dropped to 0.

</details>

## Say why

Why can a D latch never get set and reset at the same time? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Set comes from D and reset from NOT D.
- Only one of those can be 1.

</details>

## Practice

1. Store is 1 and D is 0. What are set, reset and Q?

<details><summary>Answer</summary>

Set is 0, reset is 1 and Q is 0. With store at 1, a D of 0 goes through the NOT gate and presses reset.

</details>

2. Store is 0. D flips ten times. How many times does Q change?

<details><summary>Answer</summary>

None. With store at 0 both AND gates give 0, so the SR latch is told nothing and holds.

</details>

3. Why can set and reset never both be 1 in a D latch?

<details><summary>Answer</summary>

Set needs D to be 1 and reset needs NOT D to be 1, which means D is 0. D can't be both at once.

</details>

4. Stretch. Store is held at 1 while D wobbles 0, 1, 0, 1. What does Q do, and why might that be a problem for a part that should hold one steady value?

<details><summary>Answer</summary>

Q wobbles with it: 0, 1, 0, 1. While store is 1 the latch is an open door and remembers nothing. To catch one value, store has to be 1 for only a short moment. The next lesson builds a part that does exactly that.

</details>

## Check yourself

1. What does the D wire carry?
2. When does Q follow D?
3. What does Q do when store drops to 0?

<details><summary>Answer</summary>

1. The bit to remember.
2. While store is 1.
3. It keeps the value it had at that moment.

</details>

## Try it outside the lesson

**One thing to do today:** in the simulation, store a 1, then store a 0, and say out loud which wire you moved and when.

**Worth keeping:** D says what, store says when.

## Where this goes next

While store is 1 the latch follows every wobble of D. The next lesson, [The clock and the flip-flop](./02-the-clock-and-the-flip-flop.md), shrinks "when" to a single moment.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
