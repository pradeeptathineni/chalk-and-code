---
id: invisible-world.signals-through-the-air.a-message-on-a-wave
title: "A message on a wave: on-off, AM and FM"
summary: "Find out how a radio wave, which is just a steady wiggle, can carry a song, a voice or a text message."
level: 2
tags: [radio, signals, modulation]
track: invisible-world
unit: signals-through-the-air
prerequisites: [invisible-world.waves.measuring-waves, invisible-world.light-we-cant-see.the-spectrum, invisible-world.waves.shake-a-charge, logic-and-circuits.counting-in-binary.text-as-numbers]
sims: [signal-on-a-wave]
sources:
  - { title: "OpenStax College Physics 2e, chapter 24 (Electromagnetic Waves)", url: "https://openstax.org/details/books/college-physics-2e", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - explain how a steady wave can be changed to carry a message
> - tell the difference between AM and FM
> - explain why FM radio sounds clearer than AM

## From earlier lessons

- From [Measuring waves: amplitude, wavelength, frequency and speed](../03-waves/02-measuring-waves.md), unit 11: a wave has an amplitude and a frequency.
- From [The electromagnetic spectrum: from radio to gamma rays](../04-light-we-cant-see/02-the-spectrum.md), unit 12: radio is a kind of light with very long waves.
- From [Shake a charge, make a wave](../03-waves/06-shake-a-charge.md), unit 11: shaking a charge sends out a wave.
- From [Text is numbers too: ASCII and Unicode](../../logic-and-circuits/04-counting-in-binary/06-text-as-numbers.md), unit 4 of Logic and circuits: letters are stored as numbers both sides agree on.

Name two things about a wave that you could change.

<details><summary>Answer</summary>

Its size (amplitude) and how often it repeats (frequency).

</details>

## Start here

First, one from daily life. A porch light stays on all evening. Then someone flicks it off and on three times. Which looks more like they are telling you something?

<details><summary>Answer</summary>

The flicking. You already know this one: a message needs a change. Here you'll find out how a radio wave is changed to carry songs.

</details>

A radio wave is a steady wiggle of invisible light, millions to billions of times a second. A steady wiggle says nothing at all, just like a flashlight that's always on. So how does a radio station get a whole song into it?

## The common wrong idea

"The radio station sends the sound itself through the air."

It feels right because what comes out of the radio sounds just like the voice that went in.

Sound can't travel far. Shout across a football field and the far end barely hears you. A radio station turns the sound into a pattern of **changes** in a radio wave, which flies at the speed of light for hundreds of kilometers. Your radio reads the changes and turns them back into sound.

## The idea

The steady wave a station sends out is called the **carrier**, because it carries the message. On its own it's boring: same size, same speed, forever. The trick is to **change** it in a pattern. Changing a wave to carry a message is called **modulation**.

- **On-off.** Switch the wave on and off. Long and short bursts can spell out letters in Morse code. That's how the first radio signal crossed the Atlantic, in 1901.
- **AM, amplitude modulation.** Make the wave **bigger and smaller** to follow the message.
- **FM, frequency modulation.** Keep the size the same but make it wiggle **faster and slower**.

Wifi and phones send **bits**, 1s and 0s, instead of sound. Every English letter you type can be written as a code of eight bits ("H" is 01001000), and the bits change the wave just like a song would.

Here's why FM sounds clearer. On its way to you, a wave picks up **noise** from lightning, motors and electrical gadgets, and noise mostly adds random bumps to the wave's *size*. An AM receiver is reading the size, so the noise gets into the message. An FM receiver only cares about how *fast* the wave wiggles, so it mostly ignores the bumps.

## Play with it

[![A message on a wave simulation](../../../sims/signal-on-a-wave/preview.png)](../../../sims/signal-on-a-wave/index.html)

Open the sim: [A message on a wave](../../../sims/signal-on-a-wave/index.html)

Try this:
1. Type your name. Look at the bits for the first letter. Now find where the wave sent (row 2) gets bigger or smaller.
2. Slowly raise the noise with **AM** selected until letters start going wrong. Remember that noise level. Now press **FM** at the same noise. What happens?
3. Try **On–off**. Is it better or worse than AM when it's noisy?

## Worked example

With AM in the sim, a 1 is a big wave and a 0 is a small wave. The receiver sees: small, big, small, small, big, small, small, small. What's the letter?

1. Big means 1 and small means 0, so the bits are 0 1 0 0 1 0 0 0.
2. That's the code for **"H"** (type H into the sim and compare).

## Your turn (faded example)

With FM, a 1 is fast wiggles and a 0 is slow wiggles. You receive: slow, fast, slow, slow, fast, slow, slow, fast.

1. Bits: 0 1 ___ ___ ___ ___ ___ ___
2. Which letter is it? H is 01001000, and the letter codes count up in alphabet order. Type your answer into the sim to check.

<details><summary>Answer</summary>

0 1 0 0 1 0 0 1, the code for "I". So far you've received "HI".

</details>

## Say why

Why does noise spoil AM more than FM? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Noise mostly adds to a wave's size.
- AM keeps the message in the size, and FM keeps it in the frequency.

</details>

## Practice

1. Why can't a radio station just broadcast loud sound instead of radio waves?

<details><summary>Answer</summary>

Sound fades quickly and travels slowly, at about 340 m every second. Radio waves are light, travel 300,000 km every second, and reach hundreds of kilometers away.

</details>

2. During a thunderstorm, an AM station crackles but an FM station sounds fine. Why?

<details><summary>Answer</summary>

Lightning sends out bursts of radio noise that add bumps to the size of every wave around. AM carries its message in the wave's size, so the bumps become crackles. FM carries its message in how fast the wave wiggles, which the bumps barely change.

</details>

## Check yourself

1. What is a carrier wave?
2. What does AM change about the wave? What does FM change?
3. How does wifi turn a letter into something a wave can carry?

<details><summary>Answer</summary>

1. A carrier wave is a regular wave that carries a message. The message changes one of its features.
2. AM changes the wave’s amplitude, while FM changes its frequency. The letters name the feature that varies.
3. Wifi turns letters into binary bits and changes a radio wave to encode those bits. A receiver reads the changes back into data.

</details>

## Try it outside the lesson

**One thing to do today:** point a flashlight at a wall, not at anyone's eyes, and switch it on and off in short and long flashes. Make up a code for "yes" and "no" and try it on someone.

**Worth keeping:** a steady wave carries no message until something about it is changed.

## Where this goes next

- [Wifi and Bluetooth](./02-wifi-and-bluetooth.md)

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
