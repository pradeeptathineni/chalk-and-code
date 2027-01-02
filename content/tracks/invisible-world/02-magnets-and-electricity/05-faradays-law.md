---
id: invisible-world.magnets-and-electricity.faradays-law
title: "Faraday's law: a changing field makes a voltage"
summary: "Move a magnet through a coil, see when a voltage appears, and work out how big it is from how fast the field through the coil changes."
level: 3
tags: [physics, electromagnetism, induction, faraday, generators]
track: invisible-world
unit: magnets-and-electricity
prerequisites: [invisible-world.magnets-and-electricity.motors-and-generators, electricity.fields-and-voltage.field-lines-and-shielding, invisible-world.magnets-and-electricity.moving-charges-curve]
sims: [induction]
sources:
  - { title: "OpenStax College Physics 2e, 23.2 Faraday's Law of Induction: Lenz's Law", url: "https://openstax.org/books/college-physics-2e/pages/23-2-faradays-law-of-induction-lenzs-law", license: "CC-BY-4.0", use: reference }
audience: ["grades 7–10"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - say what has to happen for a magnet to make a voltage in a coil
> - predict what moving faster, or adding turns, does to that voltage
> - work out the voltage from the change in flux, the time it took, and the number of turns

## From earlier lessons

- From [Motors, speakers and generators: magnets that move, and moves that make electricity](./03-motors-and-generators.md), unit 7: a generator turns movement into electricity.
- From [Field lines, and why a metal box keeps a field out](../../electricity/08-fields-and-voltage/02-field-lines-and-shielding.md), unit 6: crowded field lines mean a strong field.
- From [Moving charges curve: auroras and old televisions](./09-moving-charges-curve.md), unit 7: a magnetic field pushes a moving charge sideways.

What does it take for a magnet and a coil to make electricity?

<details><summary>Answer</summary>

Movement between them.

</details>

## Start here

A bicycle light that runs off the wheel is bright when you ride fast. What does it do when you stop?

It goes out, and you knew that. The magnet inside is still there and just as strong. So a magnet alone isn't enough. Something about the *moving* matters. In Motors and generators you saw that it happens. This lesson says exactly what matters, and how much voltage you get.

## The common wrong idea

"A stronger magnet next to a coil makes more electricity."

It feels right because stronger usually means more. But put the strongest magnet in the world inside a coil and hold it still, and the meter reads zero. Nothing is used up and nothing flows. A voltage appears only while the field through the coil is *changing*. A weak magnet moved quickly beats a strong one held still.

## The idea

**A voltage appears across a coil only while the magnetic field passing through it is changing. The faster the change, the bigger the voltage.**

Think of the magnet's field as a spray of lines. Some of them pass through the coil's opening. How much field passes through is called the **flux**. It is measured in **webers** (Wb). Flux is large when a strong magnet is inside the coil, and small when the magnet is far away.

Now move the magnet toward the coil. The flux rises, and while it is rising the meter swings one way. Stop, and the meter drops to zero, even with the magnet sitting inside. Pull the magnet out. The flux falls, and the meter swings the other way.

Michael Faraday found this in 1831. He had spent years looking for a current from a steady magnet. What he found was that it takes a change.

### How big

> voltage = turns × change in flux ÷ time taken

- **change in flux**: how much more, or less, field passes through each turn at the end than at the start.
- **time taken**: do the same change in half the time and the voltage doubles.
- **turns**: every turn of the coil feels the same change, and their voltages add up.

That is **Faraday's law**. A coil of 50 turns whose flux changes by 0.002 Wb in 0.1 seconds gives 50 × 0.002 ÷ 0.1 = 1 volt.

### Same change, any speed

Push the magnet in slowly and you get a low voltage for a long time. Push it in fast and you get a high voltage for a short time. The change in flux is the same both ways. Speed only decides how the voltage is spread over time.

### Which way

The voltage on the way in is opposite to the voltage on the way out. Turn the magnet around and both swap. So a magnet moved in and out, over and over, makes a voltage that keeps reversing. Hold that thought: it is the next lesson.

## Play with it

[![Magnet and coil simulation](../../../sims/induction/preview.png)](../../../sims/induction/index.html)

Open the sim: [Magnet and coil](../../../sims/induction/index.html)

Try this:
1. Press **Push it through slowly**. Watch the blue line (flux) and the yellow line (voltage). Where is the magnet when the voltage is zero in the middle of the pass?
2. Press **Push it through fast**. Before you look: how many times taller will the yellow line be? The fast push is 4 times the speed.
3. Slide the magnet by hand to the middle of the coil and let go. The flux is as big as it gets. What does the meter read?
4. Double the turns. What happens to the voltage for the same push?
5. Tick **Turn the magnet around** and push it through again. What changes?
6. Wiggle the magnet back and forth by hand near the edge of the coil. What does the yellow line look like?

**Keep this:** write in your notebook the biggest voltage for the slow push and for the fast push with 200 turns. You will check them against the rule in the practice below.

## Worked example

The flux through each turn of a 100-turn coil rises by 0.003 Wb as a magnet is pushed in. The push takes 0.5 seconds. What voltage appears across the coil?

1. **What do we know?** Turns 100, change in flux 0.003 Wb, time 0.5 s.
2. **The rule:** voltage = turns × change in flux ÷ time taken.
3. **Work it out:** 100 × 0.003 ÷ 0.5 = 0.6 V.

Push it in twice as fast, in 0.25 seconds, and the voltage is 100 × 0.003 ÷ 0.25 = 1.2 V.

## Your turn (faded example)

The flux through each turn of a 200-turn coil falls by 0.001 Wb as a magnet is pulled out. The pull takes 0.1 seconds.

1. voltage = ___ × ___ ÷ ___ = ___ V.
2. If the pull took 0.2 seconds instead, the voltage would be ___ V.
3. Compared with pushing the magnet in, the meter swings the ___ way.

<details><summary>Answer</summary>

1. 200 × 0.001 ÷ 0.1 = 2 V.
2. 1 V. Twice the time, half the voltage.
3. The opposite way. The flux is falling instead of rising.

</details>

## Say why

Why does a magnet resting inside a coil make no voltage? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Only a changing amount of field through the coil makes voltage.
- A strong field that stays the same changes nothing.

</details>

## Practice

1. The flux through each turn of a 50-turn coil changes by 0.002 Wb in 0.1 seconds. What is the voltage?

<details><summary>Answer</summary>

1 V. Voltage = turns × change in flux ÷ time = 50 × 0.002 ÷ 0.1.

</details>

2. A magnet pushed into a coil gives 30 mV. The coil is rewound with three times as many turns and the push is repeated. What is the voltage?

<details><summary>Answer</summary>

90 mV. Each turn adds the same voltage, so three times the turns gives three times the voltage.

</details>

3. A strong magnet rests inside a coil. What does the meter read, and why?

<details><summary>Answer</summary>

Zero. The flux through the coil is large but it isn't changing, and only a change makes a voltage.

</details>

4. In the simulation, a slow push at 20 cm each second gives a peak of about 54 mV with 200 turns. What should the fast push, at 80 cm each second, give?

<details><summary>Answer</summary>

About 216 mV. The flux changes four times as fast, so the voltage is four times as big.

</details>

## Check yourself

1. What has to be happening for a coil to have a voltage across it?
2. Name three ways to get a bigger voltage from a magnet and a coil.
3. What is different about the voltage when the magnet goes in and when it comes out?

<details><summary>Answer</summary>

1. The magnetic flux through the coil has to be changing.
2. Move the magnet faster, use more turns, or use a stronger magnet (so that the flux changes by more).
3. It points the opposite way.

</details>

## Try it outside the lesson

**Where this is used:** Most power stations spin magnets past coils, or coils past magnets, to make the flux change again and again. So does the generator on a bicycle and the one in a wind turbine. (Solar panels are the exception: nothing in them turns.) A guitar pickup is a coil around a magnet: the steel string shakes the field and a small voltage copies the string's motion. A wireless phone charger changes the field through a coil in the phone thousands of times a second. And a radio antenna works because a radio wave is a changing field arriving from far away.

**Stay safe:** if you try this with a real magnet and coil, use no battery or wall power, and never put small magnets in or near your mouth or nose: swallowed magnets can badly injure you, and a swallowed magnet needs a doctor right away ([CPSC on magnets](https://www.cpsc.gov/Safety-Education/Safety-Education-Centers/Magnets), checked January 1, 2027). Strong magnets snap together hard enough to pinch skin and chip. Keep them away from phones and cards, and well away from anyone with a pacemaker or other implant: the FDA advises at least 6 inches (15 cm) even for the magnets in phones ([FDA](https://www.fda.gov/radiation-emitting-products/cell-phones/magnets-cell-phones-and-smart-watches-may-affect-pacemakers-and-other-implanted-medical-devices), checked January 1, 2027).

**One thing to do today:** find a bicycle light powered by the turning wheel (not by batteries). Turn the wheel slowly, then faster, keeping fingers clear of the spokes, and watch the light change. No such light? In the simulation Magnet and coil, push the magnet through slowly, then fast, and watch the voltage change.

**Worth keeping:** only a *changing* field makes a voltage, and voltage = turns × change in flux ÷ time taken.

## Where this goes next

- [Motors, speakers and generators](./03-motors-and-generators.md) is the machine built on this law.
- [The push on a wire](./04-the-push-on-a-wire.md) is the same connection run the other way: current in, motion out.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).
