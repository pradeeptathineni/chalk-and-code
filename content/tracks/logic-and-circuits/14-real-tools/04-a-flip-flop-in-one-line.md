---
id: logic-and-circuits.real-tools.a-flip-flop-in-one-line
title: "A flip-flop in one line"
summary: "Write a flip-flop, one bit of a register and a two-bit counter in Verilog, and see why every flip-flop in a block changes at the same moment."
level: 4
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: real-tools
prerequisites: [logic-and-circuits.real-tools.describe-a-circuit-in-text, logic-and-circuits.keeping-time.build-the-keeping-parts]
sims: [verilog-bench]
sources:
  - { title: "Wikipedia, Verilog", url: "https://en.wikipedia.org/wiki/Verilog", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Register-transfer level", url: "https://en.wikipedia.org/wiki/Register-transfer_level", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Icarus Verilog, documentation", url: "https://steveicarus.github.io/iverilog/", license: "GPL-2.0-or-later", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - write a flip-flop, a register bit and a two-bit counter in Verilog
> - say what `always @(posedge clk)` and `<=` mean
> - explain why the lines in a clocked block can be written in any order

## From earlier lessons

- From [Describe a circuit in text](./03-describe-a-circuit-in-text.md), unit 14: a line of Verilog is a wire and the gates that feed it, written down.
- From [Build it: a latch, a flip-flop, a register bit and a counter](../10-keeping-time/05-build-the-keeping-parts.md), unit 10: a flip-flop looks at D only on the tick, and in a counter the twos bit flips only when the ones bit is 1.

Does the order of assign lines change the circuit?

<details><summary>Answer</summary>

No.

</details>

## Start here

Five people sit in a circle, each holding one card. On the clap, everyone passes their card to the right. After the clap, does anyone hold two cards, or none?

No. Everyone still holds exactly one. Each person passed the card they held before the clap, and they all did it at the same moment.

Now suppose they went one at a time instead. The first person passes a card, so the second holds two, and picks one of them to pass on. It becomes a mess. What made the clap version work?

## The common wrong idea

"The lines inside a clocked block, a group of lines that act at each tick, run from top to bottom, so the second line sees what the first line just changed."

That is how the instructions of a program run, and the block has lines in an order, so it reads like one.

At a tick, every flip-flop looks at its input at the same moment, like the people in the circle. Each one takes what was there before the tick. No flip-flop sees another's new value until the next tick. The order of the lines on the page changes nothing.

## The idea

**A clocked block says what each flip-flop takes at the tick, and all of them take it at once.**

You built a flip-flop from two latches and a NOT gate. In Verilog it is one line.

```text
module flip_flop(
  input clk, d,
  output reg q
);
  always @(posedge clk)
    q <= d;
endmodule
```

Three things are new.

- `reg` marks a bit that remembers. A wire only carries what feeds it. A **reg** holds its value between ticks. Here the output q is a reg.
- `always @(posedge clk)` reads "every time clk rises". **posedge** is short for positive edge: the moment the clock goes from 0 to 1. That is the tick.
- `<=` reads "takes". `q <= d` says: at the tick, q takes the value d had just before it.

To take a value only some of the time, put a test in front.

```text
always @(posedge clk)
  if (load) q <= d;
```

When load is 0 the line does nothing, so q keeps what it has. That is the register bit you built from a multiplexer and a flip-flop, and the tool that counts gates finds exactly those two parts in it.

Several regs can share one block. The words `begin` and `end` group their lines. All the right sides are read first, using the values from before the tick. Then all the regs change together. That is the clap.

One honest difference from a real chip: on this bench every reg starts at 0. A real flip-flop wakes up holding 0 or 1 by chance. A real simulator is stricter still: it starts every reg at x, its mark for "unknown", and this lesson's counter would show x at every tick there, because flipping an unknown bit gives an unknown bit. That is why real parts have a reset pin, like MR on the counter's datasheet, and real designs use it before anything else.

## Play with it

[![Verilog bench simulation](../../../sims/verilog-bench/preview.png)](../../../sims/verilog-bench/index.html?mode=clock)

Open the sim: [Verilog bench](../../../sims/verilog-bench/index.html?mode=clock)

For parts that remember, the check runs the clock and changes the inputs in order, then draws what happened as a timing diagram. Each ring is a look at the output.

Try this:
1. The box holds a finished flip-flop. Press **Check my part**. In the picture, find a place where d changes and q does not. Why did q wait?
2. Press **One bit of a register** and check it as it stands. What does the first pink ring tell you?
3. Add the test for load, as in this lesson, and check again. What does "As gates" say now?
4. Press **A counter for two bits**. The ones bit is written. Add the line for twos: it flips only when ones is 1.
5. Swap your two lines inside the block, so twos comes first. Check again. Does the counter still count?
6. In the flip-flop, change `<=` to `=` and read what the bench says. Real Verilog allows `=` there, but it takes effect at once, line by line, which is the one-at-a-time circle. So this bench asks for `<=`. Change it back.

## Worked example

Write the counter's two lines from the counting rule.

| Step | What happens | Result |
|---|---|---|
| 1 | The ones bit flips at every tick | `ones <= ~ones;` |
| 2 | The twos bit flips only when ones is 1 | "twos becomes twos XOR ones" |
| 3 | Write that with the XOR mark | `twos <= twos ^ ones;` |
| 4 | Try it from 01: read both right sides first | `~ones` is 0, and `twos ^ ones` is 0 ^ 1, which is 1 |
| 5 | Then both change together | twos is 1 and ones is 0: the count is 10 |

The twos bit waits for ones to be 1 because adding 1 to a 1 carries into the twos place.

Step 4 is the clap. The line for twos used ones as it was before the tick, which was 1. If it had seen the new ones, 0, the twos bit would have stayed put, and the count would have gone from 01 to 00.

## Your turn (faded example)

Two regs, x and y, swap their values at every tick.

```text
always @(posedge clk) begin
  x <= y;
  y <= x;
end
```

1. Before a tick, x is 1 and y is 0. The right side of the first line is ___.
2. The right side of the second line is ___, because it uses x as it was ___ the tick.
3. After the tick, x is ___ and y is ___.
4. With the two lines written in the other order, the result is ___.

<details><summary>Answer</summary>

1. 0, the value of y.
2. 1, because it uses x as it was before the tick.
3. x is 0 and y is 1. They swapped.
4. The same. Both right sides are read before either reg changes.

</details>

## Say why

Why can two flip-flops swap their values in one tick? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Both read before either changes.
- So each takes the other's old value.

</details>

## Practice

1. What does `posedge clk` mean?

<details><summary>Answer</summary>

The moment clk goes from 0 to 1. It is the tick.

</details>

2. q is 1, d is 0 and load is 0. The clock ticks. What is q afterward, with `if (load) q <= d;`?

<details><summary>Answer</summary>

Still 1. The test fails, so the line does nothing and q keeps its value.

</details>

3. The two-bit counter reads 11. What are the two right sides at the next tick, and what does it read afterward?

<details><summary>Answer</summary>

`~ones` is 0, and `twos ^ ones` is 1 ^ 1, which is 0. Both change together, so it reads 00.

</details>

4. A learner declares `output q` and writes `always @(posedge clk) q <= d;`. The bench refuses it. What is missing?

<details><summary>Answer</summary>

The word reg. q is set at a tick, so it has to remember between ticks: `output reg q`.

</details>

5. Stretch, on paper, since the bench's parts have no clear input. Write a register bit that also has one: at a tick, if clear is 1 then q becomes 0, otherwise if load is 1 then q takes d.

<details><summary>Answer</summary>

One way:

```text
always @(posedge clk)
  if (clear) q <= 0;
  else if (load) q <= d;
```

The first test that passes wins, so clear beats load.

</details>

## Check yourself

1. What is the difference between a wire and a reg?
2. When do the regs in a clocked block change?
3. Which values do the right sides use?

<details><summary>Answer</summary>

1. A wire carries whatever feeds it. A reg holds its value between ticks.
2. All together, at the rise of the clock.
3. The values from just before the tick.

</details>

## Try it outside the lesson

**One thing to do today:** write your machine's program counter on paper as a Verilog block. At a tick it takes the bus if "PC in" is 1, and otherwise counts up by one if "PC count" is 1. You know every piece of it now.

**Worth keeping:** at the tick, every flip-flop takes what was there before it, all at once.

Keep it: Keep my Verilog, under the box, puts every part you wrote in your bright notebook, and they are back in the box the next time you open this lesson.

## Where this goes next

You finished the course when the processor you built ran a program you wrote. In this unit you went further with it, using the tools of the people who do this for a living: you read a chip's datasheet, found a fault in a capture of your own machine, and wrote your parts in the language real chips are designed in.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
