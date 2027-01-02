---
id: invisible-world.waves.a-circuit-that-rings
title: "A circuit that rings"
summary: "Join a capacitor to a coil and watch energy swing between them at a frequency the two parts set."
level: 3
tags: [physics, electromagnetism, resonance, capacitor, inductor, frequency]
track: invisible-world
unit: waves
prerequisites: [invisible-world.magnets-and-electricity.inductors, electricity.fields-and-voltage.capacitors, electricity.fields-and-voltage.filling-and-emptying, invisible-world.waves.measuring-waves]
sims: [ringing]
sources:
  - { title: "OpenStax University Physics Volume 2, 14.5 Oscillations in an LC Circuit", url: "https://openstax.org/books/university-physics-volume-2/pages/14-5-oscillations-in-an-lc-circuit", license: "CC-BY-4.0", use: reference }
audience: ["grades 8–12"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - explain why a capacitor and a coil pass energy back and forth
> - predict what a bigger coil or a bigger capacitor does to the frequency
> - say why the ringing dies away, and what would keep it going

## From earlier lessons

- From [Inductors: coils that resist a change](../02-magnets-and-electricity/07-inductors.md), unit 7: a coil's current can't jump.
- From [Capacitors: holding charge apart](../../electricity/08-fields-and-voltage/04-capacitors.md), unit 6: a capacitor holds charge apart, and charge = capacitance × voltage.
- From [Filling and emptying a capacitor](../../electricity/08-fields-and-voltage/05-filling-and-emptying.md), unit 6: a capacitor's voltage can't jump.
- From [Measuring waves: amplitude, wavelength, frequency and speed](./02-measuring-waves.md), unit 11: frequency is how many swings there are each second.

Can the current through a coil stop in an instant?

<details><summary>Answer</summary>

No.

</details>

## Start here

You pull a playground swing back and let go. When it reaches the bottom for the first time, does it stop there?

No. It sails straight through and up the other side, and you have seen that a thousand times. At the bottom it has nowhere left to fall, but it is moving fastest. This lesson is about a circuit that does the same thing.

## The common wrong idea

"A charged capacitor joined to a coil just empties, and that is the end of it."

It feels right because that is what happened with a resistor. But a resistor turns the energy into heat. A coil doesn't. It stores the energy in its magnetic field, and it won't let its current stop. So when the capacitor is empty, the story is only a quarter of the way through.

## The idea

**Join a charged capacitor to a coil and the energy swings back and forth between them. How fast it swings is set by the size of the coil and the size of the capacitor.**

Follow one swing:

1. **The capacitor is full.** All the energy is in the push between its plates. No current yet, because a coil's current can't jump.
2. **The capacitor empties through the coil.** The current builds. When the capacitor reaches zero volts, the current is at its biggest. All the energy is now in the coil's magnetic field.
3. **The coil keeps the current going.** It can't stop at once, so it carries on and piles charge onto the capacitor's other plate. The capacitor fills up *backward*.
4. **The capacitor is full the other way around.** The current has stopped. Then the whole thing runs in reverse.

That is one cycle. It is the swing exactly: height at the ends is the capacitor's voltage, speed at the bottom is the coil's current.

### How fast it rings

The loop has a frequency of its own:

> frequency = 1 ÷ (2 × π × √(inductance × capacitance))

With henries and farads, the answer is in hertz. You don't need to memorize it. What matters is what it says:

- a **bigger coil** rings more slowly. It resists changes in current more.
- a **bigger capacitor** rings more slowly. It takes more charge to fill.
- to **halve** the frequency you need **four times** the coil or four times the capacitor, because of the square root.

| Capacitor (or coil) made | Frequency becomes |
|---|---|
| the same size | the same |
| 4 times as big | 1/2 |
| 9 times as big | 1/3 |

It works the other way too: a quarter of the capacitor gives twice the frequency.

A 20 H coil with a 0.005 F capacitor: 20 × 0.005 = 0.1, and √0.1 is about 0.316. Then 2 × π × 0.316 is about 1.99, and 1 ÷ 1.99 is about 0.5 Hz. One swing every two seconds.

### Why it dies away

Real wire has resistance, and every pass of current turns a little energy into heat. Each swing is a bit smaller than the one before, like a swing slowed by the air. The frequency hardly changes while the size shrinks. More resistance, faster fade.

To keep it ringing you must give it a small push on each swing, in time with it. That is the next lesson.

## Play with it

[![Ringing circuit simulation](../../../sims/ringing/preview.png)](../../../sims/ringing/index.html)

Open the sim: [Ringing circuit](../../../sims/ringing/index.html)

Try this:
1. Press **Charge the capacitor and let go**. Watch the two energy bars. When one is full, what is the other?
2. On the chart, where is the current when the voltage is at a peak? Where is the voltage when the current is at a peak?
3. Set the resistance to 0 and let go again. What happens to "Energy left"?
4. Set the capacitor to 5 mF and note the frequency. Now set it to 20 mF, four times as big. Before you look: what will the frequency be?
5. Raise the resistance to 10 Ω. What changes, and what stays almost the same?
6. Find a coil and a capacitor that ring at 1 Hz.

**Keep this:** write in your notebook the coil and capacitor you found in step 6. In the next lesson you will push a circuit like this one and see what it does.

## Worked example

A circuit rings at 2 Hz. The capacitor is swapped for one four times as big. What is the new frequency?

1. **What do we know?** Frequency 2 Hz; capacitance multiplied by 4.
2. **The rule:** the frequency goes as 1 ÷ √(inductance × capacitance).
3. **Work it out:** √4 = 2, so the frequency is divided by 2. 2 ÷ 2 = 1 Hz.

## Your turn (faded example)

A circuit rings at 600 Hz. The coil is swapped for one nine times as big.

1. √9 = ___.
2. The frequency is divided by ___.
3. new frequency = 600 ÷ ___ = ___ Hz.

<details><summary>Answer</summary>

1. 3.
2. 3.
3. 600 ÷ 3 = 200 Hz.

</details>

## Say why

Why does the charge swing back and forth instead of just settling? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- When the capacitor is empty, the coil keeps the current going.
- That charges the capacitor the other way round, and the swing repeats.

</details>

## Practice

1. At the instant the capacitor in a ringing circuit is empty, where is the energy?

<details><summary>Answer</summary>

All in the coil's magnetic field. The current is at its biggest.

</details>

2. A circuit rings at 8 Hz. The capacitor is made four times as big. What is the frequency now?

<details><summary>Answer</summary>

4 Hz. Four times the capacitance divides the frequency by √4 = 2.

</details>

3. You want a ringing circuit to ring faster. Name two changes that would do it.

<details><summary>Answer</summary>

Use a smaller coil, or a smaller capacitor. Either one raises the frequency.

</details>

4. Why does a real ringing circuit fade, and what happens to its frequency as it fades?

<details><summary>Answer</summary>

Resistance in the wire turns a little energy into heat on every pass of current. The swings get smaller, but the frequency stays almost the same.

</details>

## Check yourself

1. What two forms does the energy take in a ringing circuit?
2. What sets the frequency?
3. Which part of the swing matches "capacitor full", and which matches "current at its biggest"?

<details><summary>Answer</summary>

1. The push between the capacitor's plates, and the coil's magnetic field.
2. The inductance of the coil and the capacitance of the capacitor.
3. Capacitor full is the swing at the top of its arc, stopped for an instant. Biggest current is the swing rushing through the bottom.

</details>

## Try it outside the lesson

**Where this is used:** Every radio, phone, and wifi router has circuits like this, each ringing at one chosen frequency. A quartz watch counts the swings of a crystal that behaves the same way. In the radio you will build, a coil wound on a tube and a capacitor with moving plates ring about a million times a second, and turning the capacitor changes which frequency that is.

**Stay safe:** the coil and capacitor in the radio you will build are small, and that radio uses no battery at all. Don't try the big, slow version from the simulation: breaking the circuit of a large coil can make a dangerously high voltage ([US Department of Energy electrical safety handbook](https://www.energy.gov/sites/default/files/2026-04/DOE-HDBK-1092-2013.pdf), checked January 1, 2027).

**One thing to do today:** flick a glass gently with a fingernail and listen. It rings at its own note and fades. A bigger glass rings lower. Same idea, different stuff.

**Worth keeping:** a coil and a capacitor together ring at their own frequency, and bigger parts ring more slowly.

## Where this goes next

- [Inductors](../02-magnets-and-electricity/07-inductors.md) is why the current carries on past empty.
- [Measuring waves](./02-measuring-waves.md) has the frequency and the cycle you are counting here.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
