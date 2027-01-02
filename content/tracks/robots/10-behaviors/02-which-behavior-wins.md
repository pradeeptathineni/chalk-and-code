---
id: robots.behaviors.which-behavior-wins
title: "Which behavior wins"
summary: "Build a robot from small behaviors, put them in order of importance, and see what the order changes."
level: 3
tags: [robots, python, decisions, behaviors]
track: robots
unit: behaviors
prerequisites: [robots.behaviors.states, robots.smooth-control.follow-a-wall, coding.decisions-and-variables.if-and-else, robots.measure.noisy-numbers]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 50
---

> **After this lesson you can:**
> - write a behavior as a small function that acts or passes
> - order behaviors so the most urgent one wins
> - predict what a change of order does, and name what a set of behaviors cannot do

## From earlier lessons

- From [States](./01-states.md), unit 10: for every state, know what will move you out of it.
- From [Follow a wall](../09-smooth-control/02-follow-a-wall.md), unit 9: measure, correct, and measure again.
- From [If and else](../../coding/04-decisions-and-variables/01-if-and-else.md), unit 4 of Coding: an if checks once, when the program reaches it.
- From [Noisy numbers](../07-measure/01-noisy-numbers.md), unit 7: a function can hand back a value with return.

What must you know about every state?

<details><summary>Answer</summary>

What will move the robot out of it.

</details>

## Start here

First, one from daily life. You are tying your shoe on a path and hear a bike bell close behind you. Which comes first, finishing the knot or moving aside?

<details><summary>Answer</summary>

Moving aside. You already know this one.

</details>

You are walking to the kitchen for a snack and you step on something sharp. For a moment the snack does not matter at all. Nobody planned that. Getting your foot off the sharp thing simply outranks everything else. What would a robot need so that "don't hit the post" outranks "go to the light"?

## The common wrong idea

"A smart robot needs one big program that thinks about everything at once." It feels right because a robot that reaches a lamp past obstacles looks as if it has a plan. Many working robots have no plan at all. They have a few simple rules and a fixed order between them. The clever-looking path comes out of the rules taking turns.

## The idea

A **behavior** is one small job with one trigger. Each of these fits in a few lines.

| Behavior | Trigger | What it does |
|---|---|---|
| escape | the wheels are stalled | back up and turn |
| avoid | something is close ahead or beside | turn away |
| seek | a light can be seen | steer toward it |
| wander | always | drive in a wide curve |

Write each one as a function that either does its job and answers `True`, or has nothing to do and answers `False`.

```python
def escape():
    if getStall():
        backward(0.5, 0.6)
        turnLeft(0.5, 0.4)
        return True
    return False
```

Now the order. Python's `or` tries what is on its left first, and only goes on to the right if the left answered `False`. So this one line is a list of priorities.

```python
acted = escape() or avoid() or seek() or wander()
```

Read it as: escape if you must. If not, avoid if you must. If not, seek if you can. If not, wander. The first behavior that acts wins this pass, and the ones after it are not even asked. On the next pass they all get a fresh chance.

The order is the design. Safety goes first, the goal goes in the middle, and what to do when nothing else applies goes last.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=wins)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=wins)

Two posts stand between the robot and the lamp.

Try this:
1. Press **Run**. Say out loud which behavior is in charge as the robot moves: seek on the open floor, avoid near a post.
2. Swap two names so the line reads `escape() or seek() or avoid() or wander()`. Predict what happens at the first post, then run it.
3. Put the line back. Now pick **Which behavior wins: a wall in the way** from the Program list and run the same program in a different room.

## Worked example

The whole program is four behaviors and a short loop.

```python
def avoid():
    near = getObstacle()
    if near[1] > 4500:
        turnLeft(0.5, 0.2)
        return True
    if near[2] > 5500:
        move(0.3, 0.3)
        return True
    if near[0] > 5500:
        move(0.3, -0.3)
        return True
    return False

def seek():
    light = getLight()
    if min(light) > 2900:
        return False
    turn = (light[2] - light[0]) * 0.0008
    move(0.6, max(-0.5, min(0.5, turn)))
    return True

def wander():
    move(0.5, 0.15)
    return True

while timeRemaining(60) and getLight("center") > 150:
    acted = escape() or avoid() or seek() or wander()
stop()
```

`avoid` looks at all three obstacle sensors. Something straight ahead means turn on the spot. Something on the right means curve left, and something on the left means curve right. `seek` is the steering from [Follow a wall](../09-smooth-control/02-follow-a-wall.md), with the difference between the right and left light sensors as the error. A smaller light reading means brighter. When no sensor sees the lamp, every light reading is near 3000 and `seek` passes.

These are four runs in the yard, each with a different priority line.

| The line | What happens |
|---|---|
| `escape() or avoid() or seek() or wander()` | Reaches the lamp in about 21 seconds, with 1 bump |
| `escape() or seek() or avoid() or wander()` | Reaches it in about 33 seconds, with 11 bumps |
| `avoid() or seek() or wander()` | Clips the first post, stalls, and never gets free |
| `wander() or escape() or avoid() or seek()` | Drives in circles until the time is up |

Look at the second row. With `seek` ahead of `avoid`, the robot can see the lamp almost all the time, so `seek` always acts and `avoid` is never asked. The robot drives into each post and only `escape` saves it. In the last row `wander` always answers `True`, so nothing after it ever runs. A behavior that always acts must go last.

Now the wall. In the second room a long wall stands between the robot and the lamp, and the robot never arrives. `seek` drives it at the wall, `avoid` turns it away, `seek` turns it back. Each behavior is doing its job and the robot is stuck. A set of behaviors with no memory cannot decide "I will go around, even though that leads away from the light for a while". That takes a state, such as "getting past the wall", that stays set until the wall is behind it. The final project uses both ideas together.

**With a real robot:** add one behavior at a time, lowest priority first, and test after each one, so a new problem points to the behavior you just added. Start with wander alone.

## Your turn (faded example)

You add a behavior `rest()` that stops the robot for 2 seconds when it hears a loud sound, and answers `False` otherwise. A robot that is resting must not be pulled away by the light, but it must still get itself off a wall.

```text
acted = escape() or ____ or avoid() or seek() or wander()
rest goes ____ escape, because ____
rest goes ____ seek, because ____
```

<details><summary>Answer</summary>

`acted = escape() or rest() or avoid() or seek() or wander()`. Rest goes after escape, because a stalled motor must be dealt with first. It goes before seek, because a behavior only wins over the ones to its right.

</details>

## Say why

Why is the order of the behaviors the design? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The first one that acts hides those after it.
- So safety goes first, then the goal, then the fallback.

</details>

## Practice

1. In `escape() or avoid() or seek() or wander()`, the wheels are not stalled, nothing is close, and the lamp is in view. Which behaviors are called, and which acts?

<details><summary>Answer</summary>

`escape` is called and answers `False`. `avoid` is called and answers `False`. `seek` is called, steers and answers `True`. `wander` is not called at all.

</details>

2. Why must `wander` be last in the line?

<details><summary>Answer</summary>

It always answers `True`, so nothing to its right would ever run.

</details>

3. With no `escape` in the line, the robot clips a post and never gets free. Why doesn't `avoid` save it?

<details><summary>Answer</summary>

The post's corner is beside the robot's front, where none of the three sensors points. `avoid` sees nothing close and passes, `seek` keeps pushing toward the lamp, and the robot stays pressed against the post. Only the stall check notices.

</details>

4. In the room with the long wall, would raising the gain in `seek` get the robot to the lamp?

<details><summary>Answer</summary>

No. A higher gain turns the robot toward the lamp faster, and the lamp is behind the wall. The robot needs to hold a different aim for a while, which no single behavior here does.

</details>

5. A robot vacuum has these behaviors: return to the charger when the battery is low, back away from stairs, clean in rows, turn at walls. Put them in order and say why the first one is first.

<details><summary>Answer</summary>

Back away from stairs, turn at walls, return to the charger, clean in rows. Falling down stairs can break the robot, so that check outranks everything, even a low battery.

</details>

## Check yourself

1. What does a behavior's function answer when it has nothing to do?
2. In `a() or b() or c()`, when is `c` called?
3. What can a state do that a list of behaviors cannot?

<details><summary>Answer</summary>

1. `False`.
2. Only when both `a` and `b` answered `False`.
3. Remember a decision from one pass to the next, such as "I am going around this wall".

</details>

## Try it outside the lesson

**One thing to do today:** write three things you might need to do this evening in order of urgency, with anything about safety at the top.

**Worth keeping:** the order of the rules is the design: safety first, the goal next, the fallback last.

## Where this goes next

- [Safe stops](./03-safe-stops.md): the behaviors that must work even when everything else has gone wrong.

## Sources and credits

The programs, numbers and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. See [Credits](../../../credits.md).
