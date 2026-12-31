---
title: "Robots"
summary: "Python that moves something real: drive a robot, make it beep and sing, read its sensors and camera."
tags: [robots, coding, python]
---

For middle schoolers, nothing beats code that makes something roll across the floor. I taught this in person with a small Scribbler robot from Georgia Tech's robotics education program, programmed in Python. The robot has wheels, a speaker, light sensors, infrared obstacle sensors and a camera, which turns out to be just enough to teach most of programming *and* a surprising amount of physics.

| # | Unit | What it covers | Grades | Status |
|---|---|---|---|---|
| 1 | [Hello, robot](./01-hello-robot/index.md) | connecting, `beep`, `speak`, making it say your name | 5–8 | Ready |
| 2 | [Driving](./02-driving/index.md) | `forward`, `turn`, timing, drawing a square; why it never comes out quite square | 5–8 | Ready |
| 3 | [Loops that dance](./03-loops-that-dance/index.md) | repeat, sequences of moves, a robot dance set to beeps | 5–8 | Ready |
| 4 | [Sensing the world](./04-sensing-the-world/index.md) | light sensors and infrared obstacle sensors; follow a light, stop before a wall | 6–8 | Ready |
| 5 | [The robot's eye](./05-the-robots-eye/index.md) | taking pictures, pixels as numbers, finding a color | 6–8 | Ready |
| 6 | [Robots that decide](./06-robots-that-decide/index.md) | if / else with sensors, a simple tic-tac-toe player, a maze runner, the shortest way across a map | 6–8 | Ready |
| 7 | [Measure before you trust](./07-measure/index.md) | sensor noise, the mean and the middle value, a data log, calibration, dead reckoning and drift | 6–8 | Ready |
| 8 | [Motors and power](./08-motors-and-power/index.md) | gear ratios, speed against push, stall, a battery under load, finding a broken wire with a meter | 6–8 | Ready |
| 9 | [Smooth control](./09-smooth-control/index.md) | error and gain, stopping a heavy robot on the mark, following a wall and a line, the three terms P, I and D | 6–8 | Ready |
| 10 | [Behaviors](./10-behaviors/index.md) | states, behaviors in order of importance, stops that work when a part fails | 6–8 | Ready |
| 11 | [The rescue run](./11-the-rescue-run/index.md) | the final project: requirements, a design with a cost, a staged build, ten-run tests | 6–8 | Ready |

**No robot? No problem.** Every unit uses the [Robot yard](../../sims/robot-yard/index.html), an on-screen robot that runs the lessons' programs, so the ideas work at home too. It understands a small part of Python and uses round numbers, so a real robot will differ.

**With a real robot:** the commands come from the Myro library and its textbook, *Learning Computing with Robots*. Versions of Myro differ, and some newer ports rename commands, so check yours. Drive on the floor, away from stairs, and have an adult handle the batteries.

The sensors connect straight to [The invisible world](../invisible-world/index.md): the obstacle sensor works by shining infrared light you can't see and checking whether it bounces back.
