---
id: physics.two-directions.going-in-circles
title: "Going in circles"
summary: "Cut the string on a whirling ball, see where it goes, and work out the inward pull that any circle needs."
level: 3
tags: [physics, circular motion, centripetal force, velocity, orbits]
track: physics
unit: two-directions
prerequisites: [physics.pushes-and-pulls.forces-and-balance, physics.motion.speeding-up, physics.pushes-and-pulls.force-mass-acceleration, physics.two-directions.splitting-an-arrow]
sims: [whirl]
sources:
  - { title: "OpenStax College Physics 2e, 6.2 Centripetal Acceleration", url: "https://openstax.org/books/college-physics-2e/pages/6-2-centripetal-acceleration", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grades 7–8 and up"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - say which way a thing goes when whatever held it on a circle lets go
> - explain why turning at a steady speed is an acceleration, and why it points to the center
> - work out the inward force from mass, speed, and radius, using F = m × a

## From earlier lessons

- From [Pushes, pulls and balance](../02-pushes-and-pulls/01-forces-and-balance.md), unit 3: when the net force is zero, a moving thing keeps the same speed in the same direction. That is the first law.
- From [Speeding up: acceleration and the constant-acceleration equations](../01-motion/03-speeding-up.md), unit 2: acceleration is how much the velocity changes each second, in m/s².
- From [Force, mass and acceleration](../02-pushes-and-pulls/03-force-mass-acceleration.md), unit 3: net force = mass × acceleration, and the two point the same way.
- From [Splitting an arrow: across and up](./01-splitting-an-arrow.md), unit 4: an arrow can be split into an across part and an up part.

Before you go on: a car keeps the same speed but turns a corner. Did its velocity change?

<details><summary>Answer</summary>

Yes. Velocity is speed and direction together, and the direction changed. If that was new, open [How fast?](../01-motion/02-how-fast.md), then come back.

</details>

## Start here

First, one from daily life. A horse on a carousel goes around. Does it face the same direction the whole time, or does its direction keep changing?

<details><summary>Answer</summary>

It keeps changing. You already know this one.

</details>

A ball on a string slides round and round on a smooth, level table. You look down on it from above. Now the string breaks.

Which way does the ball go?

1. Straight out, directly away from your hand.
2. Straight on, the way it was moving at that instant.
3. On around in a curve for a while.

Choose one. You will test it in a moment.

## The common wrong idea

"Something flings it outward. That is why the string is tight."

Your hand does feel an outward tug, and in a turning car you feel pressed toward the outside door.

But look at who is pulling on whom. Your hand feels the string pull outward on **it**. The string pulls on the **ball** the other way: inward, toward your hand. Nothing pushes the ball outward.

In the car, your body is trying to go straight on, with respect to the road. The car turns across your path until the door meets you and pushes you inward. Measured from the turning car, it looks as if you were flung at the door. Measured from the road, you were going straight and the door came to you.

## The idea

**Something must pull the ball off its straight path.** Left alone, it would go straight: that is the first law. A circle is never straight, so at every moment there must be a net force on the ball.

**Turning is acceleration.** At a steady speed the velocity arrow keeps its length, but its direction keeps changing. A changing velocity is an acceleration, even while the speedometer holds still.

**Which way does the acceleration point?** Look at two moments. The ball goes round counterclockwise at 3 m/s.

| Where the ball is | Its velocity |
|---|---|
| top of the circle | 3 m/s to the left |
| a quarter turn later, at the left side | 3 m/s down |

What change turns the first arrow into the second? Take it part by part. The leftward 3 had to become 0, which is a change of 3 to the right. The downward part had to go from 0 to 3, which is a change of 3 down. So the change points right and down. Halfway between those two moments the ball was at the upper left, and from there, right and down is toward the **center**. The circle looks the same from every side, so the same holds wherever you start: the velocity changes toward the center.

An acceleration toward the center is called **centripetal**, which means center-seeking.

**How big is it?** Two things decide how much the arrow changes each second.

- How **long** the arrow is. That is the speed, $v$. Swinging a long arrow round changes it more than swinging a short one by the same angle.
- How **quickly** the arrow turns. The arrow makes one full turn on every lap. Go faster and laps come quicker. Make the circle bigger and they come slower. So the arrow turns in step with $v \div r$, where $r$ is the radius, the distance to the center.

An arrow twice as long changes twice as much, and an arrow turning three times as quickly changes three times as much. So the two multiply, and the speed comes in twice:

$$a = v \times \frac{v}{r} = \frac{v^2}{r}$$

<details><summary>Work it out: why it is exactly v² ÷ r</summary>

Call the time for one lap $T$.

1. On one lap the ball travels once round a circle of radius $r$. The distance round a circle is $2\pi$ times its radius, with $\pi \approx 3.14$. So $v = 2\pi r \div T$.
2. Now draw every velocity arrow from one single point. On one lap the arrow's tip also goes once round a circle, and the radius of that circle is the arrow's length, $v$. How fast the tip moves is how fast the velocity changes, which is the acceleration. So $a = 2\pi v \div T$.
3. Divide both sides of step 1 by $r$: $2\pi \div T = v \div r$. Put that into step 2: $a = v \times v \div r = v^2 \div r$.

</details>

**Now use F = m × a.** You have the acceleration, $v^2 \div r$. The net force that causes it is the mass times that:

$$F = ma = \frac{m v^2}{r}$$

Here $m$ is in kilograms, $v$ in m/s, $r$ in meters, and $F$ comes out in newtons, pointing toward the center.

Change one thing at a time:

- Twice the speed needs **four** times the force: an arrow twice as long, turning twice as quickly.
- Half the radius needs twice the force. The circle is half as long, so at the same speed the arrow turns twice as quickly.
- Twice the mass needs twice the force, as always.

**Who supplies it?** "Centripetal" is a job. It isn't a new kind of force. Something already there does it:

| Going round | The inward force is |
|---|---|
| a ball on a string | the pull of the string |
| a car on a bend | friction between tires and road |
| clothes in a spinning washer | the drum wall pushing in |
| the Moon around Earth | gravity |

A path that gravity bends round a world is called an **orbit**. You will work one out in [Orbits](../05-space-and-gravity/02-orbits.md).

**When the force stops**, so does the turning. Seen from above, nothing pulls the ball sideways any more, so it keeps the velocity it had at that instant and goes straight, along the line that just touches the circle there. That line is called the **tangent**.

## Play with it

[![Whirl simulation](../../../sims/whirl/preview.png)](../../../sims/whirl/index.html)

Open the sim: [Whirl](../../../sims/whirl/index.html) and press **Everything**.

1. Beside **I predict it goes**, press your choice from Start here. Then press **Cut the string**. Were you right? After the cut, what is the net force on the ball along the table?
2. Tie it again. Watch the two arrows as the ball goes round: the green one is velocity, the pink one is the pull. What angle is always between them? A pull forward would speed the ball up and a pull backward would slow it. This pull does neither, so it only turns it.
3. Read **Pull in the string** at 2 m/s. Use $mv^2 \div r$ to predict it at 4 m/s, then set **Speed** to 4 and check.
4. Keep 4 m/s. Predict the pull when **String length** goes from 0.5 m to 1 m, then check.
5. Double **Mass of the ball** from 0.2 kg to 0.4 kg. Which changes, the pull or the acceleration? Say why before you look.
6. This string breaks at 30 N. Use the 0.5 kg ball on a 0.2 m string. Work out the pull at 3 m/s and at 4 m/s. Between which two speeds should it snap? Raise the speed step by step and see.

## Worked example

A 1000 kg car takes a level bend of radius 50 m at a steady 15 m/s. How much friction do the tires have to supply? What if it takes the same bend at 30 m/s?

1. Find the acceleration first, from the turning: $a = v^2 \div r = 15^2 \div 50 = 225 \div 50 = 4.5$ m/s², toward the center of the bend.
2. Then the net force that causes it: $F = ma = 1000 \times 4.5 = 4500$ N, toward the center. The only sideways force on the car is friction, so friction has to be 4500 N.
3. At 30 m/s: $a = 30^2 \div 50 = 900 \div 50 = 18$ m/s², so $F = 1000 \times 18 = 18{,}000$ N.

Twice the speed, four times the grip needed. On a level, dry road, ordinary tires can grip with a force about as big as the car's weight at most, here about 9800 N. So at 30 m/s the car can't hold the bend. It leaves the curve and slides wide.

## Your turn (faded example)

A 0.5 kg ball goes round at 3 m/s on a string 0.75 m long.

1. $v^2 = \square$
2. Acceleration: $a = \square \div 0.75 = \square$ m/s²
3. Net force: $F = 0.5 \times \square = \square$ N, pointing $\square$

<details><summary>Answer</summary>

$v^2 = 9$, so $a = 9 \div 0.75 = 12$ m/s², and $F = 0.5 \times 12 = 6$ N. Both point toward the center.

</details>

## Say why

A car goes round a bend with its speedometer steady at 50 km/h. A passenger says, "We aren't speeding up, so there is no force on us." Explain why there is one, which way it points, and what supplies it. Then compare.

<details><summary>Compare with a model answer</summary>

- The speed is steady but the direction is changing, so the velocity is changing. That is an acceleration.
- It points toward the center of the bend, and by F = m × a there must be a net force that way too.
- Friction from the road supplies it for the car. The seat and the door supply it for the passenger.

</details>

Now a new case. A cyclist rides one bend, then a second bend with **twice** the radius at **twice** the speed. How does the inward force on the second bend compare with the first?

<details><summary>Answer</summary>

It is twice as big. Twice the speed makes $v^2$ four times as big. Twice the radius divides that by two. So $mv^2 \div r$ doubles. A wider bend helps, but it doesn't make up for the extra speed.

</details>

## Practice

1. A 60 kg skater glides at 5 m/s around a circle of radius 4 m. What inward force does the ice give?

<details><summary>Answer</summary>

$60 \times 25 \div 4 = 375$ N.

</details>

2. A ball on a string goes three times as fast as before, on the same string. How many times bigger is the pull?

<details><summary>Answer</summary>

Nine times: the pull goes as the speed squared, and $3^2 = 9$.

</details>

3. A hammer thrower spins and lets go when the hammer is at the far left of the circle, moving away from the crowd. Which way does the hammer go?

<details><summary>Answer</summary>

Straight on, away from the crowd, along the tangent. It does not fly out to the left, away from the thrower.

</details>

4. A toy train runs at 4 m/s on a circular track of radius 2 m. How long does one lap take?

<details><summary>Answer</summary>

Distance round: $2 \times \pi \times 2 \approx 12.6$ m. Time: $12.6 \div 4 \approx 3.1$ s.

</details>

5. On a wet road the tires of a 1200 kg car can give at most 3000 N sideways. What is the fastest it can take a bend of radius 40 m?

<details><summary>Answer</summary>

$3000 = 1200 \times v^2 \div 40$, so $v^2 = 3000 \times 40 \div 1200 = 100$ and $v = 10$ m/s.

</details>

6. The Moon moves at about 1020 m/s on a circle of radius 384 000 000 m. What is its acceleration toward Earth?

<details><summary>Answer</summary>

$1020^2 \div 384{,}000{,}000 \approx 0.0027$ m/s per second. Tiny beside the 9.8 at Earth's surface, and that difference is a clue you will follow in [Gravity with numbers](../05-space-and-gravity/05-gravity-with-numbers.md).

</details>

7. In a spinning washer, water leaves the clothes through the holes in the drum. Does the water get flung out, or do the clothes get pulled in?

<details><summary>Answer</summary>

The drum wall pushes the clothes inward and keeps them on the circle. At a hole there is no wall to push the water, so it goes straight on, through the hole.

</details>

## Check yourself

1. A thing moves in a circle at steady speed. Is it accelerating?
2. Which way does the force on it point?
3. The force is taken away. What does the thing do?
4. Why does doubling the speed need four times the force?

<details><summary>Answer</summary>

1. Yes. Its velocity keeps changing direction.
2. Toward the center of the circle.
3. It goes straight on along the tangent, at the speed it had.
4. The velocity arrow is twice as long and it turns twice as quickly, so it changes four times as much each second. By F = m × a, that takes four times the force.

</details>

## Try it outside the lesson

**One thing to do today:** roll a small ball around the inside of a large bowl and point to which way the wall is pushing it.

**Worth keeping:** turning is acceleration toward the center, v² ÷ r, so something has to pull or push that way.

## Where this goes next

- [Momentum: hard to stop](../08-momentum/01-momentum.md)
- [Orbits: falling and missing](../05-space-and-gravity/02-orbits.md), where gravity is the string

## Sources and credits

The activities, problems, and worked numbers are original to this lesson. The listed source is a good place to read more. See [Credits](../../../credits.md) for licenses.
