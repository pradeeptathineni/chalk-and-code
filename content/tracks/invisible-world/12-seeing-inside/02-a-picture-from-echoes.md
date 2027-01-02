---
id: invisible-world.seeing-inside.a-picture-from-echoes
title: "A picture from echoes"
summary: "Explain how an ultrasound scanner turns the timing of echoes into a picture, work out a depth from an echo time, and say why a higher pitch sees finer detail but not as deep."
level: 3
tags: [ultrasound, echoes, medicine, sound, evidence]
track: invisible-world
unit: seeing-inside
prerequisites: [invisible-world.sound-you-cant-hear.ultrasound, math.ratios-and-rates.unit-rates-and-speed, invisible-world.sound-you-cant-hear.sound-is-a-wave]
sims: [see-inside]
sources: []
audience: ["grades 6–10"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - explain how echoes of ultrasound draw a picture of what is under the skin
> - work out how deep a surface is from the time its echo takes
> - say why the probe needs gel, and why bone and air leave shadows
> - choose between a high pitch and a low one for a job

## From earlier lessons

- From [Too high to hear: bat sonar, dolphins and seeing inside the body](../06-sound-you-cant-hear/02-ultrasound.md), unit 1: the longer an echo takes, the further away the thing it bounced off.
- From [Unit rates and speed](../../math/05-ratios-and-rates/02-unit-rates-and-speed.md), unit 6 of Math: find the amount for 1, then compare.
- From [Sound is a wave: pitch, loudness and the edges of hearing](../06-sound-you-cant-hear/01-sound-is-a-wave.md), unit 1: pitch is frequency, and wavelength is the distance from one squeeze to the next.

Sound goes 1,500 m each second in water. How far does it go in 2 seconds?

<details><summary>Answer</summary>

3,000 m.

</details>

## Start here

First, one from daily life. You shout "hello" toward a distant cliff. What comes back to you a moment later?

<details><summary>Answer</summary>

Your own voice: an echo. You already know this one: sound can bounce back. Here you'll find out how a scanner turns echoes into a picture.

</details>

A scan of a baby months before it is born shows its heart beating.

No light reached the baby and none came back. No X-rays were used. So what made the picture?

## The common wrong idea

"An ultrasound scan is a kind of camera that sees through skin."

It feels right because the result is a moving picture on a screen.

A camera collects light. A scanner collects only times and loudness: how long after each short pulse of sound an echo came back, and how strong it was. The picture is drawn from those by a computer. Where each dot goes on the screen is worked out from a time and the speed of sound, and how bright it is from the loudness.

## The idea

**Shout, then listen.** From [Ultrasound](../06-sound-you-cant-hear/02-ultrasound.md), a bat finds a moth by the echo of its call. A scanner's probe does the same thing through skin. It sends a pulse of sound lasting about a millionth of a second, then listens.

**Every surface sends a little back.** Sound travels at slightly different speeds in fat, muscle, and fluid. Wherever the pulse crosses from one into another, a small part of it turns back and the rest carries on. So one pulse gives a string of echoes, one from each surface it crossed.

**Time gives depth.** In flesh, sound travels about 1,540 meters a second, which is 0.154 cm in a millionth of a second. The pulse has to go down and come back, so

$$\text{depth} = \frac{\text{speed} \times \text{time}}{2}$$

This is the echo calculation from [Ultrasound](../06-sound-you-cant-hear/02-ultrasound.md), with a much shorter time.

**From a line to a picture.** One pulse gives the depths of the surfaces along one line. Slide the probe a little and send another. Put the lines side by side, with a bright dot for each echo, and they draw the outline of whatever is underneath. A real probe holds a row of more than a hundred tiny senders and does this dozens of times a second, which is why the picture moves.

**Why the gel.** Air and flesh carry sound so differently that at a surface between them almost the whole pulse turns back. A film of air between the probe and the skin would stop nearly all of it going in. The gel fills that gap.

**Shadows.** Something like this happens inside the body at bone, at a hard stone, or at a pocket of gas: a strong echo comes back and hardly any sound goes on. Gas turns back nearly all of the pulse. Bone and stones send back a large part and soak up the rest. Behind them the picture is blank. That is why ultrasound can't show the inside of the lungs or see well through the skull. A blank stripe behind a bright spot is also how a stone gives itself away.

**Pitch is a trade.** Two surfaces show as two echoes only if they are farther apart than about one wavelength (any closer, and their echoes overlap and arrive as one), and a higher pitch has shorter waves, because the speed is the same and more waves are sent each second. But flesh soaks up high pitches faster, so they fade before they get deep. Each vibration loses a little energy as heat, and a high pitch makes more vibrations over the same distance.

| Pitch | Wavelength in flesh | Reaches about | Used for |
|---|---|---|---|
| 3 MHz | 0.5 mm | 13 cm | deep organs, a baby in the womb |
| 10 MHz | 0.15 mm | 4 cm | things near the skin: tendons, the eye, blood vessels in the neck |

MHz means a million vibrations a second. The highest sound you can hear is about 0.02 MHz.

**Why it is the first choice for a baby.** There is no ionizing radiation. Ultrasound has been used for decades with no harm shown, but it can warm flesh slightly, so it is used when there is a medical reason and not just for a keepsake picture. Ian Donald made the first scans of unborn babies in Glasgow in 1958. His first machine was one a factory used to find flaws in steel.

## Play with it

[![The picture from echoes simulation](../../../sims/see-inside/preview.png)](../../../sims/see-inside/index.html?mode=echo)

Open the sim: [A picture from echoes](../../../sims/see-inside/index.html?mode=echo)

Try this:
1. Start with the flat layers at a pitch of 3 MHz. Read **First echo back after** and work out the depth yourself: 0.154 cm for each µs, then halve it. Does it roughly match **So that surface is**?
2. Press **Sweep the probe across**. How many layers does the picture show? How deep is the deepest?
3. Raise the pitch one step at a time, sweeping each time. At what pitch does the deepest layer disappear? Why?
4. Keep raising it to 6 MHz. Look at the layer at 4 cm. What was hiding there at 3 MHz?
5. Is there any one pitch that shows both the deepest layer and the thin wall?
6. Choose the organ with a stone in it, at 3 MHz, and sweep. Find the stone. What does the picture show underneath it? Slide the probe over the stone and read the message.
7. Choose the hidden lump. Sweep, then find how deep its top is and how wide it is.

**Use the whiteboard:** draw the probe, one pulse going down through three surfaces, and the three echoes coming back, each labeled with its time.

## Worked example

An echo comes back 100 µs (millionths of a second) after the pulse was sent. How deep is the surface that sent it?

1. Distance the sound traveled, there and back: $0.154 \times 100 = 15.4$ cm.
2. Halve it for one way: $15.4 \div 2 = 7.7$ cm.

The surface is **7.7 cm** under the skin.

## Your turn (faded example)

An echo comes back 40 µs after the pulse.

1. There and back: $0.154 \times 40 = \square$ cm.
2. One way: $\square \div 2 = \square$ cm.

<details><summary>Answer</summary>

1. 6.16 cm.
2. 3.08 cm, or about 3.1 cm deep.

</details>

## Say why

Why does a scanner halve the echo's trip to get the depth? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The pulse goes down to the surface and back.
- The time covers the depth twice.

</details>

## Practice

1. A scan shows a bright curved line with a dark stripe running straight down from it to the bottom of the picture. What is the bright line likely to be, and what is the stripe?

<details><summary>Answer</summary>

Something hard, such as a stone or a bone, which sent back a large part of the pulse and soaked up the rest. The stripe is its shadow: hardly any sound got past it, so no echoes came back from below.

</details>

2. A doctor wants to look at a tendon 1 cm under the skin of a wrist. Should the pitch be nearer 3 MHz or 10 MHz? Why?

<details><summary>Answer</summary>

Nearer 10 MHz. The tendon is close to the surface, so reach doesn't matter, and the shorter waves of the higher pitch show finer detail.

</details>

## Check yourself

1. What does the scanner measure?
2. Why is the distance halved to get the depth?
3. Why can't ultrasound show the inside of a lung?
4. What do you gain and lose by raising the pitch?

<details><summary>Answer</summary>

1. How long after each pulse the echoes come back, and how strong they are.
2. The time covers the trip down and the trip back.
3. The lung is full of air, and at a surface between flesh and air nearly all the sound turns back, so nothing gets in.
4. You gain finer detail, because the waves are shorter. You lose depth, because flesh soaks up high pitches sooner.

</details>

## Try it outside the lesson

**One thing to do today:** clap once in a bathroom, then once in a room with a sofa and curtains, and say which one rings more.

**Worth keeping:** a scanner times echoes, and the longer an echo takes to come back, the deeper the surface.

## Where this goes next

- A third way in, using a magnet and a radio: [MRI: listening to water](./03-listening-to-water.md)
- You will use an ultrasonic microphone in the final project, [The evidence file](../13-the-evidence-file/index.md)

## Sources and credits

Written for this course. See [Credits](../../../credits.md).
