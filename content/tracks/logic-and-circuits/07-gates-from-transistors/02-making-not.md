---
id: logic-and-circuits.gates-from-transistors.making-not
title: "Making NOT from two transistors"
summary: "Build a NOT gate from an n-type and a p-type transistor, and explain why the pair wastes no current."
level: 3
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: gates-from-transistors
prerequisites: [logic-and-circuits.gates-from-transistors.transistor-as-a-switch]
sims: [transistor-switch]
sources:
  - { title: "Wikipedia, CMOS (complementary pairs of n-type and p-type transistors)", url: "https://en.wikipedia.org/wiki/CMOS", license: "CC-BY-SA-4.0", use: reference }
  - { title: "Wikipedia, Inverter (logic gate)", url: "https://en.wikipedia.org/wiki/Inverter_(logic_gate)", license: "CC-BY-SA-4.0", use: reference }
  - { title: "OpenStax College Physics 2e, 20.2 Ohm's Law: Resistance and Simple Circuits", url: "https://openstax.org/books/college-physics-2e/pages/20-2-ohms-law-resistance-and-simple-circuits", license: "CC-BY-4.0", use: reference }
  - { title: "OpenStax College Physics 2e, 20.4 Electric Power and Energy", url: "https://openstax.org/books/college-physics-2e/pages/20-4-electric-power-and-energy", license: "CC-BY-4.0", use: reference }
---

> **After this lesson you can:**
> - explain why the output of a gate must always connect to the supply or to ground
> - build a NOT gate from a resistor and one transistor, and from two transistors
> - work out the current and power a resistor version wastes
> - say why the two-transistor version uses almost no steady current

## Start here

In the logic gates unit, NOT needed a trick. A switch sat across a bulb, and a resistor kept the battery safe. Now you have a switch that a voltage controls. Can you make NOT with it?

Try this one. Wire the supply to a resistor. Wire the resistor to a point called Q. Wire Q to an n-type transistor, and wire the transistor to ground. The transistor's gate is A.

Predict Q for A = 0 and for A = 1. Then answer a harder question. When A = 1, how much current flows from the supply to ground, and is that a good thing to have in a chip with a billion of these?

## The common wrong idea

"When the transistor is off, the output is 0."

It feels right because "off" and "0" sound like the same word.

They aren't. OFF means the path is disconnected. A wire that connects to nothing doesn't sit at 0 volts. It **floats**. It can drift to any voltage, and a nearby wire can push it around. An output has to be a real 1 or a real 0, so it must always be joined to the supply (for 1) or to ground (for 0).

Take the resistor wiring above and remove the resistor. When A = 0, the transistor is OFF, and Q joins nothing. It floats. The resistor fixes that. It gives Q a path up to the supply.

## The idea

An output needs one of two connections.

- **Pull up:** a path from Q to the supply. Then Q = 1.
- **Pull down:** a path from Q to ground. Then Q = 0.

In the resistor circuit, the n-type is the pull-down. The resistor is the pull-up.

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

Exactly one transistor is ON in each row. Q always has a connection, and there's never a complete path from supply to ground. So no steady current flows. A little flows while Q switches, and tiny leaks add up, but the steady waste is close to zero. This pairing is called **CMOS**, short for complementary metal-oxide-semiconductor. "Complementary" means the n-type and p-type are opposites. Nearly every chip is built this way.

You know this gate already. It's the triangle with the small circle: NOT.

## Play with it

<iframe src="../../../sims/transistor-switch/index.html" title="Transistor switches make gates simulation" width="100%" height="760" loading="lazy" style="border:0;border-radius:8px"></iframe>

[Open the sim on its own page](../../../sims/transistor-switch/index.html)

Pick **NOT**. Click a transistor, use the buttons, or press **A** to flip the input. Press **1** to **4** to change circuit.

Try this:
1. Set A to 0, then to 1. In each row, which transistor is ON? Is it ever both?
2. Follow the wire from Q. Is it yellow or blue, and what does that color say about what Q is joined to?
3. Press **Try every row** and watch the "Transistors ON" readout. How many are ON at once?
4. Pick **One transistor** and set A to 0. The wire below the lamp is gray, because it joins neither the supply nor ground. Compare with NOT, where the wire at Q is always yellow or blue.

## Worked example

The resistor NOT runs on a 5 V supply with a 1 kΩ resistor. When A = 1, how much current flows, and how much power turns into heat? Treat an ON transistor as a plain wire. These are toy numbers.

1. Find the voltage across the resistor. The transistor is a wire, so Q sits at ground. The whole 5 V is across the resistor.
2. Use Ohm's law, $I = V / R$. So $I = 5 / 1000 = 0.005$ A, which is 5 mA.
3. Find the power, $P = V \times I = 5 \times 0.005 = 0.025$ W, which is 25 mW.
4. Check A = 0. The transistor is OFF, so there is no complete path and the current is 0.
5. Scale it up. One inverter wastes 25 mW. A million of them, each with A = 1, waste $10^6 \times 25$ mW = 25,000 mW = 25 W. That's as much heat as a 25-watt bulb gives off. The pair of transistors needs no resistor, so it avoids this.

## Your turn (faded example)

The same circuit has a 2 kΩ resistor, still with 5 V and A = 1.

1. The voltage across the resistor is ___ V.
2. The current is $I = V / R$ = ___ A.
3. The power is $P = V \times I$ = ___ W.
4. Did the bigger resistor help or hurt?

<details><summary>Answer</summary>

The voltage is 5 V. The current is $5 / 2000 = 0.0025$ A, or 2.5 mA. The power is $5 \times 0.0025 = 0.0125$ W, or 12.5 mW. It wastes half as much, so it helps. But it still wastes power all the time, and Practice 3 shows what else it costs.

</details>

## Practice

1. Fill in the table for the two-transistor NOT: A, p-type state, n-type state, and Q.

<details><summary>Answer</summary>

A = 0: p-type ON, n-type OFF, Q = 1. A = 1: p-type OFF, n-type ON, Q = 0. One is ON in each row, and Q always has a connection to the supply or ground.

</details>

2. Wire two of these NOT gates in a row. Q of the first goes to the gates of the second. Start with A = 1 and follow both outputs.

<details><summary>Answer</summary>

The first gate has A = 1, so its n-type is ON and its Q is 0. That 0 is the input of the second gate, whose p-type turns ON and gives Q = 1. So A = 1 gives a final output of 1. Two NOTs cancel. This matches the cancelling you saw with two NOT gates in the first logic gates lesson.

</details>

3. Someone says, "Just use a bigger resistor in the one-transistor NOT, so it wastes less." It does waste less. Why isn't that the fix?

<details><summary>Answer</summary>

A bigger resistor passes less current, so it fills the next gate's input with charge more slowly. The output takes longer to rise to 1, so the gate is slower. It also still wastes power whenever A = 1. The p-type has neither problem, because when it's ON it connects Q to the supply with little resistance.

</details>

4. Stretch. In the two-transistor circuit, what if the p-type's gate were wired to A and the n-type's gate to a different input B? Look at the row A = 0 and B = 1.

<details><summary>Answer</summary>

With A = 0 the p-type is ON. With B = 1 the n-type is ON. Both are closed, so there's a complete path from supply to ground with only the transistors in it. A large current flows, and the part heats up. That's why in a NOT gate both gates share the same input. In the next lesson, two inputs are handled by wiring the transistors in series and in parallel so that this never happens.

</details>

## Check yourself

1. Why can't an output wire just be left connected to nothing when a transistor is OFF?
2. In the two-transistor NOT, how many transistors are ON at once?
3. What does the "C" in CMOS stand for, and what does it mean here?

<details><summary>Answer</summary>

1. It would float, so it wouldn't be a reliable 0 or 1. It must be joined to the supply or to ground.
2. Exactly one. At A = 0 only the p-type is ON, and at A = 1 only the n-type is ON.
3. Complementary. The n-type and p-type are opposites, and one is always ON while the other is OFF.

</details>

## Where this goes next

NOT is the easy gate. Next, [Making AND](./03-making-and.md) uses the same trick for two inputs, and finds out why AND is harder than NAND.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
