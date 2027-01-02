---
title: "Physics"
summary: "How things move and why, shown with p5.js simulations you can change and watch."
tags: [physics]
---

I teach physics to grade school and middle school students with p5.js: we write a small program together, change one number, and **watch** what happens. That is usually the moment an idea makes sense. An equation tells you what happens; a simulation shows you.

Electricity, magnetism, light and radio have their own tracks: [The invisible world](../invisible-world/index.md) and [Electricity and electronics](../electricity/index.md).

## Units

| # | Unit | Lessons | Sims | Grades | Status |
|---|---|---|---|---|---|
| 1 | [Measuring](./06-measuring/index.md) | ruler and vernier caliper, timing, spread and doubt | ruler and vernier, pendulum, spreadsheet | 5–8 | Ready |
| 2 | [Motion](./01-motion/index.md) | position, velocity, acceleration, measuring motion from a picture | motion graphs, frame by frame | 6–8 and up | Ready |
| 3 | [Pushes and pulls](./02-pushes-and-pulls/index.md) | forces, balance, friction, Newton's laws, why things fall, springs | free-body builder, ramp, drop two things, spring scale, two pulls | 4–8 | Ready |
| 4 | [Two directions at once](./07-two-directions/index.md) | splitting an arrow, projectiles, relative velocity, circles | arrow parts, projectile motion, river crossing, whirl | 7–8 and up | Ready |
| 5 | [Momentum](./08-momentum/index.md) | momentum, collisions, what is kept | collision track | 6–8 and up | Ready |
| 6 | [Energy](./03-energy/index.md) | kinds of energy, work and power, roller coasters, simple machines, balance and tipping, efficiency, energy sources | energy chain, work meter, roller coaster energy bars, levers, balance point | 4–8 | Ready |
| 7 | [Waves and sound](./04-waves-and-sound/index.md) | vibrations, springs and pendulums, pitch and loudness, echoes, standing waves, resonance, the Doppler effect | pendulum, spring swing, string lab, doppler | 4–8 | Ready |
| 8 | [Space and gravity](./05-space-and-gravity/index.md) | gravity with numbers, orbits, the Moon and seasons | two pulls, orbit sandbox | 3–8 | Ready |
| 9 | [Land it](./09-land-it/index.md) | the final project: measure a launch, predict a landing, test it | table launch | 6–8 and up | Ready |

The course runs in this order. It starts with measuring, because every later unit asks you to measure something, and it ends with a prediction you stake on your own measurements.

## How the sims are built

Every simulation is a short p5.js sketch in [sims](../../sims/index.md). The physics is written out by hand in the sketch, with comments, so a curious student can read exactly what the computer is doing. That is the point: the code is part of the lesson.
