---
id: physics.space-and-gravity.orbits
title: "Orbits: falling and missing"
summary: "Use force, mass, and acceleration to explain why an orbiting thing falls and never lands, and work out the speed it needs."
level: 3
tags: [physics, gravity, orbits, forces, reference frames]
track: physics
unit: space-and-gravity
prerequisites: [physics.two-directions.going-in-circles, physics.space-and-gravity.gravity-with-numbers, physics.pushes-and-pulls.force-mass-acceleration]
sims: [orbit-sandbox]
sources:
  - { title: "OpenStax College Physics 2e, 6.6 Satellites and Kepler's Laws: An Argument for Simplicity", url: "https://openstax.org/books/college-physics-2e/pages/6-6-satellites-and-keplers-laws-an-argument-for-simplicity", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "OpenStax College Physics 2e, 6.5 Newton's Universal Law of Gravitation", url: "https://openstax.org/books/college-physics-2e/pages/6-5-newtons-universal-law-of-gravitation", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grades 6–8 and up"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - explain an orbit with force, mass, acceleration, and velocity
> - work out the speed a circular orbit needs
> - say why a heavy thing and a light thing share one orbit
> - say what "up" and "down" are measured from

## Start here

First, one from daily life. You throw a ball level. What does it do?

<details><summary>Answer</summary>

It moves forward and falls at the same time, and it lands. You already know this one. This lesson is about a ball that does both and never lands.

</details>

An **orbit** is the path of one thing around another, held there by gravity. The Moon orbits Earth, and Earth orbits the Sun.

This lesson stands on four earlier ones. Each line says what you need from it, and its link teaches it from the start:

- **Velocity** is speed and direction together. ([How fast?](../01-motion/02-how-fast.md))
- **Force, mass, and acceleration** go together: $F = m \times a$. Acceleration is how much the velocity changes each second. ([Force, mass and acceleration](../02-pushes-and-pulls/03-force-mass-acceleration.md))
- **Staying on a circle** takes an acceleration toward its center, $a = v^2 \div r$, where $v$ is the speed and $r$ is the distance to the center. A faster ball has a longer velocity arrow, and has to turn it more quickly, which is why $v$ counts twice. ([Going in circles](../07-two-directions/02-going-in-circles.md))
- **Gravity** pulls toward Earth's center, and it is weaker farther out. ([Gravity with numbers](./05-gravity-with-numbers.md))

Now a question to hold on to. A satellite has no engine running, and Earth pulls it down all the time. Why doesn't it come down?

## The common wrong idea

"There's no gravity in space. That's why satellites stay up and astronauts float."

It feels right, because astronauts look weightless in every video.

Test it with Newton's first law: when no force acts, or the forces balance, a moving thing keeps going straight at the same speed. A satellite doesn't go straight. It goes around. So a force must be acting on it, and the only thing there to pull is Earth. At the space station's height, 400 km, gravity is still nearly nine tenths as strong as on the ground.

Astronauts float because they and the station fall with the same acceleration. The floor never presses on them.

## The idea

**Gravity's force turns the velocity.** In a circular orbit the ball moves level, and gravity's force points straight down, across its path. A force across the path changes the direction of the velocity and not the speed. So the ball keeps its speed and keeps turning.

**It is falling the whole time.** Near the ground, a ball falls about 5 m in its first second. Earth is round, so over 8 km the ground curves down about 5 m too. (You can check that: $8 \times 8 \div (2 \times 6{,}371)$ is 0.005 km.) A ball moving level at about 8 km each second falls 5 m, and the ground has dropped 5 m beneath it. It is no closer than before. It keeps falling, and it keeps missing.

**The right speed comes from two things you know.** Gravity gives an acceleration, $a$. A circle needs $v^2 \div r$. In a circular orbit they are equal:

$$\frac{v^2}{r} = a \qquad \text{so} \qquad v^2 = a \times r$$

Here $v$ is the speed, $r$ is the distance from Earth's **center**, and $a$ is gravity's acceleration at that distance.

- Slower than that, and gravity gives more than the circle needs. The ball falls closer, and may land.
- A little faster, and the ball climbs away and comes back. Its orbit is a stretched circle, called an **ellipse**.
- Much faster, and it leaves for good. It **escapes**.

**The ball's own mass cancels.** A ball 10 times heavier is pulled with 10 times the force. It is also 10 times harder to accelerate. So $a = F \div m$ comes out the same, and one speed fits a marble, an astronaut, and a space station.

Force and acceleration point the same way, and it's easy to mix them up. They are not the same: the heavy ball feels much more force, and gets the same acceleration.

**Up and down are measured from something.** Up means away from Earth's center, for the person standing there. Someone on the other side of Earth has an up that points the opposite way from yours, and you are both right. What you measure from is called your **reference frame**. Out in space nothing is up until you say **relative to what**.

## Play with it

[![Orbit sandbox simulation](../../../sims/orbit-sandbox/preview.png)](../../../sims/orbit-sandbox/index.html)

Open the sim: [Orbit sandbox](../../../sims/orbit-sandbox/index.html)

This is a second, simpler sim, so its numbers differ from the globe's. Its tower is 1,000 km tall, and there is no air.

Try this:
1. Fire at 4, then 6, then 6.8 km/s. Where does each land?
2. Gravity's acceleration up there is 7.34 m/s², and $r$ is 7,371,000 m. Work out the speed for a circular orbit from $v^2 = a \times r$. Then fire at it.
3. Press **Set speed for a circular orbit** and compare it with your answer. Then try 8 km/s. Name the new shape.
4. Fire a circular orbit again. Partway round, untick **Gravity on**. Before you do, say which way the ball will go, and which law tells you.

No screen? Swing a soft ball of socks in a stocking in slow circles, in a clear space. The stocking's pull plays the part of gravity. Which way does the ball head if you let go?

## Worked example

The space station is 400 km above the ground. Gravity's acceleration there is 8.69 m/s². How fast must it go to stay in a circular orbit?

1. Measure $r$ from Earth's center, because that is where gravity pulls toward: $6{,}371 + 400 = 6{,}771$ km, or $6{,}771{,}000$ m.
2. The acceleration a circle needs must equal the one gravity gives: $v^2 \div r = a$, so $v^2 = a \times r$.
3. $v^2 = 8.69 \times 6{,}771{,}000 \approx 58{,}800{,}000$.
4. $v$ is the square root of that: about 7,670 m/s, or 7.67 km each second.

The station's mass never came into it. An astronaut outside needs the same 7.67 km/s, already has it, and stays beside the station.

## Your turn (faded example)

A GPS satellite is 26,560 km from Earth's center. Gravity's acceleration there is 0.565 m/s². How fast does it go?

1. In meters, $r = \square$ m
2. $v^2 = a \times r = 0.565 \times \square \approx \square$
3. $v = \sqrt{\square} \approx \square$ m/s
4. Compared with the space station, that is ___.

<details><summary>Answer</summary>

$r = 26{,}560{,}000$ m, so $v^2 \approx 15{,}000{,}000$ and $v \approx 3{,}870$ m/s, or 3.87 km/s. It is about half the station's speed: farther out, gravity's acceleration is smaller, so a slower speed is enough to keep missing.

</details>

## Practice

1. A satellite moves in a circle at a steady 7 km/s. Is it accelerating?

<details><summary>Answer</summary>

Yes. Its direction keeps changing, so its velocity is changing, and that is an acceleration. It points toward Earth's center.

</details>

2. Earth pulls a 500 kg satellite with 4,000 N. What is its acceleration, and which way does it point?

<details><summary>Answer</summary>

$a = F \div m = 4{,}000 \div 500 = 8$ m/s², toward Earth's center, the same way as the force.

</details>

3. A 5 kg camera comes loose from that satellite. Does it need a different speed to stay in the orbit?

<details><summary>Answer</summary>

No. It is pulled with 100 times less force, and has 100 times less mass, so its acceleration is also 8 m/s². The same speed fits.

</details>

4. Would an orbit just above the treetops work?

<details><summary>Answer</summary>

No. Air would push back on it and slow it within moments, so it would fall closer and land. Satellites orbit above almost all the air.

</details>

## Check yourself

1. What is an orbit?
2. In a circular orbit, which way does the force point, and what does it change?
3. Why does the mass of the satellite not matter for its speed?
4. Two people stand on opposite sides of Earth and both point up. Why do they point opposite ways?

<details><summary>Answer</summary>

1. The path of one thing around another, held there by gravity.
2. Toward Earth's center. It changes the direction of the velocity, and not the speed.
3. More mass means more force, and just as much more to accelerate. In $a = F \div m$ the two cancel.
4. Up is away from Earth's center, so it depends on where you stand.

</details>

## Try it outside the lesson

**One thing to do today:** look for the Moon, and tell someone what force acts on it, which way it points, and why the Moon doesn't land.

**Worth keeping:** in an orbit, gravity's force keeps turning the velocity, so the thing falls all the time and keeps missing.

## Where this goes next

- [The Moon's phases](./03-moon-phases.md)
- [GPS](../../invisible-world/05-signals-through-the-air/03-gps.md), which depends on satellites in orbit

## Sources and credits

The activities, problems, and worked numbers are original to this lesson. The listed sources are good places to read more. See [Credits](../../../credits.md) for licenses.
