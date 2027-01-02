---
id: robots.measure.where-am-i
title: "Where am I?"
summary: "A robot can keep track of its place by adding up its own moves. See how fast that goes wrong, and how one look at a wall puts it right."
level: 3
tags: [robots, python, navigation, data]
track: robots
unit: measure
prerequisites: [robots.measure.keep-a-log, robots.driving.never-quite-square, math.graphs-and-functions.the-coordinate-plane, math.geometry.pythagorean-theorem]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 50
---

> **After this lesson you can:**
> - keep a robot's position in two variables and update them after each move
> - explain why small errors in turning grow into large errors in position
> - use a landmark to correct a position the robot has lost track of

## From earlier lessons

- From [Keep a log](./02-keep-a-log.md), unit 7: a log keeps what happened, so you can look at all of it afterward.
- From [Why the square never comes out square](../02-driving/03-never-quite-square.md), unit 2: code says what to ask of the motors, not what they did, so measure.
- From [The coordinate plane](../../math/08-graphs-and-functions/01-the-coordinate-plane.md), unit 8 of Math: a point is named across first, then up.
- From [The Pythagorean theorem](../../math/07-geometry/04-pythagorean-theorem.md), unit 9 of Math: in a right triangle, the squares on the short sides add to the square on the long side.

Do the motor commands tell you where the robot really is?

<details><summary>Answer</summary>

No. They tell you what was asked.

</details>

## Start here

First, one from daily life. You ride in a car with your eyes closed. Is it easier to guess where you are after one turn or after twenty?

<details><summary>Answer</summary>

After one turn. You already know this one.

</details>

Clear a space in the middle of a room, ask someone to watch out for you, and close your eyes. Take four steps forward, turn left, four steps, turn left, and so on around a square. Before you open your eyes, point to where you started. How sure are you? What would make you surer?

## The common wrong idea

"The robot knows where it is, because it knows what it was told to do." It feels right because the program has the moves written in it: 40 cm, turn, 40 cm, turn. But the program holds what was asked for. What the wheels did is something else. You saw the gap in [Never quite square](../02-driving/03-never-quite-square.md). This lesson measures how big it gets.

## The idea

### Keeping count

A robot with no map and no camera can still keep an idea of where it is. It starts at 0, 0 and adds each move as it makes it. Sailors did this for centuries with a compass, a clock and a guess at their speed, and called it **dead reckoning**.

The robot needs three things: `x` and `y` in centimeters from the start, and which way it is facing.

```python
x = 0
y = 0
facing = 0            # 0 east, 1 north, 2 west, 3 south
stepX = [1, 0, -1, 0]
stepY = [0, 1, 0, -1]
```

The two lists turn a direction into a move. Facing east, position 0, a step forward changes `x` by 1 and `y` by 0. Facing north, position 1, it changes `x` by 0 and `y` by 1. West and south subtract.

```python
for side in range(4):
    forward(0.5, 4)
    x += stepX[facing] * 40
    y += stepY[facing] * 40
    turnLeft(0.5, 0.6)
    facing = (facing + 1) % 4

print("I think I am at", x, y)
```

`forward(0.5, 4)` is 4 seconds at 10 cm a second: 40 cm. After each drive the program adds 40 cm in the direction it believes it is facing. After each turn it moves `facing` on by one. `% 4` gives the remainder after dividing by 4, so after 3 comes 0 again: south, then east.

After four sides the program has added 40 east, 40 north, 40 west and 40 south. It prints `I think I am at 0 0`.

### What it cannot see

Every number the program added was a command. None of them was a measurement. If a drive came out as 38 cm, the program still added 40. If a turn came out as 84°, the program still believes it is facing exactly north. Nothing in the loop looks at the world, so nothing in it can notice.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=where)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=where)

A cross on the floor marks the start. When the program ends, the yard says where the robot really is.

Try this:
1. Press **Run**. Compare what the robot thinks with what the yard says.
2. Tick **Real-robot wobble** and run it five times. Write down the "really at" numbers each time. The robot's own answer never changes. Why not?
3. Change the 4 seconds to 2 and each 40 to 20, for a smaller square. Run it five times. Then try 6 seconds and 60.
4. Put the 40 cm square back and change `range(4)` to `range(16)`, four laps. Is the robot four times as lost?

## Worked example

With no wobble the robot ends exactly on the cross, and its belief of 0, 0 is right.

With wobble on, five runs of the 40 cm square ended here. The robot believed 0, 0 every time.

| Run | Really at | Distance from where it thinks it is |
|---|---|---|
| 1 | −3, 2 | 4 cm |
| 2 | 18, 1 | 18 cm |
| 3 | −11, −5 | 12 cm |
| 4 | 4, −8 | 9 cm |
| 5 | 3, 20 | 20 cm |

The distance is the straight line from 0, 0 to where it is. For run 3 that is the long side of a triangle with short sides 11 and 5, which is about 12.

Five runs are a small sample, so the square was run 200 times at each setting.

| Square | Usually off by | 9 runs in 10 are within |
|---|---|---|
| 20 cm sides, one lap | 2.5 cm | 5 cm |
| 40 cm sides, one lap | 9 cm | 18 cm |
| 60 cm sides, one lap | 20 cm | 42 cm |
| 40 cm sides, two laps | 12 cm | 24 cm |
| 40 cm sides, four laps | 17 cm | 34 cm |

Sides three times as long made the robot eight times as lost. That is the clue to where the error comes from. A turn that is 10° off does no harm at the corner. The harm comes on the next drive: after 40 cm at 10° off, the robot is 7 cm to one side of where it believes it is. After 60 cm it is more than 10 cm to the side. A wrong heading turns into a wrong position in proportion to how far the robot drives on it, and every later turn starts from the wrong heading too.

More laps make it worse, though not in step with the laps. Four laps gave about twice the error of one, not four times. The yard's wobble is random, so some of it cancels. A steady error, such as one weak motor, does not. They never cancel completely, and the error keeps growing for as long as the robot keeps going.

### A landmark puts it right

The only cure is to look at the world. A **landmark** is something whose place you already know. In the yard, the west wall is one: the start cross is 50 cm from it.

After the square, the robot turns to face west and drives until its calibrated sensor says the wall is 20 cm ahead. The reading for 20 cm comes from the rule in [Keep a log](./02-keep-a-log.md): 116 × 40 = 4640.

```python
def steady():
    readings = []
    for i in range(5):
        readings.append(getObstacle("center"))
    return sorted(readings)[2]

turnLeft(0.5, 1.2)        # a half turn: face west
facing = 2
while steady() < 4640:
    forward(0.3)
stop()
x = -21
```

The robot's front is now 20 cm from the wall. Its middle is 9 cm behind its front, so its middle is 29 cm from the wall. The start was 50 cm from the wall, so the robot is 21 cm west of the start. The last line throws away the old `x`, whatever it was, and puts in a measured one.

Over 200 runs with wobble:

| | `x` is usually off by | 9 runs in 10 are within |
|---|---|---|
| before the look at the wall | 4.8 cm | 13 cm |
| after it | 1.3 cm | 3.3 cm |

One look at one wall removed most of the error in `x`. It did nothing for `y`, which would need a second wall. And it has a limit: in a few runs the robot's heading was so far off that its "west" pointed at a different wall, and the fix made things worse. A landmark only helps if the robot finds the right one.

This is how real machines do it. A phone in a tunnel carries on from its last known place by counting, and snaps back when it sees the sky. A robot vacuum counts wheel turns and corrects itself each time it finds its dock.

**With a real robot:** mark the start with tape, run the square, and measure from the tape to the robot with a ruler. Do it five times and make the table. Your numbers will be bigger than the yard's.

## Your turn (faded example)

A robot starts at 0, 0 facing east. It runs these moves, each drive 30 cm: drive, turn left, drive, turn left, drive.

```text
after the first drive: x = ____, y = ____, facing ____
after the second: x = ____, y = ____, facing ____
after the third: x = ____, y = ____
```

<details><summary>Answer</summary>

After the first drive: 30, 0, facing east, then it turns to face north. After the second: 30, 30, then it turns to face west. After the third: 0, 30.

</details>

## Say why

Why does a position added up from moves drift farther off over time? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Every small heading error stays in the sum.
- The farther you drive on a wrong heading, the farther off you are.

</details>

## Practice

1. `facing` is 3. What is `(facing + 1) % 4`, and which way is that?

<details><summary>Answer</summary>

4 divided by 4 leaves a remainder of 0, so the answer is 0, which is east.

</details>

2. With wobble on, the robot's printed answer is the same on every run and the yard's answer is different on every run. Why?

<details><summary>Answer</summary>

The program adds up commands, and the commands are the same every time. The yard reports what the wheels really did, and wobble changes that each run.

</details>

3. A robot's heading is 10° off. Is it further from where it believes it is after driving 20 cm or after 80 cm?

<details><summary>Answer</summary>

After 80 cm. The sideways error grows with the distance driven on the wrong heading, so it is four times as large.

</details>

4. The robot looks at the west wall and sets `x`. Why is `y` no better than before?

<details><summary>Answer</summary>

The west wall only tells it how far east or west it is. Moving north or south does not change the distance to that wall, so the reading holds no news about `y`.

</details>

5. A delivery robot crosses a warehouse 60 m long by dead reckoning alone. Give one reason that is a poor plan, and one thing that would fix it.

<details><summary>Answer</summary>

The error grows with the distance, so over 60 m it could be off by meters. Markers on the floor or walls at known places would let it correct itself along the way.

</details>

## Check yourself

1. What three things does the robot keep to know its place?
2. What kind of numbers does dead reckoning add up?
3. What does a landmark let the robot do?

<details><summary>Answer</summary>

1. `x`, `y`, and which way it is facing.
2. Commands, which are what the robot was told to do, not what it measured.
3. Replace a guessed position with a measured one.

</details>

## Try it outside the lesson

**One thing to do today:** on paper, start at a dot, draw 3 squares east, 2 north and 3 west, then say where you are compared with the start.

**Worth keeping:** adding up your moves gives a guess, and a landmark lets you check it.

## Where this goes next

- [Motors and gears](../08-motors-and-power/01-motors-and-gears.md): what decides how fast and how hard the wheels can turn.
- [Bigger error, bigger move](../09-smooth-control/01-bigger-error-bigger-move.md): use a measurement to steer, not only to stop.

## Sources and credits

The programs, numbers and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. See [Credits](../../../credits.md).
