---
id: invisible-world.light-we-cant-see.light-comes-in-packets
title: "Light comes in packets: the experiment waves can't explain"
summary: "Shine light on a metal and find that color, not brightness, decides whether electrons come out. Work out a packet's energy from its wavelength."
level: 3
tags: [physics, light, electromagnetism, photons]
track: invisible-world
unit: light-we-cant-see
prerequisites: [invisible-world.light-we-cant-see.measure-light-with-a-ruler, invisible-world.light-we-cant-see.two-slits, invisible-world.light-we-cant-see.the-spectrum, electricity.fields-and-voltage.voltage-as-height]
sims: [photon-gate]
sources: []
audience: ["grades 7\u20138 and up"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - describe the experiment that shows light arrives in packets
> - work out the energy of one packet from its wavelength
> - predict whether a given light frees electrons from a given metal, and how much energy they leave with
> - say what brightness changes and what color changes

## From earlier lessons

- From [Measure light with a ruler](./06-measure-light-with-a-ruler.md), unit 12: each color of light has a wavelength you can measure.
- From [How we know light is a wave: two slits](./05-two-slits.md), unit 12: light makes bands as waves do.
- From [The electromagnetic spectrum: from radio to gamma rays](./02-the-spectrum.md), unit 12: the shorter the wave, the more energy each packet of light carries.
- From [Voltage as height](../../electricity/08-fields-and-voltage/03-voltage-as-height.md), unit 6: voltage is the energy given to each bit of charge.

Which has the shorter wavelength, blue light or red?

<details><summary>Answer</summary>

Blue.

</details>

## Start here

First, one from daily life. A shop sells eggs only by the carton. Can you pay for one carton and a half?

<details><summary>Answer</summary>

No, you buy whole cartons. You already know this one: some things come only in whole pieces. Here you'll find out that light's energy does too.

</details>

Light can knock electrons out of a clean piece of metal. Dim violet light does it to sodium. Red light doesn't.

You're given a red lamp a thousand times brighter. Will that do it? Decide, and say why, before reading on.

## The common wrong idea

"Make the light bright enough and it will knock electrons out, whatever its color."

It feels right because it's how waves behave. A bigger ocean wave hits harder, and enough small waves, given time, will shift a boat. Two lessons ago you saw proof that light is a wave.

The experiment says no. Red light never frees an electron from sodium, however bright it is and however long you wait. Dim violet light does it at once. Something about light is not like an ocean wave.

## The idea

### What the experiment found

About 1900, physicists shone light of one color at a time onto clean metal in a glass tube with the air pumped out, and measured the electrons that came off. Three results didn't fit a wave:

1. **There's a cut-off color.** For each metal, light redder than a certain color frees nothing at all, at any brightness.
2. **Brightness changes how many, not how fast.** Brighter light of a working color frees more electrons. Each one leaves with no more energy than before.
3. **Color changes how fast.** Bluer light sends the electrons off with more energy.

And there's no delay. A wave would need time to build up enough energy in one spot. The electrons come out the instant the light is switched on.

### Einstein's answer

In 1905 Albert Einstein proposed that light delivers its energy in separate packets. Each packet gives all of its energy to one electron, or none. Packets don't add up: an electron that gets a packet too small to free it loses that energy to the metal as a trace of heat long before another one arrives. Think of a fairground coconut on its post. Table tennis balls thrown one at a time never knock it off, however many you throw, because it has settled again before the next one lands. One hard wooden ball can.

A packet of light is called a **photon**. You met the word in [The electromagnetic spectrum](./02-the-spectrum.md). This is the experiment behind it.

That explains all three results:

- If one packet carries less than it takes to pull an electron out, nothing leaves. More packets are more failures.
- Brighter light means more packets a second, so more electrons. Each packet is the same size as before.
- Bluer light means bigger packets, so each electron has more left over once it's out.

Robert Millikan spent ten years on careful measurements to prove Einstein wrong, and in 1916 he confirmed the idea instead. Einstein's Nobel Prize, in 1921, was for this.

### How big is a packet?

The shorter the wavelength, the more energy each packet carries. A shorter wave shakes more times each second, and a packet's energy grows in step with that frequency. A handy unit for energies this small is the **electron volt** (eV): the energy one electron gains when a battery pushes it through 1 volt.

**Energy of one packet, in eV = 1240 ÷ wavelength in nanometers**

| Light | Wavelength | One packet |
|---|---|---|
| Red | 620 nm | 2.0 eV |
| Violet | 400 nm | 3.1 eV |
| Ultraviolet | 310 nm | 4.0 eV |
| Ultraviolet | 248 nm | 5.0 eV |

### What the metal asks for

Each metal holds its electrons with its own grip. Sodium lets one go for about 2.3 eV. Zinc asks for about 4.3 eV, and copper about 4.7 eV.

**The most energy an electron can leave with = the packet's energy − what the metal asks for**

If that comes out below zero, no electron leaves. Violet light on sodium: 3.1 − 2.3 = 0.8 eV to spare. Red light on sodium: 2.0 is less than 2.3, so nothing. Visible light can't free electrons from zinc or copper at all. They need ultraviolet.

### So is light a wave or a packet?

Both descriptions are needed. Light travels and spreads like a wave: it bends around edges and makes the bright and dark bands of [the two slits](./05-two-slits.md). It arrives like packets: wherever it's taken in, it's taken in one whole packet at a time. Turn a two-slit lamp down until one packet crosses at a time, and the screen records single dots, one by one. Leave it running and the dots build up the same bands.

Nobody has a simpler picture than that. It's how light behaves.

### Where you meet it

- **Sunburn.** One ultraviolet packet carries enough energy to damage the DNA in a skin cell. Red and infrared packets don't. A fire's light warms your skin, and too much heat burns, but no single packet of it can do that damage. It's the same cut-off rule.
- **Cameras and solar panels.** A packet that lands in the silicon can free one electron inside it. A camera counts them, and a solar panel collects them as current.
- **LEDs run it backward.** In [Inside a diode](../../electricity/05-parts-with-personality/04-inside-a-diode.md), each electron that drops into a hole gives out one packet. A red packet is about 2 eV, so a red LED needs about 2 volts. A blue packet is nearer 2.7 eV, so a blue LED needs about 3.

## Play with it

[![Photon gate simulation](../../../sims/photon-gate/preview.png)](../../../sims/photon-gate/index.html)

Open the sim: [Photon gate](../../../sims/photon-gate/index.html)

Try this:
1. The lamp starts red, at 620 nm, on sodium. Turn the brightness all the way up. Does anything leave the plate? Compare the two bars.
2. Shorten the wavelength slowly. At which setting do electrons first leave? What color is that?
3. Go to 400 nm. Change the brightness from 2 to 9. What changes, and what stays the same?
4. Keep the brightness and go from 400 nm to 300 nm. What changes now?
5. Press **Zinc**. Find the longest wavelength that frees electrons. Do the same for **Copper**. Is either one visible light?
6. Set copper and 200 nm. Check the readout "The fastest leaves with" by doing the subtraction yourself.

## Worked example

Light of 500 nm shines on sodium, which asks for 2.3 eV. Do electrons come out, and with how much energy?

1. One packet carries 1240 ÷ 500 = 2.48 eV.
2. That's more than 2.3 eV, so electrons come out.
3. Each leaves with at most 2.48 − 2.3 = 0.18 eV.
4. Doubling the brightness doubles the number of electrons. The 0.18 eV stays the same.

## Your turn (faded example)

Light of 250 nm shines on zinc, which asks for 4.3 eV.

1. One packet carries 1240 ÷ ___ = ___ eV.
2. Is that more than 4.3 eV? ___
3. Each electron leaves with at most ___ − 4.3 = ___ eV.
4. The lamp is swapped for a much brighter one of 400 nm. Now ___ electrons come out, because ___.

<details><summary>Answer</summary>

1240 ÷ 250 = 4.96 eV, which is more than 4.3 eV. Each electron leaves with at most 4.96 − 4.3 = 0.66 eV. With 400 nm light, no electrons come out: each packet carries 3.1 eV, less than zinc asks for, and brightness only adds more packets of the same size.

</details>

## Say why

Why can't brighter red light do what dim blue light does here? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each electron takes its energy from one packet.
- Brighter light brings more packets, not bigger ones.

</details>

## Practice

1. Which result of the experiment can a wave picture not explain: that brighter light frees more electrons, or that red light frees none from sodium at any brightness?

<details><summary>Answer</summary>

That red light frees none at any brightness. A wave's energy adds up, so a bright enough or long enough red beam should work. It never does.

</details>

2. What is the energy of one packet of 620 nm light, and of 310 nm light?

<details><summary>Answer</summary>

1240 ÷ 620 = 2.0 eV, and 1240 ÷ 310 = 4.0 eV. Half the wavelength, twice the energy.

</details>

3. A metal asks for 3.0 eV. What is the longest wavelength that frees electrons from it?

<details><summary>Answer</summary>

The packet must carry more than 3.0 eV. 1240 ÷ 3.0 is about 413 nm, so the light must be shorter than that: violet or ultraviolet.

</details>

4. A dim ultraviolet lamp and a bright red lamp shine on zinc. Which one frees electrons, and what would making the red lamp brighter still do?

<details><summary>Answer</summary>

Only the ultraviolet lamp, if its packets carry more than 4.3 eV. A brighter red lamp sends more packets of about 2 eV each, and none of them is enough.

</details>

5. Transfer: plants use red and blue light to make food, and can't use infrared, even though sunlight has plenty of it. What does that suggest about the first step of making food?

<details><summary>Answer</summary>

It takes a packet of at least a certain energy, like freeing an electron from a metal. An infrared packet is too small for that step, and more of them don't add up.

</details>

## Check yourself

1. What does brightness change, and what does color change?
2. How do you find the energy of one packet from its wavelength?
3. Why does the cut-off color show that light comes in packets?

<details><summary>Answer</summary>

1. Brightness changes how many packets arrive, and so how many electrons leave. Color changes the size of each packet, and so whether electrons leave at all and how much energy they have.
2. In electron volts, it's 1240 divided by the wavelength in nanometers.
3. If energy arrived smoothly, enough of any color would free electrons in time. A cut-off means each electron gets one packet's worth or nothing.

</details>

## Try it outside the lesson

**One thing to do today:** find one red light or red patch on a screen and one blue one, and say which color's light comes in bigger packets. (It is the blue.)

**Worth keeping:** light travels as a wave and hands over its energy in packets, bigger for bluer light.

## Where this goes next

- [Polarized light: which way the wave shakes](./08-polarized-light.md)
- [The spectroscope](../11-lenses/05-the-spectroscope.md), where each line of color is packets of one size
- [Radioactivity](../10-radioactivity/index.md), where the packets are gamma rays

## Sources and credits

The photon gate, its numbers, and the activities are original.
