---
id: robots.behaviors.safe-stops
title: "Safe stops"
summary: "Make every loop able to end three ways: the goal, a stall, or a time limit, so a broken sensor cannot keep the motors pushing."
level: 3
tags: [robots, python, safety, sensors]
track: robots
unit: behaviors
prerequisites: [robots.behaviors.which-behavior-wins, robots.motors-and-power.the-meter-and-the-battery, robots.decide.if-and-else, robots.driving.forward-and-stop]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - explain why a loop that waits for one sensor is not safe
> - add a stall check and a time limit to any driving loop
> - say why a robot should stop, not carry on, when it is unsure

## From earlier lessons

- From [Which behavior wins](./02-which-behavior-wins.md), unit 10: safety first, the goal next, the fallback last.
- From [The meter and the battery](../08-motors-and-power/02-the-meter-and-the-battery.md), unit 8: a motor that is held still draws the most current.
- From [If, elif and else](../06-robots-that-decide/01-if-and-else.md), unit 6: in one chain, only the first true branch runs.
- From [Forward, backward and stop](../02-driving/01-forward-and-stop.md), unit 2: at a steady speed, distance is speed times time.

Which rule goes first in the chain, safety or the goal?

<details><summary>Answer</summary>

Safety.

</details>

## Start here

First, one from daily life. You turn on a tap to fill a glass and then look away. Does the water stop by itself when the glass is full?

<details><summary>Answer</summary>

No, it keeps running. You already know this one.

</details>

Your robot's program says "drive until the front sensor sees the wall". Overnight, the sensor's wire has worked loose. You press Run. What does the robot do when it reaches the wall? And how long does it keep doing it?

## The common wrong idea

"My program worked every time I tested it, so it is safe." It feels right because testing is how you found your mistakes. But you tested with everything working. A program is safe when it also behaves well with a part that has failed: a loose wire, a dirty sensor, a flat battery. Engineers ask a second question about every loop: what ends this if the thing I am waiting for never comes?

## The idea

A sensor with its wire out does not say "I am broken". The obstacle sensor reads 0, and 0 is also what it reads when the way is clear. So the program below cannot tell an empty room from a dead sensor.

```python
while getObstacle("center") < 5500:
    forward(0.6)
stop()
```

This loop has one way to end. If that one way fails, the robot drives into the wall and keeps pushing. A motor that is powered and cannot turn is **stalled**. It draws its largest current, heats up and drains the battery, and a real motor can burn out.

The cure is to give every driving loop **three ways to end**.

| Way to end | The check | What it guards against |
|---|---|---|
| The goal | the sensor you are waiting for | nothing: this is the plan |
| A stall | `getStall()` is true | pushing on something the sensor missed |
| A time limit | too many seconds have passed | everything else, including problems you never thought of |

There is a fourth way, and it is not in the program at all: a person who can always stop the robot. In the yard that is the **Stop** button. On a real robot it is a switch you can reach, or picking the robot up. Never run a robot you cannot stop.

When a safety check ends a run, the robot should stop and say why. Stopping is the safe choice when the robot is unsure, because a stopped robot harms nothing. Engineers call this **failing safe**.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=unsafe)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=unsafe)

**Front sensor unplugged** is ticked, so the middle obstacle sensor always reads 0.

Try this:
1. Press **Run**. Watch the robot reach the wall and turn pink. Watch the Time readout keep counting. Then press **Stop**: you are the fourth way.
2. Pick **Safe stops** from the Program list and run it. Read what the program says.
3. Untick **Front sensor unplugged** and run **Safe stops** again. What does it say now?

## Worked example

The safe program is the unsafe one with two checks inside the loop.

```python
start = currentTime()
why = "reached the wall"
while getObstacle("center") < 5500:
    forward(0.6)
    if getStall():
        why = "stalled"
        break
    if currentTime() - start > 8:
        why = "out of time"
        break
stop()
print("Stopped:", why)
```

`currentTime()` gives the seconds since the run began. The program notes the time at the start, and on every pass it works out how long it has been driving.

Three runs in the yard:

| The situation | What ends the loop | What it prints |
|---|---|---|
| The sensor works | The reading reaches 5500, about 12 cm from the wall | `Stopped: reached the wall` |
| The sensor is unplugged | The robot touches the wall and `getStall()` turns true. The motors are off within 3 seconds of the start | `Stopped: stalled` |
| The sensor is unplugged and the limit is 1 second | The limit passes while the robot is still 18 cm from the wall | `Stopped: out of time` |

Notice three things. `break` jumps out of the loop at once, so `stop()` runs next whichever check fired. The variable `why` records the reason, so you are not left guessing. And the time limit was chosen with care: 8 seconds is longer than the trip should ever take, and short enough that nothing overheats.

A time limit that is too short ends good runs early, as the third row shows. One that is too long protects nothing. Time the job a few times and allow at least double. A limit with room to spare costs little while the other checks are also watching.

**With a real robot:** before every session, check that you can stop it. Test each safety check on purpose: cover the sensor with tape and see that the stall check fires.

## Your turn (faded example)

Make this loop safe. It follows a wall until the lamp is close.

```text
start = currentTime()
while getLight("center") > 200:
    follow the wall for one pass
    if ____:
        break
    if ____ - start > 40:
        break
stop()
```

<details><summary>Answer</summary>

The first blank is `getStall()` and the second is `currentTime()`. The loop now ends at the lamp, on a stall, or after 40 seconds.

</details>

## Say why

Why isn't a sensor enough to end a waiting loop? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A dead sensor reads like a clear path.
- A time limit or a count ends the loop whatever the sensor says.

</details>

## Practice

1. The obstacle sensor reads 0. Give two different things that could mean.

<details><summary>Answer</summary>

Nothing is within range, or the sensor is not working. The number alone cannot tell you which.

</details>

2. A trip takes about 5 seconds when all goes well. Which time limit is the best choice: 4 seconds, 10 seconds or 300 seconds?

<details><summary>Answer</summary>

10 seconds. 4 would end good runs early. 300 would let a stalled motor push for five minutes.

</details>

3. A program's loop is `while timeRemaining(20):` and inside it the robot drives. Which of the three ways to end does it already have, and which are missing?

<details><summary>Answer</summary>

It has the time limit. It has no goal check and no stall check, so it will drive for the full 20 seconds whatever happens, even pressed against a wall.

</details>

4. A stall check fires. Why is it better to stop and print the reason than to back up and try again forever?

<details><summary>Answer</summary>

Something unexpected is in the way and the robot does not know what. Trying forever could push it over, wear out the motors or flatten the battery. Stopping harms nothing, and the printed reason tells a person what to look at. Trying again a few times is fine if the program counts the tries and gives up.

</details>

5. In **Which behavior wins**, `escape` came first in the line. Use this lesson to say why.

<details><summary>Answer</summary>

A stall means the motors are pushing on something and no other behavior noticed. That is the most urgent thing the robot can know, so its check outranks the goal and everything else.

</details>

## Check yourself

1. What are the three ways a driving loop should be able to end?
2. What is a stalled motor, and why is it a problem?
3. What does it mean to fail safe?

<details><summary>Answer</summary>

1. Reaching the goal, a stall, and a time limit.
2. A motor that is powered and cannot turn. It draws its largest current, heats up and drains the battery.
3. When something is wrong or unsure, go to the state that can do no harm. For a robot that is stopped, with the motors off.

</details>

## Try it outside the lesson

**One thing to do today:** pick one task you wait on, such as filling a bottle, and say what will make you stop if the thing you are waiting for never happens.

**Worth keeping:** every loop that waits for something needs another way to end.

## Where this goes next

- The rescue run uses every idea in this unit: states for the stages, priorities inside them, and safe stops around all of it.

## Sources and credits

The programs, numbers and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. The unplugged sensor is the yard's own switch. See [Credits](../../../credits.md).
