---
id: invisible-world.signals-through-the-air.louder
title: "Louder: one transistor after the diode"
summary: "A crystal set is quiet because its only energy is what the antenna catches. Add one transistor and a battery, and see what an amplifier really does."
level: 3
tags: [physics, electronics, radio, transistor, amplifier, energy]
track: invisible-world
unit: signals-through-the-air
prerequisites: [invisible-world.signals-through-the-air.getting-the-message-back, electricity.the-transistor.small-controls-big, electricity.voltage-current-resistance.power-and-energy, invisible-world.magnets-and-electricity.motors-and-generators]
sims: [louder, radio-bench]
sources:
  - { title: "OpenStax College Physics 2e, chapters 20 (Electric Current, Resistance, and Ohm's Law) and 21 (Circuits and DC Instruments)", url: "https://openstax.org/details/books/college-physics-2e", license: "CC-BY-4.0", use: reference }
audience: ["grades 8–12"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - say where the energy of a crystal set's sound comes from, and why there is so little
> - explain how a transistor makes a bigger copy of a signal using a battery
> - tell from a wave's shape whether an amplifier is set up well

## From earlier lessons

- From [Getting the message back: the diode and the earpiece](./04-getting-the-message-back.md), unit 13: the diode lets one direction through and the capacitor follows the tops.
- From [A small current controls a big one](../../electricity/06-the-transistor/02-small-controls-big.md), unit 9: a small base current controls a bigger one.
- From [Power: how fast energy is used](../../electricity/04-voltage-current-resistance/04-power-and-energy.md), unit 5: power is how fast energy is used.
- From [Motors, speakers and generators: magnets that move, and moves that make electricity](../02-magnets-and-electricity/03-motors-and-generators.md), unit 7: a coil and a magnet turn changing current into movement.

Where does the energy for a transistor's bigger current come from?

<details><summary>Answer</summary>

From the battery.

</details>

## Start here

First, one from daily life. A phone's battery has run flat. Can it still play music out loud?

<details><summary>Answer</summary>

No. You already know this one: making a loud sound takes energy, and something has to supply it.

</details>

The radio you built needs no battery, and that is a marvel. But only one person can hear it, with the earpiece pushed into one ear, in a quiet room. Everyone who has ever built one asks the same two questions. Why is it so quiet? And what would a battery buy?

## The common wrong idea

"An amplifier takes a weak signal and makes its energy bigger."

It feels right because a small sound goes in and a big sound comes out. But energy can't be made bigger. The big sound's energy comes from somewhere else: the battery. The weak signal doesn't grow. It **steers**. The amplifier builds a new, bigger copy of the signal's shape out of the battery's energy.

## The idea

**A transistor lets a tiny current control a large one. Feed it the crystal set's signal, and a battery drives the earpiece with a bigger copy of the same shape.**

The earpiece in this circuit is not the crystal one from your radio. It is a 2,000-ohm earpiece with a coil of wire and a magnet inside, which lets the battery's steady current flow through it, as a crystal earpiece would not.

### Why the crystal set is quiet

A crystal set has only one supply of energy: the radio wave that its antenna catches. From a middling station, that is a few billionths of a watt by the time it reaches the earpiece. Close to a big transmitter it can be thousands of times more, but for most stations it is a sound for one ear in a quiet room. Nothing in the set can add to it, because nothing in the set has any energy of its own.

### The transistor as a faucet

You met the transistor as a switch that a small current can turn on. It can also be turned on part way. Between off and fully on, the current through it is its **gain** times the current into its base. With a gain of 100, each extra millionth of an amp into the base lets a hundred more millionths flow from the battery.

Think of a faucet on a water main. A light touch on the handle changes a heavy flow. Your hand isn't supplying the water. It is telling the main how much to let through.

### Why it needs a resting current

A sound signal swings both ways, up and down around zero. A transistor passes current one way only: it can go from off to on, but it can't go below off.

So the transistor is set half open before any signal arrives. This steady current is the **resting current**. Now the signal can swing the flow up and down around the middle, and both halves of the wave come through.

### Two walls

The copy is true only while the transistor stays between its two limits.

- **Shut.** If the signal swings below the resting current, the transistor closes completely and the bottom of the wave is cut off flat.
- **Fully on.** The battery can push only so much current through the earpiece. By Ohm's law, the battery's voltage and the earpiece's resistance set the most that can flow: 3 volts across 2,000 ohms is 1.5 mA. If the signal asks for more, the top of the wave is cut off flat.

A wave with flat tops or bottoms is no longer the shape that went in. It sounds harsh and buzzy, because the sharp corners add higher tones that weren't in the sound. This is called **clipping**, and it is what you hear when a small speaker is turned up too far.

### The energy bill

With good settings, the earpiece gets about ten thousand times the sound power the detector gave. Every bit of the extra comes from the battery. The battery in fact supplies much more than ends up as sound: most of it goes into keeping the resting current flowing, and warms the parts.

That is the trade. The crystal set runs forever on nothing and whispers. One transistor and two AA cells make it speak, and the cells will run down.

## Play with it

[![Louder: one transistor simulation](../../../sims/louder/preview.png)](../../../sims/louder/index.html)

Open the sim: [Louder: one transistor](../../../sims/louder/index.html)

Try this:
1. Press **Hear what goes in**, then **Hear what comes out**. The two sounds are played in their true ratio.
2. Compare the two charts. What is the same about the waves, and what is different?
3. Slide the resting current down to zero. What happens to the wave? Listen to it.
4. Slide the resting current up to 14 µA. Which end of the wave is cut off now?
5. Set the resting current back to 7.5 µA and raise the signal. How big can the signal get before the wave is clipped?
6. Read the three powers. How many times bigger is the earpiece's sound power than the detector's? How does the battery's power compare with both?

### Back at the radio bench

Open the sim: [The radio bench](../../../sims/radio-bench/index.html)

Tune in a weak station and listen. The bench plays it louder than a real earpiece would, and its numbers show the real size. That real size is what the transistor has to work with.

**On the whiteboard:** draw one wave three times: copied well, clipped at the bottom, and clipped at the top. Under each, write what was wrong with the resting current.

## Worked example

A transistor has a gain of 150. Its resting base current is 5 µA, and the signal swings the base current by 2 µA each way. The battery can push at most 1.5 mA through the earpiece. Is the copy true?

1. **Resting current through the earpiece:** 150 × 5 µA = 750 µA, which is 0.75 mA. Halfway: good.
2. **The swing:** 150 × 2 µA = 300 µA, which is 0.3 mA each way.
3. **Lowest and highest:** 0.75 − 0.3 = 0.45 mA, and 0.75 + 0.3 = 1.05 mA.
4. **Check the walls:** 0.45 mA is above zero and 1.05 mA is below 1.5 mA. The copy is true.

## Your turn (faded example)

A transistor has a gain of 100. Its resting base current is 4 µA, and the signal swings the base current by 6 µA each way.

1. The lowest base current would be 4 − 6 = ___ µA.
2. A transistor can't pass less than ___ current.
3. So the ___ of the wave is cut off flat.

<details><summary>Answer</summary>

1. −2 µA.
2. Zero.
3. Bottom. The resting current is too small for this signal.

</details>

## Say why

Why does an amplifier need a battery? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The weak signal can't supply more energy than it has.
- It only steers the battery's current into a bigger copy.

</details>

## Practice

1. Where does the energy of a crystal set's sound come from?

<details><summary>Answer</summary>

From the radio wave caught by its antenna, and nowhere else.

</details>

2. An amplifier's output has far more power than its input. Where does the extra come from?

<details><summary>Answer</summary>

From its battery or power supply. The input only controls how the battery's energy is let through.

</details>

3. Why is a transistor amplifier given a resting current?

<details><summary>Answer</summary>

A signal swings both ways, and a transistor can't pass less than zero current. The resting current gives the signal a middle to swing around.

</details>

4. A wave comes out of an amplifier with its tops cut off flat. Name one way to fix it.

<details><summary>Answer</summary>

Lower the resting current, or make the signal going in smaller. (A battery with more voltage would also do it.)

</details>

## Check yourself

1. Why is a crystal set so quiet?
2. What does the weak signal do in an amplifier?
3. What is clipping, and what does it sound like?

<details><summary>Answer</summary>

1. Its only energy is what its antenna catches: from a middling station, a few billionths of a watt.
2. It controls a much larger current from the battery, which follows the signal's shape.
3. The wave is cut off flat where the transistor shuts or the battery can give no more. It sounds harsh and buzzy.

</details>

## Try it outside the lesson

**Where this is used:** An early transistor hearing aid was this lesson in a small case: a microphone, a few transistors, a tiny cell, and an earpiece. Today's do the same job with a chip. A phone's microphone signal passes through amplifier after amplifier before it reaches the antenna. And an electric guitar player often clips on purpose: the growl of a rock guitar is the sound of waves with their tops cut off.

**One thing to do today:** play a song on a small, cheap speaker, or a phone's own speaker, and turn it up to the top. Listen for the point where it stops getting louder and starts getting rougher. That is clipping. (Many phones hold the sound back before it clips, so a cheap speaker shows it better.)

**Worth keeping:** an amplifier doesn't make a signal's energy bigger. It uses the signal to control a battery's.

## Where this goes next

- [Getting the message back: the diode and the earpiece](./04-getting-the-message-back.md) is where the signal going into the transistor comes from.
- [Wifi and Bluetooth](./02-wifi-and-bluetooth.md) are radios with millions of transistors doing this job and many others.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
