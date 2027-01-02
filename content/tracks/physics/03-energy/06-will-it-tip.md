---
id: physics.energy.will-it-tip
title: "Will it tip?"
summary: "Predict when something falls over from where its center of mass is and how wide its base is, and make it harder to tip."
level: 3
tags: [physics, turning, balance, center-of-mass, stability]
track: physics
unit: energy
prerequisites: [physics.energy.balance-point, physics.energy.levers]
sims: [balance-point]
sources: []
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - say when a standing object tips over
> - explain why a wide base and a low load make something steady
> - find the tilt at which a simple object tips

## From earlier lessons

- From [The balance point: where the weight acts](./05-balance-point.md), unit 6: things balance when the support is under the center of mass.
- From [Levers and simple machines](./03-levers.md), unit 6: force times distance from the pivot decides which way something turns.

A ruler balances on your finger at one spot. Where is its center of mass?

<details><summary>Answer</summary>

Directly above that spot.

</details>

## Start here

First, one from daily life. You bump the table. Which is more likely to fall over: a tall bottle standing up, or a book lying flat?

<details><summary>Answer</summary>

The tall bottle. You already know this one.

</details>

Stand with your heels and your back against a wall, with a clear floor in front of you. Now try to touch your toes without bending your knees, and stop as soon as you feel yourself tipping. Why can't you, when you can do it easily in the middle of the room?

## The common wrong idea

"Heavy things are hard to tip over."

It feels right because heavy things are hard to move at all.

A heavy load on a top shelf makes a cabinet easier to tip, and the same load on the bottom shelf makes it harder. What counts is where the weight is, not only how much there is.

## The idea

The **base** is the patch of ground between the outermost points an object stands on. For a person it runs from heels to toes and from the outside of one foot to the outside of the other.

Picture a line straight down from the [center of mass](./05-balance-point.md).

- If the line lands inside the base, the weight turns the object back onto its base. It stands.
- If the line lands outside the base, the weight turns the object over its edge. It tips.

A round bottom is different. As it leans, the point touching the floor rolls sideways. If the center of mass is low enough, that point moves out past it, so the weight turns the object back upright.

The edge it tips over acts as a pivot. This is the lever rule again, with the object's whole weight acting at the center of mass.

Two things make an object steadier, because both make the line harder to push past the edge:

- a **wider base**
- a **lower center of mass**

For a box-shaped object on a slope, the line reaches the edge when

$$\tan(\text{tilt}) = \frac{\text{half the base width}}{\text{height of the center of mass}}$$

Here is where that comes from. In a right triangle, the **tangent** of an angle is the side across from the angle divided by the side next to it. Now draw a triangle inside the box. Start at the tipping edge, go along the base to the middle, then straight up to the center of mass. The first side is half the base. The second is the height.

Look at the angle at the center of mass, between the line going down to the base and the line going to the edge. That is how far you can tilt the box. Tilt it by exactly that much and the line to the edge points straight down, toward Earth's center, so the center of mass stands right above the edge. The side across from that angle is half the base, and the side next to it is the height. A calculator's **tan⁻¹** key turns the tangent back into the angle.

You don't need a calculator to use the idea: draw the object to scale, tilt the paper, and see where a line straight down lands.

At the wall, your hips can't move back, so when you bend, your center of mass moves forward past your toes.

## Play with it

[![Balance point simulation](../../../sims/balance-point/preview.png)](../../../sims/balance-point/index.html?mode=tip)

Open the sim: [Will it tip?](../../../sims/balance-point/index.html?mode=tip)

Try this:
1. The cabinet has a mass of 20 kg and is 160 cm tall, with a 20 kg load on a shelf 40 cm up. Raise **Tilt of the board** one degree at a time. At what tilt does it tip? Compare with the readout "Tips when the tilt passes".
2. Set the tilt to 18°. It stands, and the line lands about 10 cm inside the base. Now move **Load sits at height** up to 140 cm. What happens, and what did the dot do?
3. Set the tilt back to 0°. Set **Load mass** to 0. Is the empty cabinet steadier or less steady than with the load at 40 cm? Than with the load at 140 cm?
4. Put the 20 kg load back at 40 cm and set **Base width** to 100 cm. How far can the board tilt now?
5. Build the least steady cabinet you can: narrowest base, heaviest load, highest shelf. At what tilt does it go?

At home, stand a full cereal box on a tray and tilt the tray slowly until the box tips. Keep something against the box's lower edge so it can't slide. Then lay a heavy book flat inside at the bottom and try again, and then tape the book inside at the top. Guess the order of the three tilts before you start.

## Worked example

A 160 cm tall cabinet has a base 60 cm wide. Empty, its center of mass is halfway up, at 80 cm. At what tilt does it tip?

1. Half the base width is 30 cm.
2. $\tan(\text{tilt}) = 30 / 80 = 0.375$.
3. The tilt whose tangent is 0.375 is about 20.6°. A calculator's $\tan^{-1}$ key gives it.

Now put 20 kg on a shelf 40 cm up. The cabinet is 20 kg at 80 cm.

4. Center of mass: $(20 \times 80 + 20 \times 40) / 40 = 2400 / 40 = 60$ cm.
5. $\tan(\text{tilt}) = 30 / 60 = 0.5$, so it tips at about 26.6°. The low load bought six more degrees.

## Your turn (faded example)

The same cabinet has its 20 kg load on a shelf 140 cm up.

1. Center of mass: $(20 \times 80 + 20 \times 140) / 40 = \square$ cm
2. $\tan(\text{tilt}) = 30 / \square = \square$
3. Is that tilt more or less than the empty cabinet's 20.6°?

<details><summary>Answer</summary>

$4400 / 40 = 110$ cm, and $30 / 110 \approx 0.27$, which is a tilt of about 15.3°. It tips sooner than the empty cabinet.

</details>

## Say why

Why does a thing tip once its center of mass is past the edge of its base? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Its weight acts straight down from the center of mass.
- Past the edge, that pull turns it about the edge and over instead of back.

</details>

## Practice

1. Why do racing cars sit so close to the road, with their wheels far apart?

<details><summary>Answer</summary>

A low center of mass and a wide base. In a fast turn the car leans as if on a slope, and the line from its center of mass stays inside the wheels.

</details>

2. A bus is loaded with heavy luggage. Should it go in the hold under the floor or on a roof rack? Why?

<details><summary>Answer</summary>

Under the floor. That lowers the center of mass, so the bus can lean farther before the line passes its wheels.

</details>

3. You carry a heavy bucket in your right hand. Which way do you lean, and why?

<details><summary>Answer</summary>

To the left. The bucket moves the center of mass of you and the bucket together to the right. Leaning left brings it back over your feet.

</details>

4. A box is 40 cm wide. Its center of mass is 50 cm above its base, in the middle. On a slope, does it tip at a tilt whose tangent is 0.3?

<details><summary>Answer</summary>

No. It tips when the tangent passes $20 / 50 = 0.4$, and 0.3 is less than that. The line still lands inside the base.

</details>

5. Why is a chest of drawers more likely to fall forward when its top drawers are pulled open and full?

<details><summary>Answer</summary>

Open drawers move weight forward, and full top drawers put it high. Both carry the center of mass toward and past the front edge of the base. This is why tall furniture is fixed to the wall where small children live.

</details>

## Check yourself

1. What is the base of a standing object?
2. When does an object tip?
3. Name two changes that make something harder to tip.

<details><summary>Answer</summary>

1. The patch of ground between the outermost points it stands on.
2. When the line straight down from its center of mass lands outside its base.
3. A wider base, and a lower center of mass.

</details>

## Try it outside the lesson

**One thing to do today:** on a table, stand a paperback on its narrow end and then on a wider side, nudge it gently each time, and see which position tips sooner.

**Worth keeping:** a thing tips when its center of mass passes outside its base.

## Where this goes next

- [Efficiency: where the wasted energy goes](./07-efficiency.md)
- [Waves and sound](../04-waves-and-sound/index.md), where energy travels

## Sources and credits

The cabinet, the numbers and the problems are original. The cabinet in the simulation never slides, and a real one on a steep board may slide before it tips. See [Credits](../../../credits.md).
