---
id: logic-and-circuits.keeping-time.build-the-keeping-parts
title: "Build it: a latch, a flip-flop, a register bit and a counter"
summary: "Build a D latch from gates, then use each finished part as a block in the next: two latches make a flip-flop, a flip-flop makes a register bit, two make a counter."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: keeping-time
prerequisites: [logic-and-circuits.keeping-time.counter, logic-and-circuits.choosing.build-the-choosing-parts, logic-and-circuits.remembering.sr-latch, logic-and-circuits.taking-away.subtracting-with-an-adder]
sims: [gate-bench]
sources:
  - { title: "Wikipedia, Flip-flop (electronics)", url: "https://en.wikipedia.org/wiki/Flip-flop_(electronics)", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Counter (digital)", url: "https://en.wikipedia.org/wiki/Counter_(digital)", license: "CC-BY-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - build a D latch from an SR latch and three gates
> - build a flip-flop from two latches, a register bit from a flip-flop, and a two-bit counter from two flip-flops
> - say why a part that remembers has to be tested in order, one change at a time

## From earlier lessons

- From [The counter: a register that counts](./04-the-counter.md), unit 10: a counter counts by itself and jumps when it is given a number.
- From [Build it: a multiplexer, a decoder and one bit of the ALU](../09-choosing/04-build-the-choosing-parts.md), unit 9: a part is built when every input has been tried.
- From [The SR latch](../06-remembering/02-the-sr-latch.md), unit 6: with S and R both 0, the latch holds its bit.
- From [Subtracting with an adder](../08-taking-away/02-subtracting-with-an-adder.md), unit 8: XOR with a control wire flips a bit on command.

What does a register do on a tick with its in signal off?

<details><summary>Answer</summary>

It keeps its byte.

</details>

## Start here

You have tested a flashlight and it works. Do you need to take it apart again before you use it tonight?

<details><summary>Answer</summary>

No. You already know this one: once something is tested, you can use it as one whole thing. This lesson does that with parts you built.

</details>

A builder lays one brick, then another on top, then a third. By the end of the day there is a wall. Tomorrow the builder does not think about bricks. The plan says "wall here, wall there, roof across".

At what moment did the bricks turn into a wall? When the wall could be trusted to stand, so it could be used without looking inside it.

The parts of this unit stack the same way: a latch, a flip-flop, a register, a counter. Which one is the brick, and what has to be true before you may stop looking inside it?

## The common wrong idea

"A block I did not open is a block I do not understand."

That would be true if the block had come from nowhere. On this bench a block appears only after you have built that part from smaller pieces and the bench has tested it. The flip-flop block is the flip-flop you made, closed up.

Closing it up is what lets you think about the next part. A register bit drawn as raw gates has fifteen of them. Drawn with blocks it has two parts and five wires.

## The idea

**Build a part once, test it, then use it as one block inside the next part.**

Each row uses the row above it.

| Part | Built from | The wiring |
|---|---|---|
| D latch | 1 NOT, 2 AND, 1 SR latch | Set comes from D AND Store. Reset comes from NOT D AND Store. |
| Flip-flop | 1 NOT, 2 D latches | The first latch stores while Clock is 0, the second while Clock is 1. |
| Register bit | 1 multiplexer, 1 flip-flop | In is the select. The multiplexer hands the flip-flop its own Q, or the bus. |
| Two-bit counter | 1 NOT, 1 XOR, 2 flip-flops | Ones takes NOT Ones. Twos takes Twos XOR Ones. |

**The D latch.** The SR latch from Unit 6 remembers, but it needs two wires, and setting both at once is not allowed. Two AND gates fix both problems. With Store at 0, both AND gates give 0, so the SR latch is left alone and holds. With Store at 1, exactly one of them gives 1: Set when D is 1, Reset when D is 0.

**The flip-flop.** Slot 1 is a NOT gate on Clock. Slot 2 is a latch with D from D and Store from slot 1. Slot 3 is a latch with D from slot 2 and Store from Clock. Q comes from slot 3. One latch is always shut, so D can never run straight through.

**The register bit.** The bench calls the wire that brings in the new bit **Bus**. For now it is only that input; [the bus unit](../12-the-bus/01-one-sender-at-a-time.md) shows what it is shared with. Slot 1 is a multiplexer: Select from In, A from slot 2, B from Bus. Slot 2 is a flip-flop: D from slot 1, Clock from Clock. The wire from slot 2 back to slot 1 is a loop, and it is safe, because the flip-flop only looks at its D at a tick. On the bench, put both parts in before you wire them, so each one can name the other. The counter has loops too, and is built the same way.

**The counter.** Counting in binary has one rule for each bit. The ones bit flips at every tick. The twos bit flips only when the ones bit is 1. "Flip" is NOT. "Flip only when" is XOR.

Testing changes too. A multiplexer gives the same output for the same inputs every time, so the bench could try its combinations in any order. A part that remembers depends on what happened before. So the bench runs a script: change one input, look, change another, look. A failed test now starts with the number of the look, and says what had just happened.

## Play with it

[![Gate bench simulation](../../../sims/gate-bench/preview.png)](../../../sims/gate-bench/index.html?mode=keeping)

Open the sim: [Gate bench: the keeping parts](../../../sims/gate-bench/index.html?mode=keeping)

The bench works as it did in Unit 9. The **Put in** buttons now offer blocks as well as gates, and each block has named pins. Flip Clock from 0 to 1 yourself to make a tick.

Try this:
1. Choose **A D latch** and build it from the table. Set Store to 1 and flip **D**. Then set Store to 0 and flip D again. What does Q do each time?
2. Press **Check my circuit**. How many looks does the script take?
3. Choose **A flip-flop**. Build it, set D to 1, and watch Q. Now flip Clock to 1. When did Q change?
4. Break it: swap the two Store wires, so the first latch stores from Clock and the second from the NOT gate, and check. Which look fails, and what had just happened?
5. Mend it. Choose **One bit of a register**. Put both parts in first, then wire them. With In at 0, set Bus to 1 and tick. Then set In to 1 and tick.
6. Choose **A counter for two bits**. Put all four parts in, then wire them. Tick four times and read Twos and Ones after each tick.
7. When all four say "built", press **Keep these circuits**.

## Worked example

A learner builds the flip-flop with no NOT gate. Both latches get their Store from Clock. The bench says: "Look 3: D changed while Clock was 1, which is not a tick. Q should be 1 and yours is 0."

| Look | What the script did | A real flip-flop | This circuit |
|---|---|---|---|
| 1 | D to 1, Clock still 0 | Q stays 0 | Q stays 0: both latches are shut |
| 2 | Clock to 1 | Q becomes 1 | Q becomes 1: both latches open, D runs through |
| 3 | D to 0, Clock still 1 | Q stays 1 | Q becomes 0: both latches are still open |

Looks 1 and 2 passed. The circuit is two latches that open together, which is one long latch. It follows D for as long as Clock is 1. The fix is the NOT gate, so that the first latch shuts at the moment the second one opens.

A test with only two looks would have passed this circuit.

## Your turn (faded example)

A counter on the bench has Ones wired right. Twos' flip-flop takes its D from the NOT gate too. It starts at 00.

1. At the first tick, Ones becomes ___.
2. At the same tick, Twos takes NOT Ones, and Ones was 0 just before the tick, so Twos becomes ___.
3. So after one tick the counter reads ___, and it should read ___.
4. The bench stops at look ___.
5. The right source for Twos' D is ___.

<details><summary>Answer</summary>

1. 1.
2. 1.
3. 11. It should read 01.
4. Look 1.
5. The XOR gate, whose pins come from Twos and Ones.

</details>

## Say why

Why must a remembering part be tested in order, step by step? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Its output depends on what came before.
- The same inputs can give different results after a different past.

</details>

## Practice

1. In the D latch, D is 0 and Store is 1. What do the two AND gates give, and what does the SR latch do?

<details><summary>Answer</summary>

The Set gate gives 0, because D is 0. The Reset gate gives 1, because NOT D is 1 and Store is 1. The SR latch is reset, so Q becomes 0.

</details>

2. In the D latch, why can Set and Reset never both be 1?

<details><summary>Answer</summary>

One AND gate takes D and the other takes NOT D. Those two are never 1 together, so at most one AND gate can give 1.

</details>

3. In the flip-flop, Clock is 0. Which latch is open, and can Q change?

<details><summary>Answer</summary>

The first latch is open and follows D. The second is shut, so Q cannot change.

</details>

4. A register bit holds 1. In is 0 and Bus is 0. What does the multiplexer hand the flip-flop, and what does Q hold after a tick?

<details><summary>Answer</summary>

It hands over the flip-flop's own Q, which is 1. After the tick Q is still 1. The bus was ignored.

</details>

5. Stretch. A three-bit counter needs a fours bit. When should the fours bit flip, and which gates would make its D?

<details><summary>Answer</summary>

It flips only when Twos and Ones are both 1, which is the tick from 011 to 100 and from 111 to 000. An AND gate takes Twos and Ones. An XOR gate takes Fours and that AND gate's output, and feeds the fours flip-flop.

</details>

## Check yourself

1. What does each new part in this lesson use as a block?
2. Why does the register bit's loop not run away?
3. Why does the bench test these parts with a script?

<details><summary>Answer</summary>

1. The latch uses the SR latch. The flip-flop uses the latch. The register bit uses the flip-flop and the multiplexer. The counter uses the flip-flop.
2. The flip-flop takes its D only at a tick, so the value goes around the loop once per tick.
3. What a remembering part does depends on what happened before, so the order of the changes matters.

</details>

## Try it outside the lesson

**One thing to do today:** build the flip-flop again from an empty bench, and say out loud which latch is open before and after you flip Clock.

**Worth keeping:** build it once, test it, then use it as a block.

## Where this goes next

The register in this course's machine is eight of your register bits side by side, sharing one In wire and one Clock. The next lesson, [Machines with states](./06-machines-with-states.md), puts gates around two flip-flops and gets a traffic light. After that the unit Memory lines up sixteen registers and uses a decoder to pick one of them.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
