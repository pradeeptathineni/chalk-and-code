---
id: invisible-world.waves.antennas-and-the-ground
title: "Antennas and the ground"
summary: "See how a plain wire catches a radio wave, why a longer wire catches more, and why the wire needs a ground to be any use."
level: 3
tags: [physics, electromagnetism, waves, radio, antenna, ground]
track: invisible-world
unit: waves
prerequisites: [invisible-world.waves.shake-a-charge, electricity.fields-and-voltage.capacitors, electricity.fields-and-voltage.voltage-as-height, electricity.making-a-circuit.a-complete-loop]
sims: [antenna-wire]
sources:
  - { title: "OpenStax College Physics 2e, 24.2 Production of Electromagnetic Waves", url: "https://openstax.org/books/college-physics-2e/pages/24-2-production-of-electromagnetic-waves", license: "CC-BY-4.0", use: reference }
audience: ["grades 8–12"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - explain what a radio wave does to a wire
> - work out the voltage a wave gives a short upright wire
> - say why an antenna needs a ground, and what happens without one

## From earlier lessons

- From [Shake a charge, make a wave](./06-shake-a-charge.md), unit 11: a wave shakes the charges it reaches.
- From [Capacitors: holding charge apart](../../electricity/08-fields-and-voltage/04-capacitors.md), unit 6: two conductors with a gap between them are a capacitor.
- From [Voltage as height](../../electricity/08-fields-and-voltage/03-voltage-as-height.md), unit 6: charge only moves when there is a difference in voltage.
- From [A complete loop](../../electricity/02-making-a-circuit/01-a-complete-loop.md), unit 3: current needs a complete path.

Does a wire with both ends at the same voltage carry current?

<details><summary>Answer</summary>

No.

</details>

## Start here

First, one from daily life. Water goes down a drain only if it has somewhere to go. Can water keep pouring into a sink whose drain is plugged and already full?

<details><summary>Answer</summary>

No, not without spilling. You already know this one: a flow needs a way through. An electric current needs a complete path too.

</details>

Old radios had a wire strung out of the window to a tree, and a second wire clamped to a water pipe. Why two? One wire catches the wave. What is the other one for?

## The common wrong idea

"The antenna collects the signal, like a bucket collects rain. One wire is enough."

It feels right because the wire is the part you see sticking up. But current needs a complete path. The wave pushes charge along the wire, and that charge has to have somewhere to go and somewhere to come back from. Without the second connection, it barely moves.

## The idea

**A radio wave pushes the charges in a wire back and forth. The longer the wire, the bigger the push. The ground wire completes the path, so the push can drive a current through the radio.**

### The wire

You saw a wave shake a far charge. A wire is full of charges free to move. As the wave passes, its push points up, then down, then up, a million times a second. The charges in the wire all slosh up and down together.

The wave's push is measured in **volts per meter**: how many volts it gives for each meter of wire it acts along. A strong local station gives about 5 thousandths of a volt per meter. For a short upright wire:

> voltage = push per meter × half the wire's length

Why half? At the open tip, charge has nowhere further to go, so the current there is zero. The top of the wire does less than the bottom, and it averages out to half.

An 8 meter wire in that wave gets 0.005 × 4 = 0.02 volts. That is 20 thousandths of a volt. It is small, and for a radio with no battery it is all there is.

### The ground

The wire and the earth are two conductors with a gap between them. That is a capacitor, a small one. The wave drives charge up the wire and back down, and the same amount has to flow in and out of the earth at the bottom.

Connect the bottom of the radio to the earth with a **ground wire**, to a metal rod in damp soil or a metal cold-water pipe, and the charge has an easy path: up the wire, down through the set, into the earth, and back. Take the ground wire off, and the only way to the earth is through the tiny capacitor the set itself makes with the floor. The current drops to a fraction.

So the antenna and the ground are two halves of one thing. Radio builders say: a good ground is worth as much as a good antenna.

### Longer is better, up to a point

A longer wire helps twice. The voltage grows with the length, and the wire is a bigger capacitor, so the same voltage moves more charge. Double the wire and the current through the set is more than three times as big.

It doesn't go on forever. The rule holds while the wire is short beside the wave. The best plain wire is about a **quarter of a wavelength** long. For a 1,000 kHz station that is 75 meters, which is why broadcast towers are so tall and why a home wire is always "short". For FM at 100 MHz a quarter wave is 75 centimeters: the length of a car antenna.

## Play with it

[![Antenna and ground simulation](../../../sims/antenna-wire/preview.png)](../../../sims/antenna-wire/index.html)

Open the sim: [Antenna and ground](../../../sims/antenna-wire/index.html)

Try this:
1. Set the wire to 8 m. Read the push along the wire. Check it: 0.005 × half of 8.
2. Double the wire to 16 m. What happens to the push? What happens to the current? Which grew more?
3. Untick **Ground wire connected**. How much of the current is left?
4. With no ground, make the wire as long as it goes. Does the long wire rescue it?
5. Put the ground back. Slide the station from 540 to 1600 kHz. What happens to the length of the wave, and to a quarter of it?
6. Find the least wire that gives 20 µA with a ground.

**In your notebook:** draw the path the charge takes, from the tip of the wire to the earth and back. Mark where the path is a wire and where it is only a gap.

## Worked example

A station's wave pushes with 0.002 volts per meter. What voltage does it give a 10 meter upright wire?

1. **What do we know?** Push 0.002 volts per meter. Wire 10 m, so half is 5 m.
2. **The rule:** voltage = push per meter × half the length.
3. **Work it out:** 0.002 × 5 = 0.01 volts, which is 10 thousandths of a volt.

## Your turn (faded example)

A walkie-talkie uses 150 MHz, which is 150,000,000 Hz. How long is a quarter-wave antenna for it?

1. wavelength = 300,000,000 ÷ ___ = ___ m.
2. A quarter of that is ___ m.
3. In centimeters, ___ cm.

<details><summary>Answer</summary>

1. 300,000,000 ÷ 150,000,000 = 2 m.
2. 0.5 m.
3. 50 cm.

</details>

## Say why

Why does a radio's antenna need a connection to ground? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The wave pushes charge along the wire.
- A current flows only if the charge has somewhere to go and come from.

</details>

## Practice

1. A wave pushes with 0.005 volts per meter. What voltage does a 20 meter upright wire get?

<details><summary>Answer</summary>

0.05 volts. 0.005 × 10.

</details>

2. Why does a radio with no ground wire get so little current?

<details><summary>Answer</summary>

The charge the wave pushes along the wire has no easy path to and from the earth. It can only get there through the tiny capacitor the set makes with its surroundings.

</details>

3. A quarter of a station's wave is 100 m. How long is the whole wave, and what is the station's frequency?

<details><summary>Answer</summary>

400 m, and 300,000,000 ÷ 400 = 750,000 Hz, which is 750 kHz.

</details>

4. You double the length of a short antenna wire. Does the current through the set double?

<details><summary>Answer</summary>

It more than doubles. The voltage doubles, and the longer wire is also a bigger capacitor, so the current comes out more than three times as big.

</details>

## Check yourself

1. What does a radio wave do to the charges in a wire?
2. What is the ground wire for?
3. What length is the best plain wire antenna?

<details><summary>Answer</summary>

1. Pushes them back and forth along the wire, at the wave's frequency.
2. It completes the path, so the charge the wave pushes can flow through the set to the earth and back.
3. About a quarter of the wavelength.

</details>

## Try it outside the lesson

**Where this is used:** Every radio, phone, router, and car key has an antenna sized to its wave. Most of a phone's waves are between a few centimeters and half a meter long, and its antennas are small enough to fit inside the case. A broadcast tower for 1,000 kHz stands 75 meters tall, and has wires buried in the soil all around its foot for a ground.

**Stay safe:** never put up an antenna wire anywhere near a power line, or where it could fall on one. People are killed this way ([US safety standard for CB base station antennas, on power-line electrocution](https://www.ecfr.gov/current/title-16/chapter-II/subchapter-B/part-1204), checked January 1, 2027). Take an outdoor wire down, or disconnect it, before a storm arrives. Once you hear thunder, leave it alone and stay indoors: lightning can travel in through radio and television wiring ([National Weather Service](https://www.weather.gov/safety/lightning-indoors), checked January 1, 2027). Clamp a ground wire only to a metal cold-water pipe or a ground rod (a plastic pipe is no ground at all), never to a gas pipe or to anything in a wall socket. Before you drive a rod into the ground, have buried lines marked so you don't hit one. In the US, call 811 a few days ahead ([811 Before You Dig](https://811beforeyoudig.com/before-you-dig/), checked January 1, 2027).

**One thing to do today:** tune a portable AM radio to a faint station and turn the whole radio slowly around. The signal fades and returns. Its antenna is a coil inside, and it catches the wave best when it faces the right way.

**Worth keeping:** antenna and ground are two halves of one path; the wire's voltage is the wave's push per meter times half its length.

## Where this goes next

- [Shake a charge, make a wave](./06-shake-a-charge.md) is the same thing from the sending end.
- [Tuning](./05-tuning.md) picks one station out of everything the wire brings in.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
