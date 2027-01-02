---
id: invisible-world.waves.tuning
title: "Tuning: picking one station out of many"
summary: "Push a ringing circuit at different frequencies, see it answer only the one that matches its own, and use that to pick one signal out of several."
level: 3
tags: [physics, electromagnetism, resonance, radio, frequency]
track: invisible-world
unit: waves
prerequisites: [invisible-world.waves.a-circuit-that-rings, invisible-world.magnets-and-electricity.alternating-current, electricity.voltage-current-resistance.power-and-energy]
sims: [tuning]
sources:
  - { title: "OpenStax College Physics 2e, 23.12 RLC Series AC Circuits", url: "https://openstax.org/books/college-physics-2e/pages/23-12-rlc-series-ac-circuits", license: "CC-BY-4.0", use: reference }
audience: ["grades 8–12"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - explain why a ringing circuit builds up a signal at one frequency and ignores the rest
> - tune a circuit to a chosen frequency by changing its capacitor
> - say what makes tuning sharp or broad, and why that matters

## From earlier lessons

- From [A circuit that rings](./04-a-circuit-that-rings.md), unit 11: a coil and a capacitor together ring at their own frequency.
- From [Alternating current: back and forth](../02-magnets-and-electricity/06-alternating-current.md), unit 7: AC swings both ways at a set frequency.
- From [Power: how fast energy is used](../../electricity/04-voltage-current-resistance/04-power-and-energy.md), unit 5: resistance turns electrical energy into heat.

Do bigger parts make a circuit ring faster or slower?

<details><summary>Answer</summary>

Slower.

</details>

## Start here

You are pushing a child on a swing. To get them high, do you push whenever you feel like it, or once each swing, as they come back to you?

Once each swing, in time, and everyone who has pushed a swing knows it. Small pushes in time add up. The same pushes out of time mostly cancel. That one fact is how a radio picks a station.

## The common wrong idea

"A radio's tuner is a gate that lets one station in and shuts the others out."

It feels right because we only hear one. But nothing is shut out. Every station's signal is pushing on the antenna wire all the time, all at once. The tuned circuit doesn't block the others. It simply *answers* one of them, the one that pushes in time with its own ringing, and barely notices the rest.

## The idea

**A ringing circuit builds up a big swing only when it is pushed at its own frequency. This is resonance, and it lets a circuit pick one signal out of many.**

In the last lesson a coil and a capacitor rang at a frequency of their own, then faded. Now push the circuit with a small alternating voltage and keep pushing.

- Push at the circuit's own frequency, and every push arrives in time. Each one adds a little. The swing grows until the resistance in the loop wastes energy as fast as the pushes supply it. A small push has made a large current.
- Push faster or slower than that, and the pushes drift out of step. Some help, some hinder. The swing stays small.

A big answer to a small push at the right frequency is called **resonance**.

### Tuning

Now let three signals push at once, each at its own frequency. The circuit answers the one that matches its own frequency. To choose a different one, change the circuit's own frequency so it matches that one instead. The easy part to change is the capacitor: slide its plates and the capacitance changes.

> a smaller capacitor tunes to a higher frequency; a bigger one tunes lower

Why? A smaller capacitor takes less charge to fill, so each swing is over sooner.

That is all a tuning knob does. It doesn't reach out to the station. It changes what the circuit is ready to answer.

### Sharp or broad

Draw how strongly the circuit answers at each frequency and you get a hill with its top at the circuit's own frequency. The width of the hill matters:

- **Little resistance:** a tall, narrow hill. The circuit answers one frequency and almost nothing either side. Stations close together can be told apart.
- **More resistance:** a low, wide hill. Neighbors leak in, and you hear two stations at once.

Why does resistance widen the hill? It drains each swing quickly, so only the last few pushes still count. A few pushes can't drift far out of step, so a slightly wrong frequency does nearly as well as the right one. With little resistance, many pushes build on each other, and even a small error in timing adds up until they work against each other.

Anything that takes energy out of the circuit counts as resistance here, including the earpiece you listen with. That is why a simple radio can find it hard to separate two strong stations.

## Play with it

[![Tuning simulation](../../../sims/tuning/preview.png)](../../../sims/tuning/index.html)

Open the sim: [Tuning](../../../sims/tuning/index.html)

Try this:
1. Start between stations. Look at the pink line. Is any one signal winning?
2. Turn the tuning capacitor down slowly until the hill sits on the signal at 0.7 Hz. What happens to the pink line? Count its swings in 12 seconds to check which signal it is.
3. Before you move it: to reach the signal at 1.1 Hz, should the capacitor get bigger or smaller?
4. Tune to 0.4 Hz. Write down the capacitor setting for each of the three signals.
5. Tune back to 0.7 Hz and raise the resistance to 20 Ω. What happens to the hill? To the pink line?
6. With the resistance high, can you find a setting where two signals come through together?

**Keep this:** write in your notebook the three capacitor settings from step 4. At the end of the course you will tune a real dial the same way, a million times faster.

## Worked example

A circuit is tuned to a signal at 600 kHz (kilohertz, or thousands of hertz). You want the station at 1200 kHz, twice the frequency. The coil stays the same. How must the capacitor change?

1. **What do we know?** The frequency must double.
2. **The rule:** frequency goes as 1 ÷ √(inductance × capacitance).
3. **Work it out:** to double the frequency, the square root must halve, so the capacitance must fall to a quarter.

If the capacitor was 280 pF at 600 kHz, it must be 280 ÷ 4 = 70 pF at 1200 kHz.

## Your turn (faded example)

A circuit is tuned to 900 kHz with a 100 pF capacitor. You want 300 kHz, a third of the frequency.

1. The frequency must be divided by ___.
2. So the capacitance must be multiplied by ___ × ___ = ___.
3. new capacitor = 100 × ___ = ___ pF.

<details><summary>Answer</summary>

1. 3.
2. 3 × 3 = 9.
3. 100 × 9 = 900 pF.

</details>

## Say why

Why does one station build up while the others don't? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Pushes in step with the circuit's own ringing add each time.
- Pushes at other rates get out of step and cancel.

</details>

## Practice

1. Three signals reach a tuned circuit at once. Which one builds up?

<details><summary>Answer</summary>

The one whose frequency matches the frequency the circuit rings at. Its pushes arrive in time and add up.

</details>

2. A radio is tuned to a station. You want one at a higher frequency. Which way does the capacitor go?

<details><summary>Answer</summary>

Smaller. Less capacitance makes the circuit ring faster.

</details>

3. A circuit is tuned to 500 kHz with 400 pF. What capacitor tunes it to 1000 kHz?

<details><summary>Answer</summary>

100 pF. Twice the frequency needs a quarter of the capacitance: 400 ÷ 4.

</details>

4. A radio plays two stations at once. What is wrong with its tuned circuit, and what would help?

<details><summary>Answer</summary>

Its hill is too wide: too much energy is being taken out of the circuit, which acts like resistance. Taking less from it, so the peak is narrower, would separate the stations.

</details>

## Check yourself

1. What is resonance?
2. What does turning a radio's tuning knob change?
3. What does more resistance do to a tuned circuit's answer?

<details><summary>Answer</summary>

1. A large swing built up by small pushes that arrive at the circuit's own frequency.
2. The capacitance, and so the frequency the circuit rings at and answers.
3. It makes the peak lower and wider, so nearby frequencies get through as well.

</details>

## Try it outside the lesson

**Where this is used:** Every radio, television, phone, and wifi device tunes this way, with many tuned circuits where a simple radio has one. A singer who holds the right note can set a wine glass ringing. Engineers check that a bridge's own frequencies don't match the rhythm of footsteps or wind. And a hospital scanner tunes to the frequency at which the hydrogen in your body answers.

**Stay safe:** nothing to build here. When you do build the radio, keep its antenna wire well away from power lines: an antenna that touches one can electrocute you ([US safety standard for CB base station antennas, on power-line electrocution](https://www.ecfr.gov/current/title-16/chapter-II/subchapter-B/part-1204), checked January 1, 2027).

**One thing to do today:** find a swing, or hang a weight on a string. Push it gently at random, then gently in time. Feel how little it takes when the timing is right.

**Worth keeping:** a tuned circuit answers its own frequency, and the capacitor chooses which frequency that is.

## Where this goes next

- [A circuit that rings](./04-a-circuit-that-rings.md) is where the circuit's own frequency comes from.
- [A message on a wave](../05-signals-through-the-air/01-a-message-on-a-wave.md) is what a station puts on its signal for you to pick out.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
