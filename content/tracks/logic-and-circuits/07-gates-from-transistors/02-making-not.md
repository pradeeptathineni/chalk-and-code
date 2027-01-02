---
id: logic-and-circuits.gates-from-transistors.making-not
title: "Making NOT from two transistors"
summary: "Build a NOT gate from an n-type and a p-type transistor, and explain why the pair draws almost no current when the input stays at 0 or 1."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: gates-from-transistors
prerequisites: [logic-and-circuits.gates-from-transistors.transistor-as-a-switch, electricity.voltage-current-resistance.ohms-law, electricity.voltage-current-resistance.power-and-energy, logic-and-circuits.logic-gates.gates-from-switches]
sims: [transistor-switch]
sources:
  - { title: "Wikipedia, CMOS (complementary pairs of n-type and p-type transistors)", url: "https://en.wikipedia.org/wiki/CMOS", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Inverter (logic gate)", url: "https://en.wikipedia.org/wiki/Inverter_(logic_gate)", license: "CC-BY-SA-4.0", use: reference }
  - { title: "OpenStax College Physics 2e, 20.2 Ohm's Law: Resistance and Simple Circuits", url: "https://openstax.org/books/college-physics-2e/pages/20-2-ohms-law-resistance-and-simple-circuits", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "OpenStax College Physics 2e, 20.4 Electric Power and Energy", url: "https://openstax.org/books/college-physics-2e/pages/20-4-electric-power-and-energy", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grades 7–8"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - explain why this gate needs a way to pull its output high or low
> - build a NOT gate from a resistor and one transistor, and from two transistors
> - work out the current and power a resistor version wastes
> - say why the two-transistor version uses almost no steady current

## From earlier lessons

- From [The transistor as a switch](./01-transistor-as-a-switch.md), unit 7: the voltage on the gate opens or closes a separate path.
- From [Ohm's law](../../electricity/04-voltage-current-resistance/02-ohms-law.md), unit 5 of Electromagnetism: voltage = current × resistance.
- From [Power: how fast energy is used](../../electricity/04-voltage-current-resistance/04-power-and-energy.md), unit 5 of Electromagnetism: power = voltage × current.
- From [Gates made from switches](../02-logic-gates/01b-gates-from-switches.md), unit 2: a switch across the bulb makes NOT.

What does a NOT gate give for a 1?

<details><summary>Answer</summary>

0.

</details>

## Start here

A door with a spring closes by itself. You hold it open, then let go. What does the door do?

<details><summary>Answer</summary>

It closes. You already know this one: when nothing else acts on it, it goes back to its usual position. This lesson gives a wire a usual value too.

</details>

In the logic gates unit, NOT needed a trick. A switch sat across a bulb, and a resistor kept the battery safe. Now you have a switch that a voltage controls. Can you make NOT with it?

Try this one. Wire the supply to a resistor. Wire the resistor to a point called Q. Wire Q to an n-type transistor, and wire the transistor to ground. The transistor's gate is A.

Predict Q for A = 0 and for A = 1. When A = 1, trace the path from the supply to ground. What happens if a billion gates draw current that way?

## The common wrong idea

"When the transistor is off, the output is 0."

It feels right because "off" and 0 sound like the same thing.

OFF tells you the transistor has opened the path to ground. What else is Q connected to?

Leave out the resistor for a moment. When A = 0, the transistor is OFF, so Q **floats**, joined to neither side. It may hold its old voltage for a while. A change in voltage on a nearby wire can shift it.

Put the resistor back. Now Q has a path to the supply, so it rises to 1.

## The idea

**Two transistors that take turns make NOT: one joins the output to the supply while the other is cut off.**

A **pull-up** gives Q a path to the supply. A **pull-down** gives it a path to ground.

Here the resistor pulls Q up. When the n-type transistor turns ON, it pulls Q down. Treat the ON transistor as a wire. Even with the resistor still connected, Q sits at ground.

Assume nothing else draws current from Q. Here's what happens once Q settles.

| A | n-type | Q | Current |
|---|---|---|---|
| 0 | OFF | 1 (through the resistor) | none |
| 1 | ON | 0 (through the n-type) | flows all the time |

The truth table is NOT. But look at the last column. When A = 1, there's a path from the supply, through the resistor and the transistor, to ground. It's complete, so current flows for as long as A stays 1. That wastes energy as heat.

The fix is to replace the resistor with a p-type transistor. Both gates connect to A.

| A | p-type (on at 0) | n-type (on at 1) | Q |
|---|---|---|---|
| 0 | ON | OFF | 1 (pulled up) |
| 1 | OFF | ON | 0 (pulled down) |

Exactly one transistor is ON in each row. One connects Q to the supply or ground, and the other breaks the path between them. In a real gate, a little current leaks through. While A changes, both transistors may conduct briefly.

This pairing is called **CMOS**, short for complementary metal-oxide-semiconductor. "Complementary" means the two types respond to opposite inputs. The p-type turns ON at 0 and the n-type at 1.

That's the NOT gate you draw as a triangle with a small circle on its tip.

## Play with it

[![Transistor switches make gates simulation](../../../sims/transistor-switch/preview.png)](../../../sims/transistor-switch/index.html)

Open the sim: [Transistor switches make gates](../../../sims/transistor-switch/index.html)

Pick **NOT**. Click a transistor, use the buttons, or press **A** to flip the input. Press **1** to **4** to switch circuits.

Try this:
1. Set A to 0, then to 1. In each row, which transistor is ON? Is it ever both?
2. Follow the wire from Q. Is it yellow or blue, and what does that color say about what Q is joined to?
3. Press **Try every row** and watch the "Transistors ON" readout. How many are ON at once?
4. Pick **One transistor** and set A to 0. The wire below the lamp is yellow, because it still connects to the supply through the lamp. The path to ground is open, so the lamp stays dark. Switch back to **NOT**. What pulls Q up when A = 0?

## Worked example

The resistor NOT runs on a 5 V supply with a 1 kΩ resistor. When A = 1, how much current flows, and how much power turns into heat? Treat an ON transistor as a plain wire.

1. Find the voltage across the resistor. The transistor is a wire, so Q sits at ground. The whole 5 V is across the resistor.
2. Use Ohm's law, $I = V / R$. So $I = 5 / 1000 = 0.005$ A, which is 5 mA.
3. Find the power, $P = V \times I = 5 \times 0.005 = 0.025$ W, which is 25 mW.
4. Check A = 0. The transistor is OFF, so there is no complete path and the current is 0.
5. Scale it up. One inverter wastes 25 mW. If a million inverters all have A = 1, they waste $10^6 \times 25$ mW = 25,000,000 mW = 25,000 W, or 25 kW.

## Your turn (faded example)

The same circuit has a 2 kΩ resistor, still with 5 V and A = 1.

1. The voltage across the resistor is ___ V.
2. The current is $I = V / R$ = ___ A.
3. The power is $P = V \times I$ = ___ W.
4. How did the bigger resistor affect the power wasted?

<details><summary>Answer</summary>

The transistor still holds Q at ground, so the full 5 V is across the resistor. The current is $5 / 2000 = 0.0025$ A, or 2.5 mA. The power is $5 \times 0.0025 = 0.0125$ W, or 12.5 mW. Doubling the resistance halves the current. At the same voltage, that cuts the wasted power in half while A = 1.

</details>

## Say why

Why use two opposite transistors and not one with a resistor? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- One joins the output to the supply or to ground while the other breaks the opposite path.
- So no current flows steadily from supply to ground.

</details>

## Practice

1. Fill in the table for the two-transistor NOT: A, p-type state, n-type state, and Q.

<details><summary>Answer</summary>

A = 0: p-type ON, n-type OFF, Q = 1. A = 1: p-type OFF, n-type ON, Q = 0. The p-type pulls Q up to the supply in the first row. The n-type pulls Q down to ground in the second.

</details>

2. Wire two of these NOT gates in a row. Q of the first goes to the gates of the second. Start with A = 1 and follow both outputs.

<details><summary>Answer</summary>

The first gate has A = 1, so its n-type is ON and its Q is 0. That 0 is the input of the second gate, whose p-type turns ON and gives Q = 1. So A = 1 gives a final output of 1. Two NOTs cancel.

</details>

3. Someone says, "Just use a bigger resistor in the one-transistor NOT, so it wastes less." It does waste less. Why isn't that the fix?

<details><summary>Answer</summary>

A bigger resistor passes less current, so it charges the next gate's input more slowly. The output takes longer to rise to 1, so the gate is slower. It also still wastes power whenever A = 1. The p-type gives Q a low-resistance path to the supply when A = 0. When A = 1, it cuts off that path.

</details>

4. Stretch. In the two-transistor circuit, what if the p-type's gate were wired to A and the n-type's gate to a different input B? Look at the row A = 0 and B = 1.

<details><summary>Answer</summary>

With A = 0 the p-type is ON. With B = 1 the n-type is ON. Both are closed, so there's a complete path from supply to ground with only the transistors in it. A large current flows, and the part heats up. That's why in a NOT gate both gates share the same input. In the next lesson, you'll wire transistors in series and in parallel so each input row connects Q to either the supply or ground, never both.

</details>

## Check yourself

1. Why can't an output wire just be left connected to nothing when a transistor is OFF?
2. In the two-transistor NOT, how many transistors are ON in each row of the truth table?
3. What does the "C" in CMOS stand for, and what does it mean here?

<details><summary>Answer</summary>

1. It would float, so it wouldn't be a reliable 0 or 1. It must be joined to the supply or to ground.
2. Exactly one. At A = 0 only the p-type is ON, and at A = 1 only the n-type is ON.
3. Complementary. The same input turns one transistor ON and the other OFF, so Q gets pulled in only one direction in each row.

</details>

## Try it outside the lesson

**One thing to do today:** draw the two-transistor NOT gate on paper and mark which switch is ON when A is 0, then when A is 1.

**Worth keeping:** one transistor pulls Q to the supply or to ground while the other breaks the opposite path.

## Where this goes next

In [Making AND](./03-making-and.md), you'll see why NAND takes fewer transistors than AND.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
