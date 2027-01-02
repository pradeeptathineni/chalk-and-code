---
id: electricity.parts-with-personality.inside-a-diode
title: "Inside a diode: what a semiconductor is"
summary: "See why a diode lets current through one way only, read its curve, and say why a blue LED needs more voltage than a red one."
level: 3
tags: [physics, electricity, diode, semiconductor]
track: electricity
unit: parts-with-personality
prerequisites: [electricity.parts-with-personality.leds, electricity.what-is-electricity.charge, electricity.what-is-electricity.free-electrons, electricity.voltage-current-resistance.loop-rule]
sims: [diode-lab]
sources: []
audience: ["grades 6\u20138 and up"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - say what makes silicon a semiconductor, and what the P side and the N side of a diode are
> - explain why a diode conducts one way and blocks the other
> - read a diode's curve and find its knee
> - say why a blue LED needs more voltage than a red one

## From earlier lessons

- From [LEDs: one way, and not too much](./01-leds.md), unit 8: an LED is a one-way part: longer leg to +.
- From [Charge: two kinds that balance](../01-what-is-electricity/01-charge.md), unit 2: like charges push apart and unlike charges pull together.
- From [What is already in the wire](../01-what-is-electricity/01b-free-electrons.md), unit 2: a metal's own electrons are free to move.
- From [The loop rule: every loop adds to zero](../04-voltage-current-resistance/06b-loop-rule.md), unit 5: up equals down around every loop.

A 9 V battery feeds a part that holds 0.7 V and a resistor. What is across the resistor?

<details><summary>Answer</summary>

8.3 V.

</details>

## Start here

A bike tire valve lets air in but does not let it back out. Is that one-way or two-way?

<details><summary>Answer</summary>

One-way. You already know this one. A diode does the same for current, with no moving part.

</details>

An LED lights one way round and stays dark the other way. A resistor doesn't care. Both are small solid lumps with two legs, and nothing inside either one moves that you could see.

What could be different inside the LED? Write down a guess before reading on.

## The common wrong idea

"A diode has a tiny valve or flap inside that shuts when the current tries to go backward."

It feels right because one-way things in everyday life work that way: a bike tire's valve, a turnstile, a cat flap.

A diode has no moving parts. It's one crystal with two halves that were made slightly different. Where the halves meet, a thin layer forms that has nothing in it to carry current. A battery one way round closes that layer. The other way round widens it.

## The idea

### A material that is in between

Copper conducts because each of its atoms has an electron that is free to wander. Glass doesn't, because all of its electrons are held in place.

**Silicon** is in between, which is why it's called a **semiconductor**. Each silicon atom has four outer electrons, and in a crystal every one of them is busy holding on to a neighbor. Pure silicon conducts very poorly. What makes it useful is that you can change that by adding a pinch of something else.

### Two ways to add a pinch

- Mix in a few atoms that have **five** outer electrons, such as phosphorus. Four are used up holding neighbors. The fifth has no job and is free to move. This is **N-type** silicon: it has spare electrons, which carry negative charge.
- Mix in a few atoms that have **three**, such as boron. Now one bond is short an electron. That gap is called a **hole**. An electron next door can hop into it, which leaves a new hole where that electron was. The hole moves along like the empty seat in a row when everyone shifts over. This is **P-type** silicon: its holes act like moving positive charges.

A few added atoms in a million are enough. Both kinds conduct, and neither one cares about direction yet.

### Join them, and a layer empties

A diode is one crystal that is P-type on one side and N-type on the other. The line where they meet is the **junction**.

Right at the junction, spare electrons from the N side wander across and drop into holes on the P side. Each time that happens, a free electron and a hole are both gone. Soon a thin layer on both sides of the junction has no free electrons and no holes. Call it the **empty layer**. Nothing in it can carry current.

The crossing also stops itself. The electrons that crossed leave charged atoms behind, and the charged atoms on both sides hold the next electrons back. The layer stays thin, and it stays.

### One way: the layer closes

Connect a battery with its + end to the P side. It pushes holes toward the junction from one side and electrons toward it from the other. The empty layer narrows.

At first only a trickle gets through. Then, over a small range of voltage, the layer closes and the current shoots up. That bend is the **knee**. For a silicon diode it's at about 0.6 volts. Past the knee, electrons and holes pour toward the junction and meet there, and the battery keeps supplying more of both.

### The other way: the layer widens

Turn the battery around. Now it pulls holes and electrons away from the junction. The empty layer gets wider, and nothing crosses. Only a tiny leak is left. In silicon it is millions of times smaller than the forward current. In germanium, another semiconductor, it is thousands of times smaller.

### The curve

Plot current against the voltage across the diode and you get a curve that lies flat along zero and then turns almost straight up. Past the knee, the curve is so steep that the voltage across the diode hardly changes, whatever the current. So in a circuit, a conducting silicon diode keeps about 0.6 to 0.8 volts for itself, and the rest of the battery's voltage lands on whatever else is in the row.

The curve has no sharp corner. Every 0.05 volts more multiplies the current by about 2.7, all the way along. It looks like a corner only because the current starts out too small to see.

### Why LEDs come in colors

Each time an electron drops into a hole, it gives up some energy. In silicon that becomes a little heat. In the materials LEDs are made from, it comes out as light.

How much energy each drop gives depends on the material, and that sets both the color and the knee. Red light takes the least energy, so a red LED's knee is low, about 1.8 volts. Blue light takes more, so a blue LED's knee is near 3 volts. A germanium diode, at about 0.25 volts, and a silicon one give out no light you can see.

### Turning back-and-forth into one-way

The electricity in a wall socket swings back and forth many times a second. Put a diode in the way and only the swings in one direction get through. This is called **rectifying**, and it's the first step inside every phone charger. It's also how a radio recovers a message, in [Getting the message back](../../invisible-world/05-signals-through-the-air/04-getting-the-message-back.md).

The diode keeps its knee voltage each time. For a big swing that hardly matters. For a small one, it can be most of the signal.

## Play with it

[![Diode lab simulation](../../../sims/diode-lab/preview.png)](../../../sims/diode-lab/index.html)

Open the sim: [Diode lab](../../../sims/diode-lab/index.html)

Try this:
1. Slide the battery up slowly from 0 to 1 V. Watch the empty layer and the dot on the curve. At what battery voltage does the current pass 1 mA?
2. Set the battery to 3 V. How many volts does the diode keep, and how many land on the resistor? Add them.
3. Slide the battery down to −6 V. What happens to the empty layer? Read the current. It's in µA, millionths of an amp.
4. Press **Germanium** and set the battery to 0.5 V. Compare the current with silicon's at the same setting.
5. Press **Red LED**, then **Blue LED**. For each, find the lowest battery voltage that gives 1 mA or more. Which needs more?
6. Press **Back and forth**, then **Silicon**. Bring the swing size down to 1 V. How much of each upward swing reaches the resistor? Press **Germanium** and compare.

### With real parts

You need two AA cells in a holder, a red LED, a white or blue LED, a 330 Ω resistor, and clip wires. Batteries only.

1. Put the red LED and the resistor in a row across both cells, long leg toward +. It lights.
2. Turn the LED around. It's dark. Nothing is damaged: the empty layer has widened.
3. Use one cell, 1.5 volts, with the red LED the right way round. It stays dark or barely glows. Why?
4. Go back to two cells and swap in the white or blue LED. It's dim or dark on cells that are a little used. What does that tell you about its knee?

## Worked example

A silicon diode and a 100 Ω resistor are in a row across a 3 V battery, the conducting way round. How much current flows?

1. The diode is past its knee, so it keeps about 0.76 V. (The diode lab gives this number.)
2. The resistor gets the rest: 3 − 0.76 = 2.24 V.
3. Ohm's law for the resistor: 2.24 V ÷ 100 Ω = 0.0224 A, which is 22.4 mA.
4. They're in a row, so the same 22.4 mA goes through the diode.

Turn the diode around and step 1 changes: the diode keeps all 3 V, the resistor gets none, and the current is a few billionths of an amp.

## Your turn (faded example)

A red LED keeps 2 V when it's lit. It's in a row with a 100 Ω resistor across a 6 V battery.

1. The resistor gets 6 − ___ = ___ V.
2. The current is ___ V ÷ 100 Ω = ___ A, which is ___ mA.
3. The LED is turned around. The current is now about ___.

<details><summary>Answer</summary>

The resistor gets 6 − 2 = 4 V. The current is 4 ÷ 100 = 0.04 A, which is 40 mA. Turned around, the LED blocks, and the current is about zero. (40 mA is too much for a small LED, which is why real circuits use a bigger resistor.)

</details>

## Say why

Why does a diode pass current only one way? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- At the junction there is a layer with no free carriers.
- A battery one way narrows that layer, and the other way widens it.

</details>

## Practice

1. What is a hole, and how does it move?

<details><summary>Answer</summary>

A gap in a bond where an electron is missing. A neighboring electron hops in, which leaves a gap where that electron was, so the gap travels. It acts like a moving positive charge.

</details>

2. Why does nothing in the empty layer carry current?

<details><summary>Answer</summary>

Near the junction the free electrons have dropped into the holes. With no free electrons and no holes left there, nothing can move charge across.

</details>

3. Which end of the battery goes to the P side for the diode to conduct, and why?

<details><summary>Answer</summary>

The + end. It pushes the holes toward the junction, and the − end pushes the electrons toward it from the other side, so the empty layer closes.

</details>

4. A signal swings 0.3 V each way. Would you rectify it with a silicon diode or a germanium one?

<details><summary>Answer</summary>

Germanium. Its knee is about 0.25 V, so some of each swing gets through. A silicon diode's knee is about 0.6 V, more than the whole swing, so almost nothing would.

</details>

5. Transfer: a solar cell is a large, flat diode. Light knocks electrons loose near the junction. Which way do you think the built-in push at the junction sends them, and what could that be used for?

<details><summary>Answer</summary>

The charged atoms in the empty layer push loose electrons to the N side and holes to the P side. That separates charge, like a battery does, so a wire joined across the cell carries a current. The junction that blocks in a diode is the part that drives the current in a solar cell.

</details>

## Check yourself

1. What are the P side and the N side?
2. What happens to the empty layer with the battery each way round?
3. Why does a blue LED need more voltage than a red one?

<details><summary>Answer</summary>

1. Two halves of one crystal. The P side has holes, from added atoms with three outer electrons. The N side has spare electrons, from added atoms with five.
2. With + on the P side it closes, and current flows. The other way it widens, and almost nothing flows.
3. Each electron that drops into a hole gives out one bit of light, and blue light takes more energy than red. The voltage has to supply it.

</details>

## Try it outside the lesson

**One thing to do today:** look at one LED light near you and name its color, then say how the voltage it needs compares with a red one's.

**Worth keeping:** a diode has no moving parts: the empty layer at its junction closes one way round and widens the other.

## Where this goes next

- [Motors](./02-motors-and-buzzers.md)
- [Unit 6: The transistor](../06-the-transistor/index.md), which is built from the same two kinds of silicon
- [Light comes in packets](../../invisible-world/04-light-we-cant-see/07-light-comes-in-packets.md), for why an LED's color and its voltage go together
- [Electricity track](../index.md)

## Sources and credits

The diode lab, its numbers, and the activities are original.
