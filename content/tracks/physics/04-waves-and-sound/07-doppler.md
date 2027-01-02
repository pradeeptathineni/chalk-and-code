---
id: physics.waves-and-sound.doppler
title: "The Doppler effect: why a siren drops as it passes"
summary: "Watch a moving source squeeze its waves ahead and stretch them behind, and work out the pitch a listener hears."
level: 3
tags: [physics, waves, sound, doppler, pitch, speed]
track: physics
unit: waves-and-sound
prerequisites: [physics.waves-and-sound.vibrations, physics.waves-and-sound.echoes, physics.motion.relative-velocity, invisible-world.waves.measuring-waves]
sims: [doppler]
sources: []
audience: ["grades 6–8 and up"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - explain why a siren sounds higher coming toward you and lower going away
> - work out the pitch heard ahead of a moving source and behind it
> - say how the same effect measures the speed of a car and of a galaxy

## From earlier lessons

- From [Vibrations: back and forth, on time](./01-vibrations.md), unit 7: frequency is cycles each second.
- From [Echoes: timing sound](./03-echoes.md), unit 7: sound takes time to travel, at a speed set by the air.
- From [Relative velocity: crossing a river](../01-motion/05-relative-velocity.md), unit 4: a velocity always means relative to something, so name what.
- From [Measuring waves: amplitude, wavelength, frequency and speed](../../invisible-world/03-waves/02-measuring-waves.md), unit 11 of Electromagnetism: speed = wavelength × frequency.

500 waves reach you in one second. What frequency do you hear?

<details><summary>Answer</summary>

500 hertz.

</details>

## Start here

First, one from daily life. An ambulance with its siren on is coming toward you. Does the siren get louder or quieter as it gets closer?

<details><summary>Answer</summary>

Louder. You already know this one.

</details>

An ambulance comes down the street with its siren on. As it passes you, the note drops: "neee" turns into "yowww". The driver hears one steady note the whole time.

The siren didn't change. So what did?

Write down a guess before you go on.

## The common wrong idea

"The pitch goes up as the siren gets nearer, and down as it gets farther away."

It feels right because the sound does get louder as the ambulance gets nearer, and it is easy to mix up louder with higher.

Distance changes the loudness, not the pitch. An ambulance driving straight at you at a steady speed has the same high note when it is a kilometer away as when it is ten meters away. The note drops only as it goes by, because what counts is whether the source is moving toward you or away from you, and how fast.

## The idea

**A source that stands still.** Sound leaves a siren as waves that spread out at about 340 m/s in every direction. If the siren stands still, each wave is a ring centered on the same spot, and the rings are evenly spaced all round. Everyone hears the same pitch.

**A source that moves.** Each wave still spreads as a ring from the place where it was sent. But the source has moved on before it sends the next one. So ahead of the source, each new ring starts closer to the last, and the waves are **squeezed together**. Behind, each new ring starts farther from the last, and the waves are **stretched apart**.

**Shorter waves, higher pitch.** The waves all travel at 340 m/s through the air, whatever the source is doing. Squeezed waves arrive more often, so a listener ahead hears a higher pitch. Stretched waves arrive less often, so a listener behind hears a lower pitch. This change of pitch is the **Doppler effect**.

For a source moving at speed $v$:

$$\text{heard ahead} = \text{sent} \times \frac{340}{340 - v} \qquad \text{heard behind} = \text{sent} \times \frac{340}{340 + v}$$

Here is why. The time between two waves is $1 \div \text{sent}$ seconds. In that time the first wave travels $340 \div \text{sent}$ meters, and the source follows it by $v \div \text{sent}$ meters. So ahead, the wavelength is $(340 - v) \div \text{sent}$, and behind it is $(340 + v) \div \text{sent}$. The waves arrive at 340 m/s, so the frequency heard is 340 divided by the wavelength.

**As it passes.** Standing beside the road, you first have the source coming nearly straight at you, then crossing in front of you, then going nearly straight away. So the pitch slides from the high value, through the true pitch, to the low value. The closer you stand to its path, the more sudden the slide.

**Faster than sound.** At 340 m/s the source keeps up with its own waves, and they pile up in front of it. Faster still, it leaves them behind, and the rings overlap into a V-shaped edge. When that edge sweeps over a listener, all the piled-up sound arrives at once as a bang: a **sonic boom**.

**Not only sound.** A police radar sends radio waves at a car and catches the reflection. The moving car shifts the waves' frequency a tiny amount, and the size of the shift gives the speed. And light from distant galaxies arrives stretched toward the red end of the spectrum, which is called **red shift**. The farther the galaxy, the bigger the stretch. That is the main evidence that the universe is expanding.

## Play with it

[![Doppler simulation](../../../sims/doppler/preview.png)](../../../sims/doppler/index.html)

Open the sim: [A moving source of sound](../../../sims/doppler/index.html)

Try this:
1. The source sets off by itself. Set **Source speed** to 0. Look at the spacing of the rings to the left and to the right of the source. What does the listener hear?
2. Set the speed to 100 m/s. Compare the spacing ahead of the source and behind it. Then read "Heard straight ahead" and "Heard straight behind".
3. Press **From the start** and watch "The listener hears now" as the source goes by. Write down the highest and lowest values you see. At about what moment does it show the true 400 Hz? Tick **Play what the listener hears** and listen to it.
4. Set the speed to 170 m/s, half the speed of sound. Predict the pitch ahead before you read it.
5. Change **Pitch sent** to 800 Hz. Did the squeeze change, or only the numbers?
6. Set the speed to 340 m/s, then 400 m/s. What happens to the rings ahead of the source? What does the listener get before the edge reaches them?

Each ring in the picture stands for 80 waves, because real sound waves are far too close together to draw.

At home, hear it for yourself: set a phone to play a steady tone, put it in a sock or a small bag, tie it shut with a firm knot, and swing it in a circle on a string, outdoors and away from anything it could hit. Someone standing a few meters away hears the note wobble up and down. You, in the middle, don't. Why not?

## Worked example

An ambulance siren sends 680 Hz. The ambulance drives at 30 m/s. What do you hear before and after it passes?

1. Ahead: $680 \times 340 / (340 - 30) = 680 \times 340 / 310 \approx 746$ Hz.
2. Behind: $680 \times 340 / (340 + 30) = 680 \times 340 / 370 \approx 625$ Hz.
3. The note falls by about 121 Hz as it passes. In music that is a drop of about three notes on a piano, counting black keys.

Check with wavelengths. Standing still, one wave is $340 / 680 = 0.5$ m long. Ahead of the moving ambulance each wave is $(340 - 30) / 680 \approx 0.456$ m. Shorter waves at the same speed arrive more often: $340 / 0.456 \approx 746$ Hz.

## Your turn (faded example)

A train's horn sends 510 Hz. The train moves at 20 m/s.

1. Ahead: $510 \times 340 / (340 - \square) = 510 \times 340 / \square \approx \square$ Hz
2. Behind: $510 \times 340 / \square \approx \square$ Hz

<details><summary>Answer</summary>

Ahead: $510 \times 340 / 320 \approx 542$ Hz. Behind: $510 \times 340 / 360 \approx 482$ Hz.

</details>

## Say why

Why does a siren coming toward you sound higher? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each wave travels at the same speed from where it was sent.
- The source has moved closer before the next one, so the waves arrive more often.

</details>

## Practice

1. A car sounding a 400 Hz horn drives straight toward you at a steady speed. Does the pitch you hear rise as it gets closer?

<details><summary>Answer</summary>

No. It stays at one value, higher than 400 Hz, until the car passes. Only the loudness rises.

</details>

2. A source sends 300 Hz while moving at 68 m/s. What is heard ahead of it, and behind it?

<details><summary>Answer</summary>

Ahead: $300 \times 340 / 272 = 375$ Hz. Behind: $300 \times 340 / 408 = 250$ Hz.

</details>

3. You ride in the ambulance. Why do you hear no change in the siren?

<details><summary>Answer</summary>

You move with the source, so it is neither coming toward you nor going away from you. The waves reach you at the rate they are sent.

</details>

4. Standing by a track, you hear a train's horn at 550 Hz as it comes and 450 Hz as it leaves. Without working out the speed, is the horn's true pitch above or below 500 Hz?

<details><summary>Answer</summary>

A little below: 495 Hz. The rise ahead is always bigger than the drop behind, because dividing by a smaller number changes more than dividing by a bigger one. (The train is going 34 m/s.)

</details>

5. A star's light arrives shifted a little toward the blue end of the spectrum. Is the star moving toward us or away from us?

<details><summary>Answer</summary>

Toward us. Blue light has a higher frequency than red, so a shift toward blue is the same as a siren's raised pitch.

</details>

## Check yourself

1. What happens to the waves ahead of a moving source?
2. What decides the pitch you hear: how far away the source is, or how it is moving?
3. What is red shift?

<details><summary>Answer</summary>

1. They are squeezed closer together, so they arrive more often and the pitch is higher.
2. How it is moving: toward you or away, and how fast.
3. Light from a source moving away arriving stretched, toward the red end of the spectrum.

</details>

## Try it outside the lesson

**One thing to do today:** from indoors or well back from the road, listen to one vehicle go past and notice how its sound changes as it goes by.

**Worth keeping:** pitch shifts because the source is coming toward you or going away, not because it is near or far.

## Where this goes next

- [Space and gravity](../05-space-and-gravity/index.md), where the same stars and galaxies are held together
- [The spectrum](../../invisible-world/04-light-we-cant-see/02-the-spectrum.md), for the colors that a red shift moves along

## Sources and credits

The simulation, the numbers and the problems are original. The simulation's air is still and its sound never fades with distance. See [Credits](../../../credits.md).
