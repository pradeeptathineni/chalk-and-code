---
id: invisible-world.signals-through-the-air.getting-the-message-back
title: "Getting the message back: the diode and the earpiece"
summary: "See why a tuned-in station is still silent, how a diode and a capacitor turn it into sound, and put the whole radio together."
level: 3
tags: [physics, electromagnetism, radio, diode, signals, crystal-radio]
track: invisible-world
unit: signals-through-the-air
prerequisites: [invisible-world.waves.tuning, invisible-world.waves.antennas-and-the-ground, electricity.fields-and-voltage.filling-and-emptying, electricity.parts-with-personality.inside-a-diode]
sims: [detector, radio-bench]
sources:
  - { title: "OpenStax College Physics 2e, 24.2 Production of Electromagnetic Waves", url: "https://openstax.org/books/college-physics-2e/pages/24-2-production-of-electromagnetic-waves", license: "CC-BY-4.0", use: reference }
audience: ["grades 8–12"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - explain why a tuned-in station makes no sound without a diode
> - say what the diode does and what the capacitor does
> - name the job of every part of a radio that needs no battery, and build one on the bench

## From earlier lessons

- From [Tuning: picking one station out of many](../03-waves/05-tuning.md), unit 11: a tuned circuit picks out one station.
- From [Antennas and the ground](../03-waves/07-antennas-and-the-ground.md), unit 11: antenna and ground are two halves of one path.
- From [Filling and emptying a capacitor](../../electricity/08-fields-and-voltage/05-filling-and-emptying.md), unit 6: a capacitor's voltage can't jump.
- From [Inside a diode: what a semiconductor is](../../electricity/05-parts-with-personality/04-inside-a-diode.md), unit 8: a diode passes current one way only.

What does a diode do to a current that keeps reversing?

<details><summary>Answer</summary>

It lets one direction through and blocks the other.

</details>

## Start here

First, one from daily life. You take one step forward, then one step back, a hundred times over. How far from your starting spot do you end up?

<details><summary>Answer</summary>

Not at all: you are where you began. You already know this one: equal moves each way add up to nothing.

</details>

You have an antenna and a ground. You have a coil and a capacitor tuned to one station. The station's wave is in your circuit, swinging a million times a second, and its size is rising and falling with someone's voice. You connect an earpiece straight across it.

Silence. Why?

## The common wrong idea

"Once you've tuned to the station, the sound is right there. You just have to make it louder."

It feels right because tuning is the part you do by hand. But the swings go up exactly as much as they go down. An earpiece can't move a million times a second. Its moving part is too heavy to turn around that fast. It feels only the average, and the average of equal ups and downs is zero. Making it louder gives a bigger zero.

## The idea

**The message is in the size of the swings. A diode lets through only the swings in one direction, so they stop canceling. A capacitor smooths what is left into a voltage that follows the size. That voltage is the sound.**

### What the station sent

The station makes a fast, steady swing called the **carrier**. It makes the carrier bigger and smaller in step with the sound. This is AM. The sound isn't a separate thing riding along. It is the shape traced by the tops of the swings.

### The diode: one way only

You met a diode as an LED: current goes through one way and not the other. Put a diode after the tuned circuit and every downward swing is blocked. Only the upward halves get through.

Now the average is no longer zero. Big swings give a big average, and small swings give a small one. The average rises and falls with the message.

A diode also takes a step off the top. A **germanium** diode needs about 0.2 volts before much gets through. A **silicon** diode needs about 0.6 volts. The step isn't a sharp wall: a real diode lets a little through below it, and more and more above it. That is why a faint station can still be heard through germanium. In this lesson's sums, treat the step as a wall. A radio with no battery has only what the antenna brings in, a small fraction of a volt, so it needs the diode with the lowest step. That is why crystal radios use germanium.

### The capacitor: smoothing

After the diode you have a row of bumps. Put a small capacitor across the earpiece, and a resistor beside it. Each bump fills the capacitor fast, through the diode. Between bumps the capacitor empties slowly, through the resistor. You know this from filling and emptying: the time it takes is set by the resistance and the capacitance.

Choose that time well and the capacitor's voltage rides along the tops of the bumps:

- **Too short**, and it empties between one swing and the next. The bumps are still there.
- **Too long**, and it can't fall when the message falls. The message is flattened.
- **In between**, longer than one swing of the carrier and shorter than one swing of the sound, it follows the message.

In a real radio that is easy: the carrier swings about a thousand times for each swing of the sound, so there is plenty of room in between.

### The earpiece

The smoothed voltage rises and falls a few hundred times a second. That is slow enough for an earpiece to follow. A crystal earpiece bends a tiny plate when the voltage across it changes, the plate pushes the air, and you hear the voice. It needs almost no current, which is all this radio has to give. It also lets no steady current through. That is why the set needs the resistor across it, often about 47,000 ohms: it gives the capacitor's charge a way out.

### The whole radio

Four jobs in a row, and nothing but the wave's own energy to do them:

1. **Antenna and ground:** the wave pushes charge up and down the wire.
2. **Coil and capacitor:** they ring with one station, so that one builds up and the rest don't.
3. **Diode:** it lets through one direction, so the swings stop canceling.
4. **Earpiece, with its capacitor and resistor:** they follow the size of the swings, which is the sound.

## Play with it

[![Getting the message back simulation](../../../sims/detector/preview.png)](../../../sims/detector/index.html)

Open the sim: [Getting the message back](../../../sims/detector/index.html)

Try this:
1. Press **No diode**. Look at chart 3. Why is it flat when chart 1 is full of swings?
2. Press **Germanium diode**. What changed in chart 2? What does chart 3 follow now?
3. Slide **Smoothing time** all the way down. What do you see at the earpiece? Then slide it all the way up. What goes wrong at each end?
4. Find the smoothing time that copies the message best. Read the score.
5. Turn the size of the swings down to 0.5 V and press **Silicon diode**. Which part of the message is lost? Switch back to germanium and compare.
6. With silicon, how weak can the signal get before nothing gets through at all?

### Build it: the radio bench

[![The radio bench simulation](../../../sims/radio-bench/preview.png)](../../../sims/radio-bench/index.html)

Open the sim: [The radio bench](../../../sims/radio-bench/index.html)

Every part you have met is here, with its real size. Three stations are in the air.

1. Turn the **Tuning capacitor** until one station builds up. Press **Listen**.
2. Find all three stations. Write down the capacitor setting for each.
3. Take the diode out. What do you hear? Put it back.
4. Swap to a silicon diode. What happens, and why?
5. Take the ground off. Then shorten the antenna wire. Which hurts more?
6. Change the turns on the coil. Where do the stations move on the capacitor's dial?
7. Make the faintest station as loud as you can. Which settings did it?
8. When your radio plays a station the way you want it, press **Keep my radio**. It goes into your notebook, and from there you can put it in your portfolio. It opens again still working, set as you left it.

**In your notebook:** draw the radio from memory, four jobs in a row, and write one line under each part saying what would happen without it. Check your lines against the bench.

## Worked example

A crystal set has a 47,000 ohm resistor and a capacitor of 0.0000000047 farads (4.7 nF) across its earpiece. How long does the capacitor take to empty, and does that fit between the carrier and the sound?

1. **The rule:** time = resistance × capacitance.
2. **Work it out:** 47,000 × 0.0000000047 = 0.00022 seconds, about a fifth of a thousandth of a second.
3. **The carrier:** at 1,000,000 Hz one swing takes a millionth of a second. The capacitor's time is 220 times longer, so the bumps are smoothed away.
4. **The sound:** a 400 Hz note takes 0.0025 seconds a swing. The capacitor's time is about 11 times shorter, so it can follow.

It fits.

## Your turn (faded example)

A signal's swings reach 0.5 volts at their biggest. Treat each diode's step as a sharp wall.

1. Through a germanium diode (step 0.2 V), the tops that get through reach 0.5 − ___ = ___ V.
2. Through a silicon diode (step 0.6 V), the tops reach ___.
3. So for this signal the ___ diode is the one to use.

<details><summary>Answer</summary>

1. 0.5 − 0.2 = 0.3 V.
2. Nothing, with the step as a wall. In a real silicon diode a trace leaks through, far too little to hear.
3. Germanium.

</details>

## Say why

Why can't you hear the radio wave straight from the tuned circuit? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Its swings are equal both ways, so they average to nothing.
- A diode removes one side and a capacitor follows the tops.

</details>

## Practice

1. Why is the earpiece silent with no diode?

<details><summary>Answer</summary>

The swings go up as much as down, far too fast for the earpiece to follow, so it feels their average, which is zero.

</details>

2. The swings reach 0.9 volts. With the step as a sharp wall, how high do the tops reach after a silicon diode with a 0.6 volt step?

<details><summary>Answer</summary>

0.3 volts. 0.9 − 0.6.

</details>

3. The smoothing capacitor is far too big. What happens to the sound?

<details><summary>Answer</summary>

The capacitor can't empty fast enough to follow the message down, so the rises and falls are flattened and the sound is weak and dull.

</details>

4. Which part of the radio picks one station out of all the others?

<details><summary>Answer</summary>

The coil and the tuning capacitor. They ring at one frequency, so only the station at that frequency builds up.

</details>

## Check yourself

1. Where in the signal is the message?
2. What does the diode do?
3. What does the capacitor across the earpiece do?

<details><summary>Answer</summary>

1. In the size of the carrier's swings: the shape traced by their tops.
2. It lets current through in one direction only, so the swings no longer average to zero.
3. It fills on each swing and empties slowly, so its voltage follows the tops of the swings.

</details>

## Try it outside the lesson

**Where this is used:** AM radios do this job too, and most then use a battery to make the sound louder. The same two steps, one-way and then smooth, turn the alternating current from a wall socket into the steady current a phone charger gives out. A diode and a capacitor are in nearly every power supply you own.

**Stay safe:** a crystal radio needs no battery, but its antenna can be dangerous: one that touches a power line can electrocute you ([US safety standard for CB base station antennas, on power-line electrocution](https://www.ecfr.gov/current/title-16/chapter-II/subchapter-B/part-1204), checked January 1, 2027). Follow the antenna safety rules in [Antennas and the ground](../03-waves/07-antennas-and-the-ground.md), and never connect any part of the set to a wall socket, which can kill ([OSHA electrical safety](https://www.osha.gov/sites/default/files/publications/OSHA3294.pdf), checked January 1, 2027).

**One thing to do today:** look at the plug-in charger for a phone. Its label says something like "input 100 to 240 V AC, output 5 V DC". Inside, diodes and capacitors are doing to the wall's current what your radio does to the wave.

**Worth keeping:** the diode lets one direction through so the swings stop canceling, and the capacitor follows their tops. Antenna, tuned circuit, diode, earpiece: that is a radio.

## Where this goes next

- [A message on a wave](./01-a-message-on-a-wave.md) has the other ways to put a message on a carrier, which need more than a diode to undo.
- [Wifi and Bluetooth](./02-wifi-and-bluetooth.md) are the same four jobs, done by chips, at frequencies thousands of times higher.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
