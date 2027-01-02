---
id: robots.motors-and-power.the-meter-and-the-battery
title: "The meter and the battery"
summary: "Use a meter's three settings to read a battery under load, measure what a stalled motor draws, and find a broken wire in three readings."
level: 3
tags: [robots, engineering, electricity, measurement]
track: robots
unit: motors-and-power
prerequisites: [robots.motors-and-power.motors-and-gears, electricity.voltage-current-resistance.measuring-with-a-meter, electricity.parts-with-personality.inside-a-battery, invisible-world.magnets-and-electricity.motors-and-generators]
sims: [robot-bench]
sources: []
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 50
---

> **After this lesson you can:**
> - choose the right meter setting for a voltage, a current, or a broken path
> - tell a tired battery from a fresh one by reading it under load
> - find a broken wire by halving the stretch it could be in

## From earlier lessons

- From [Motors and gears](./01-motors-and-gears.md), unit 8: gears trade speed for push, and a motor held still is stalled.
- From [Measuring with a meter without fooling yourself](../../electricity/04-voltage-current-resistance/05-measuring-with-a-meter.md), unit 5 of Electromagnetism: volts across, amps in the loop, ohms with the power off.
- From [Inside a battery: why it pushes, runs flat and recharges](../../electricity/05-parts-with-personality/05-inside-a-battery.md), unit 8 of Electromagnetism: a battery doesn't hold the electrons, it holds the push.
- From [Motors, speakers and generators: magnets that move, and moves that make electricity](../../invisible-world/02-magnets-and-electricity/03-motors-and-generators.md), unit 7 of Electromagnetism: a coil turning near a magnet makes a voltage, and a spinning motor is a coil turning near a magnet.

Where do you put the meter to read a battery's volts?

<details><summary>Answer</summary>

Across its two ends.

</details>

## Start here

First, one from daily life. A flashlight has grown dim after many nights of use. What would you try first, new batteries or a new switch?

<details><summary>Answer</summary>

New batteries. You already know this one.

</details>

A robot worked this morning. Now it does nothing when you switch it on. The program has not changed. Before you take anything apart, what are the possible causes, and how could you tell them apart without guessing?

## The common wrong idea

"I checked the battery and it reads nearly full, so the battery is fine." It feels right because the number on the meter is close to the number printed on the battery. But a battery read with nothing connected is resting. A tired battery can look healthy at rest and sink the moment a motor asks it for current. The reading that counts is the one taken while the robot is working.

## The idea

### Three settings

A multimeter is three tools with one pair of probes, a red one and a black one. The dial chooses the tool.

| Setting | What it tells you | How to use it |
|---|---|---|
| Volts (V) | how hard electricity is being pushed from one point to another | power on, one probe on each point |
| Amps (A) | how much current is flowing | power on, with the meter made part of the loop |
| Continuity | whether two points are joined by an unbroken path | **power off**, one probe on each point |

Voltage is always between two points. The bench runs a small motor from a pack of six AA batteries, 9 V when fresh. It has nine named points: B+ and B− on the battery pack, M+ and M− on the motor, and 1 to 5 along the wires. With the switch on and the motor running free, the meter reads 8.91 V from M+ to M−. From point 2 to point 3 it reads 0 V. Those two points are joined by a good wire, and a good wire takes almost none of the push. All of it is used where the work is done, across the motor.

Swap the probes and the reading turns to −8.91 V. The minus sign only says the red probe is on the lower side.

### What a stalled motor draws

Set the dial to amps. With the motor running free the bench reads 0.15 A, a trickle. Now hold the shaft still:

| Hold on the shaft | Current | Battery at its terminals (fresh) |
|---|---|---|
| 0 %, running free | 0.15 A | 8.91 V |
| 50 % | 0.88 A | 8.47 V |
| 100 %, stalled | 1.61 A | 8.04 V |

A stalled motor draws more than ten times what a free one does. A spinning motor pushes back against the battery, and that holds its current down. A motor that is not turning does not push back at all. It is also doing no useful work, so everything it draws turns to heat in its coil. This is the reason behind [Safe stops](../10-behaviors/03-safe-stops.md): a robot pressed against a wall with its wheels still driven is drawing its most current and getting hot for nothing.

A motor is also stalled for an instant every time it starts from rest. So each start is a short, sharp pull on the battery.

### Rest is not the test

Look at the right-hand column above. The fresh battery gives 9.00 V at rest and sinks a little as the current rises. A battery loses some of its push inside itself whenever current flows, and a tired battery loses much more:

| | At rest (switch off) | Motor running free | Motor stalled |
|---|---|---|---|
| Fresh battery | 9.00 V | 8.91 V | 8.04 V |
| Tired battery | 7.80 V | 7.44 V | 5.27 V |

At rest the two are 1.2 V apart. Stalled, they are almost 2.8 V apart. Suppose the robot's computer needs 6 V to stay awake. On the tired battery it runs happily until the motors start, the voltage dips to 5.27 V, and the computer restarts. That looks like a bug in the program. It is a battery.

### Finding a broken wire

A wire can break inside its plastic cover, where nothing shows. The motor stops, and every wire looks the same. There are two ways to find it.

**With the power on, use volts.** No current flows, so the battery's whole voltage is left standing across the gap. Put the black probe on B− and walk the red probe around the loop from B+. It reads 9 V at every point that still reaches B+, and 0 V at every point past the break. The break is between the last 9 and the first 0.

**With the power off, use continuity.** On a real robot, take the battery out too. The meter sends a tiny current of its own between the probes and beeps if it comes back. If it shows OL, for "open loop", there is no path. Check the middle of the stretch first. One reading tells you which half the break is in, the next reading halves that half, and so on. Six pieces of the loop lie past the switch, and three readings are enough for any of them.

### Before you use a real meter

- The bench runs from a pack of six AA batteries, 9 V in all, which is safe to touch and to probe. **Never put meter probes into a wall socket** or into anything plugged into one.
- Use continuity only with the power off and the battery disconnected.
- Never set a meter to amps and touch its probes straight across a battery. On amps the meter is like a plain wire, and that short-circuits the battery through it.
- A stalled motor and its wires get hot. Let go or switch off after a second or two.

## Play with it

[![Robot bench simulation](../../../sims/robot-bench/preview.png)](../../../sims/robot-bench/index.html?mode=meter)

Open the sim: [Robot bench](../../../sims/robot-bench/index.html?mode=meter)

Try this:
1. Tap points on the loop to move the red probe, and use **Black probe on** for the other. Find two points with 0 V between them and two with the full voltage. Say what lies between each pair.
2. Set **Meter dial** to amps. Predict what happens to the current as you slide **Hold on the motor's shaft** from 0 to 100, then do it. Watch **Battery at its terminals** as you go.
3. Change **Battery** to Tired and repeat step 2. At which hold does the battery fall below 6 V?
4. Switch the power off, set the dial to continuity, and test from 1 to 2. Then switch the power on and read what the bench tells you.
5. Press **Hide a broken wire**. One of the five wires past the switch breaks out of sight. Set the dial and the probes, and press **Take a reading** for each test. Choose the wire under **My guess**. **Readings taken** counts your readings. Play until you can do it in three.

## Worked example

The motor has stopped. The switch is on, and the amps setting reads 0.00 A. Find the broken wire.

**Step 1: make it safe for continuity.** Switch the power off and set the dial to continuity. The six pieces past the switch are, in order: 2 to 3, 3 to M+, the motor, M− to 4, 4 to 5, and 5 to B−.

**Step 2: test the first half.** Black on 2, red on M−. The meter beeps. So the three pieces from 2 through the motor are whole, and the break is in the last three.

**Step 3: halve what is left.** Move black to M− and put red on 5. The meter shows OL. The break is in M− to 4 or in 4 to 5.

**Step 4: one more.** Leave black on M− and move red to 4. OL again. The broken wire is **M− to 4**.

Three readings, and no wire was unplugged or guessed at. Checking each piece in turn would have taken four readings to reach this one, and five for the last.

## Your turn (faded example)

Another break. Power is off and the dial is on continuity. Fill in the blanks.

```text
Black on 2, red on M−:   OL      so the break is in the ____ three pieces
Black on 2, red on 3:    beep    so the wire 2 to 3 is ____
Black on 3, red on M+:   OL      so the broken wire is ____
```

<details><summary>Answer</summary>

The first three pieces. The wire 2 to 3 is whole. The broken wire is 3 to M+. If that last reading had beeped instead, the fault would be the only piece left in that half: the motor itself.

</details>

## Say why

Why does a tired battery look healthy at rest? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- With almost no current, little is lost inside it.
- A stalled motor draws most, and then its voltage sags.

</details>

## Practice

1. You want to know whether a battery is tired. Which setting do you use, and when do you take the reading?

<details><summary>Answer</summary>

Volts, across the battery, while the motors are running or better still while they are working hard. A reading at rest can hide a tired battery.

</details>

2. With the switch on and all wires whole, what does the bench meter read between points 4 and 5, and why?

<details><summary>Answer</summary>

0 V. The two points are joined by a good wire, and a good wire takes almost no voltage.

</details>

3. The switch is on, the motor is stopped, and the meter reads 9 V from point 3 to M+. What do you know?

<details><summary>Answer</summary>

The wire from 3 to M+ is broken. With no current flowing, the whole battery voltage stands across the gap, and a whole wire would read 0 V.

</details>

4. A friend sets the meter to continuity and probes the bench with the power on. What should happen first?

<details><summary>Answer</summary>

Switch the power off. Continuity uses the meter's own small current and is only for a circuit with no power in it. The bench refuses to give a reading until the power is off.

</details>

5. A robot drives well on the floor but restarts every time it tries to climb a ramp. Its battery reads 7.8 V at rest. Give a likely cause.

<details><summary>Answer</summary>

A tired battery. On the ramp the motors work near a stall and draw much more current, the battery's voltage sinks below what the computer needs, and the computer restarts. Read the battery while the robot climbs to check.

</details>

## Check yourself

1. Which setting needs the power off?
2. Why does a stalled motor get hot?
3. With a broken wire and the power on, where does the battery's voltage show up?

<details><summary>Answer</summary>

1. Continuity.
2. It draws its most current and does no work, so all the energy it takes turns to heat.
3. Across the break, between the last point that still reaches one end of the battery and the first that reaches the other.

</details>

## Try it outside the lesson

**Away from the screen:** With an adult and a real multimeter, set the dial to DC volts and read a new AA battery and a used one from a drawer. A new one reads about 1.5 V or a little more. Then set the dial to continuity and test a paper clip, a strip of kitchen foil, and a plastic ruler. Which beep? Last, try a pencil sharpened at both ends. Graphite carries current, but poorly, so some meters beep and some stay silent. Keep the probes away from wall sockets and anything plugged in.

**One thing to do today:** think of something at home that runs on batteries, and say which reading would tell you more about them: one while it is switched off, or one while it is working.

**Worth keeping:** test a battery while it is working, because at rest a tired one can look healthy.

## Where this goes next

- [Bigger error, bigger move](../09-smooth-control/01-bigger-error-bigger-move.md): control the motors smoothly, now that you know what they can and cannot do.
- [Safe stops](../10-behaviors/03-safe-stops.md): make every loop end before a stall cooks the motor.

## Sources and credits

The bench, its readings, the tables, and the problems are original. See [Credits](../../../credits.md).
