---
id: physics.space-and-gravity.gravity-with-numbers
title: "Gravity with numbers"
summary: "Work out the pull between any two masses, find where 9.8 comes from, and see why astronauts float in gravity nearly as strong as yours."
level: 3
tags: [physics, gravity, inverse square, weight, orbit]
track: physics
unit: space-and-gravity
prerequisites: [physics.space-and-gravity.why-things-fall, physics.pushes-and-pulls.force-mass-acceleration, physics.pushes-and-pulls.forces-in-pairs, math.powers-and-roots.scientific-notation]
sims: [two-pulls]
sources: []
audience: ["grades 6–8 and up"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - work out the pull of gravity between two masses
> - say what happens to the pull when the distance doubles
> - work out how fast things fall on another world from its mass and size

## From earlier lessons

- From [Why things fall](./01-why-things-fall.md), unit 3: down means toward Earth's center, and without air all things speed up alike.
- From [Force, mass and acceleration](../02-pushes-and-pulls/03-force-mass-acceleration.md), unit 3: net force = mass × acceleration, and weight = mass × 9.8 on Earth.
- From [Pushing back: forces come in pairs](../02-pushes-and-pulls/04-forces-in-pairs.md), unit 3: forces come in pairs that are equal and opposite and act on two different things.
- From [Scientific notation](../../math/11-powers-and-roots/02-scientific-notation.md), unit 10 of Math: the power of ten carries the size of a number.

Earth pulls on you. Do you pull on Earth, and how hard?

<details><summary>Answer</summary>

Yes, exactly as hard, in the opposite direction.

</details>

## Start here

First, one from daily life. You toss a ball straight up. What does it do next?

<details><summary>Answer</summary>

It comes back down. You already know this one.

</details>

Here are two facts that don't seem to fit together.

The Moon has about one eighty-first of the Earth's mass. So you might expect to weigh one eighty-first as much there. But astronauts on the Moon weighed about one *sixth* of their Earth weight. Much more than expected.

Something other than mass is helping the Moon hold on to them. What else is different about standing on the Moon?

Here is a second puzzle to keep in mind. Astronauts in the space station float. The station is 400 km up. The Earth is 6,371 km in radius. Does it seem likely that gravity has run out, that close?

## The common wrong idea

"Twice as far away, so half the pull."

It feels right because that is how sharing usually goes: double one thing and the other halves.

But gravity reaches out in every direction at once. Picture it spread over a sphere around the mass. A sphere twice as wide has four times the surface, so the same reach is spread four times as thin. Twice as far, the pull is a quarter. Three times as far, a ninth. That is why the pull fades fast at first and then lingers: it never quite runs out, and the 400 km to the space station turns out to be hardly any distance at all.

## The idea

**Every mass pulls every other mass.** Newton's rule for how hard:

$$F = G \times \frac{m_1 \times m_2}{d^2}$$

- $m_1$ and $m_2$ are the two masses, in kilograms.
- $d$ is the distance between their *centers*, in meters.
- $G$ is a fixed number that sets the size of gravity: $6.674 \times 10^{-11}$ in these units.

$G$ is tiny. Two people a meter apart pull each other with about a quarter of a millionth of a newton. Gravity only shows when at least one mass is the size of a world.

**Read the rule one part at a time.**

- Double either mass, and the pull doubles.
- Double the distance, and the pull falls to a *quarter*. Triple it, a ninth. This is the **inverse square** rule, and the same shape turns up for light spreading from a lamp and for the push between charges.

**Where 9.8 comes from.** You are one of the masses and the Earth is the other. The distance between centers is the Earth's radius. Your weight is $F$, and weight is also your mass times $g$. Your mass cancels, leaving

$$g = \frac{G \times M}{R^2}$$

with $M$ the world's mass and $R$ its radius. So $g$ isn't a number to memorize. It is the Earth's mass and size, in disguise.

**That solves the Moon puzzle.** The Moon has less mass, which weakens its pull. It is also much smaller, so standing on it you are much closer to its center, which strengthens the pull. The two effects work against each other.

## Play with it

[![Two pulls simulation](../../../sims/two-pulls/preview.png)](../../../sims/two-pulls/index.html)

Open the sim: [Two pulls](../../../sims/two-pulls/index.html)

1. Press **Numbers**, then **Earth and Moon**, and write down the pull.
2. Halve **Centers apart, in thousand km** to 192. Predict the new pull first. Then halve it again.
3. Put the distance back. Double **Mass of A, in Earths**. Then double **Mass of B, in Moons** as well. What is the pull now, as a multiple of where you started?
4. Find two different settings that give exactly the same pull as the real Earth and Moon.
5. Make a table of pull against distance for all eight distances, and sketch it. Is it a straight line?

## Worked example

**Earth's surface.** $M = 5.972 \times 10^{24}$ kg and $R = 6.371 \times 10^6$ m.

1. $R^2 = 6.371^2 \times 10^{12} \approx 40.59 \times 10^{12}$
2. $G \times M = 6.674 \times 5.972 \times 10^{13} \approx 39.86 \times 10^{13}$
3. $g = 39.86 \times 10^{13} / (40.59 \times 10^{12}) \approx 9.82$ m/s²

**The Moon's surface.** $M = 7.342 \times 10^{22}$ kg and $R = 1.737 \times 10^6$ m.

1. $R^2 \approx 3.017 \times 10^{12}$
2. $G \times M = 6.674 \times 7.342 \times 10^{11} \approx 49.0 \times 10^{11}$
3. $g = 49.0 \times 10^{11} / (3.017 \times 10^{12}) \approx 1.62$ m/s²

That is about a sixth of Earth's, as the astronauts found. The mass alone would have made it an eighty-first. Being 3.7 times closer to the center multiplies that by $3.67^2 \approx 13.5$.

**The space station.** It is 400 km up, so its distance from the Earth's center is $6{,}371 + 400 = 6{,}771$ km. The pull goes with one over distance squared:

$$\left(\frac{6{,}371}{6{,}771}\right)^2 \approx 0.885$$

Gravity there is about 89 percent of its strength on the ground. Without it the station would leave in a straight line, as the ball did in [Going in circles](../07-two-directions/02-going-in-circles.md) when the string was cut. Astronauts float because they and the station are falling together, all the time, around the Earth. Standing on a scale in a falling elevator, you'd read zero too.

## Your turn (faded example)

Mars has $M = 6.417 \times 10^{23}$ kg and $R = 3.39 \times 10^6$ m.

1. $R^2 = 3.39^2 \times 10^{12} \approx \square \times 10^{12}$
2. $G \times M = 6.674 \times 6.417 \times 10^{12} \approx \square \times 10^{12}$
3. $g \approx \square / \square \approx \square$ m/s²

<details><summary>Answer</summary>

$R^2 \approx 11.49 \times 10^{12}$ and $G \times M \approx 42.83 \times 10^{12}$, so $g \approx 42.83 / 11.49 \approx 3.73$ m/s². You'd weigh a little over a third of your Earth weight.

</details>

## Say why

Why does a hammer fall at the same rate as a coin, without air? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The heavier one is pulled harder, in step with its mass.
- It also takes more force to speed up, in step with its mass, so the mass cancels.

</details>

## Practice

1. Two asteroids pull each other with 800 N. They drift to four times the distance. What is the pull now?

<details><summary>Answer</summary>

Four times the distance gives one sixteenth of the pull: $800 / 16 = 50$ N.

</details>

2. A planet has the same mass as the Earth and twice its radius. What is $g$ at its surface?

<details><summary>Answer</summary>

A quarter of Earth's: about $9.8 / 4 \approx 2.5$ m/s². You are twice as far from the center.

</details>

3. The Earth pulls the Moon with about $1.98 \times 10^{20}$ N. How hard does the Moon pull the Earth?

<details><summary>Answer</summary>

Exactly as hard: $1.98 \times 10^{20}$ N. Forces come in equal pairs. The Earth hardly moves because it has 81 times the mass.

</details>

4. Why can't you feel the gravity of a parked truck?

<details><summary>Answer</summary>

$G$ is tiny. Even a 10,000 kg truck a meter away pulls a 50 kg person with about 0.00003 N. That is the weight of a few milligrams, far too little to feel.

</details>

5. A friend says a scale on the space station reads zero, so gravity there must be zero. What is wrong with the argument?

<details><summary>Answer</summary>

A scale reads how hard the floor pushes up on you, not how hard gravity pulls. The station and the astronaut are both falling freely, so the floor doesn't push. Gravity is still about 89 percent of its ground strength, and it is what keeps the station going round.

</details>

## Check yourself

1. What happens to gravity's pull when the distance between centers triples?
2. Which two facts about a world set how fast things fall at its surface?
3. Why do astronauts in orbit float?

<details><summary>Answer</summary>

1. It falls to one ninth.
2. Its mass and its radius.
3. They and their ship are falling together around the Earth, so nothing presses on them.

</details>

## Try it outside the lesson

**Keep this:** Keep your table of pull against distance in your notebook, with the sketch. You'll meet the same curve again whenever something spreads out from a point.

**One thing to do today:** in a darkened room, hold a flashlight or phone light near a wall and then farther back, and watch the patch spread and dim, the way gravity's pull thins with distance.

**Worth keeping:** twice as far from a planet's center, its pull is a quarter.

## Where this goes next

- [Orbits: falling and missing](./02-orbits.md)
- [Drawing the push: field arrows](../../electricity/08-fields-and-voltage/01-field-arrows.md), where charges follow the same inverse square rule

## Sources and credits

The activities, problems, and worked numbers are original to this lesson. See [Credits](../../../credits.md) for licenses.
