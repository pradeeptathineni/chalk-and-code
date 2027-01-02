---
id: physics.two-directions.splitting-an-arrow
title: "Splitting an arrow: across and up"
summary: "Break any arrow into an across part and an up part with cosine and sine, build it back with Pythagoras, and add arrows part by part."
level: 2
tags: [physics, vectors, components, sine, cosine, trigonometry]
track: physics
unit: two-directions
prerequisites: [physics.pushes-and-pulls.forces-and-balance, physics.motion.how-fast, math.geometry.pythagorean-theorem]
sims: [arrow-parts]
sources: []
audience: ["grades 7–8 and up"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - split an arrow into its across part and its up part
> - say what sine and cosine are, and find them for any angle
> - build an arrow back from its parts, and add two arrows

## From earlier lessons

- From [Pushes, pulls and balance](../02-pushes-and-pulls/01-forces-and-balance.md), unit 3: a force can be drawn as an arrow that shows how hard and which way.
- From [How fast? Speed, velocity and the slope of a position graph](../01-motion/02-how-fast.md), unit 2: velocity says how fast and which way.
- From [The Pythagorean theorem](../../math/07-geometry/04-pythagorean-theorem.md), unit 9 of Math: in a right triangle, the squares on the two short sides add up to the square on the long side.

The two short sides of a right triangle are 3 and 4. How long is the long side?

<details><summary>Answer</summary>

5.

</details>

## Start here

First, one from daily life. You walk 3 steps east and then 4 steps north. Are you now east of where you began, north of it, or both?

<details><summary>Answer</summary>

Both. You already know this one.

</details>

Velocities and forces are arrows: each has a size and a direction. Up to now every arrow in this course pointed along one line, left or right, up or down. Real ones point anywhere.

You walk 5 m across a field in a direction halfway between east and north, at 45° to each.

How far east have you gone? Write down a number before reading on.

## The common wrong idea

"Halfway between east and north, so half of it is east: 2.5 m east and 2.5 m north."

The two parts ought to add up to the whole. That is how sharing usually works.

Pace it out and you are about 3.5 m east and 3.5 m north. The parts of an arrow are not shares of its length. They are the two shorter sides of a right triangle, with the arrow as the long side, and the sides of a triangle always add to more than the long side. What does add up is their squares: $3.54^2 + 3.54^2 \approx 25 = 5^2$.

## The idea

**Any arrow is the same as an across arrow followed by an up arrow.** Walk the across part, then the up part, and you end where the slanted arrow ends. These are the arrow's **parts**. Books also call them components.

How big are the parts? Start with an arrow of length 1 and tilt it up by some angle.

- Its across part is called the **cosine** of the angle, written $\cos$.
- Its up part is called the **sine** of the angle, written $\sin$.

That is all sine and cosine are: the two parts of an arrow of length 1. They depend only on the angle. A calculator has a key for each. Make sure it is set to degrees.

| Angle | 0° | 30° | 45° | 60° | 90° |
|---|---|---|---|---|---|
| cosine (across) | 1 | 0.866 | 0.707 | 0.5 | 0 |
| sine (up) | 0 | 0.5 | 0.707 | 0.866 | 1 |

Read along the table. As the arrow tilts up, the across part shrinks and the up part grows. At 45° they are equal.

An arrow twice as long has parts twice as big. So for an arrow of any length:

$$\text{across} = \text{length} \times \cos(\text{angle}) \qquad \text{up} = \text{length} \times \sin(\text{angle})$$

**Past 90°** the arrow leans backward, and its across part is negative: it points left. Below the across line, the up part is negative: it points down. The signs carry the direction.

**Building it back.** If you know the parts, the arrow's length comes from Pythagoras, because the parts and the arrow make a right triangle:

$$\text{length} = \sqrt{\text{across}^2 + \text{up}^2}$$

**Adding arrows.** Two pulls on one thing, or a boat's own velocity plus the river's: add the across parts, add the up parts, and build the arrow those two sums make. That one move is why splitting is worth learning. The next lessons use it on a thrown ball and on a boat in a current.

## Play with it

[![Arrow parts simulation](../../../sims/arrow-parts/preview.png)](../../../sims/arrow-parts/index.html)

Open the sim: [Arrow parts](../../../sims/arrow-parts/index.html)

1. The arrow opens with **Length** 5 and **Angle** 30°. Read its across part and its up part. Add them. Do they make 5? Now square each, add the squares, and compare with $5^2$.
2. Slide **Angle** slowly from 0° to 90°. Watch the two dashed parts. At what angle are they equal, and how big is each?
3. Set **Length** to 1. Now the parts are the cosine and the sine themselves. Step the angle through 0°, 30°, 45°, 60°, and 90° and check the table above.
4. Set **Length** to 4 and **Angle** to 60°. Note the parts. Predict them for a length of 8, then check.
5. Take the angle past 90°, then past 180°, then past 270°. In each quarter, which parts are negative?
6. Set the first arrow back to 5 at 30°. Tick **Add a second arrow** and leave it at 4 and 120°. Add the across parts by hand, add the up parts by hand, and compare with the reading for both arrows together.
7. Find a second arrow that cancels the first, so both together come to nothing. What are its length and angle?

## Worked example

A plane flies at 200 km/h in a direction 40° north of east. How fast is it going east, and how fast north?

1. East is the across direction and north is the up direction.
2. East part: $200 \times \cos 40° = 200 \times 0.766 \approx 153$ km/h.
3. North part: $200 \times \sin 40° = 200 \times 0.643 \approx 129$ km/h.
4. Check with Pythagoras: $153^2 + 129^2 = 23{,}409 + 16{,}641 = 40{,}050$, and $\sqrt{40{,}050} \approx 200$.

Now the other way. A drone moves 6 m/s east and 2.5 m/s upward at once. How fast is it really moving?

1. $6^2 + 2.5^2 = 36 + 6.25 = 42.25$
2. $\sqrt{42.25} = 6.5$ m/s

## Your turn (faded example)

You pull a sled with a rope that slants 20° above the ground. Your pull is 50 N. Use $\cos 20° = 0.940$ and $\sin 20° = 0.342$.

1. Part along the ground: $50 \times \square = \square$ N
2. Part lifting upward: $50 \times \square = \square$ N
3. Which part drags the sled forward?

<details><summary>Answer</summary>

Along the ground: $50 \times 0.940 = 47$ N. Upward: $50 \times 0.342 = 17.1$ N. Only the 47 N drags the sled forward. The rest lifts it a little.

</details>

## Say why

Why don't an arrow's across part and up part add up to its length? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The two parts meet at a right angle, and the arrow is the long side.
- So their squares add up to the arrow's square.

</details>

## Practice

1. A ball leaves a foot at 10 m/s, 60° above the ground. Find the across part and the up part of its velocity.

<details><summary>Answer</summary>

Across: $10 \times 0.5 = 5$ m/s. Up: $10 \times 0.866 = 8.66$ m/s.

</details>

2. A kicked ball moves 12 m/s across and 9 m/s up. What is its speed?

<details><summary>Answer</summary>

$\sqrt{12^2 + 9^2} = \sqrt{144 + 81} = \sqrt{225} = 15$ m/s.

</details>

3. An arrow points 70° above the across line. Which of its parts is bigger?

<details><summary>Answer</summary>

The up part. Past 45° the arrow is more up than across: $\sin 70° = 0.94$ and $\cos 70° = 0.34$.

</details>

4. Two tugboats pull a barge with 300 N each, one due east and one due north. What single pull is that the same as?

<details><summary>Answer</summary>

Across 300, up 300. Length: $\sqrt{300^2 + 300^2} \approx 424$ N, pointing northeast, at 45°. Two pulls of 300 N make 424 N here, not 600 N.

</details>

5. An arrow is 8 long at 150°. Use $\cos 150° = -0.866$ and $\sin 150° = 0.5$ to find its parts, and say which way each points.

<details><summary>Answer</summary>

Across: $8 \times (-0.866) \approx -6.93$, which is 6.93 to the left. Up: $8 \times 0.5 = 4$, upward.

</details>

6. A wind blows a kite with 6 N across, and the string pulls it with 6 N straight back the other way and 2 N down. What do the two forces come to together?

<details><summary>Answer</summary>

Across: $6 + (-6) = 0$. Up: $0 + (-2) = -2$. Together they are 2 N downward.

</details>

## Check yourself

1. What are the sine and cosine of an angle, in terms of an arrow?
2. Do an arrow's two parts add up to its length?
3. How do you add two arrows that point in different directions?

<details><summary>Answer</summary>

1. The up part and the across part of an arrow of length 1 tilted at that angle.
2. No. Their squares add up to the square of its length.
3. Add their across parts, add their up parts, and build the arrow with those two sums as its parts.

</details>

## Try it outside the lesson

**One thing to do today:** cross a clear room on a slant, counting your steps, then go between the same two corners along the walls and compare the counts.

**Worth keeping:** an arrow's two parts add up through their squares, not as plain lengths.

## Where this goes next

- [Projectile motion: two motions at once](../01-motion/04-projectile-motion.md), where the across part and the up part of a throw are solved one at a time
- [Relative velocity: crossing a river](../01-motion/05-relative-velocity.md), which adds a boat's arrow to a river's

## Sources and credits

The activities, problems, and worked numbers are original to this lesson. See [Credits](../../../credits.md) for licenses.
