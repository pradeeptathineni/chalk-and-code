---
id: robots.measure.keep-a-log
title: "Keep a log"
summary: "Write readings down as the robot runs, chart them, and build the table that turns a sensor's number into centimeters."
level: 3
tags: [robots, python, sensors, data, calibration]
track: robots
unit: measure
prerequisites: [robots.measure.noisy-numbers, math.graphs-and-functions.slope-and-lines, robots.driving.forward-and-stop]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 50
---

> **After this lesson you can:**
> - log readings while a program runs and read the chart they make
> - calibrate a sensor: measure at known distances and find the rule
> - say what a steadier reading costs a robot that is moving

## From earlier lessons

- From [Noisy numbers](./01-noisy-numbers.md), unit 7: the middle value of several readings is hard for one wild reading to drag away.
- From [Slope and straight lines](../../math/08-graphs-and-functions/03-slope-and-lines.md), unit 8 of Math: slope is the change up or down for each step across.
- From [Forward, backward and stop](../02-driving/01-forward-and-stop.md), unit 2: at a steady speed, distance is speed times time.

A line rises 20 when it goes 5 across. What is its slope?

<details><summary>Answer</summary>

4.

</details>

## Start here

First, one from daily life. A note says a table is 2 long. Can you tell how long the table is?

<details><summary>Answer</summary>

No, it does not say 2 of what. You already know this one.

</details>

A kitchen scale says 250. Is that grams or ounces? And how would you check that the scale is right, with only a bag of sugar that says "1 kg" on it? The obstacle sensor says 3383. What is that in centimeters, and how would you find out?

## The common wrong idea

"I'll watch the numbers go by and spot what's happening." It feels right because `print` is how you have checked everything so far. A robot reads its sensor twenty times a second. Nobody can follow that by eye, and the moment you want to look at has scrolled away. Engineers write the numbers down as the machine runs and look afterward, when they can see all of them at once.

## The idea

### A log

`log("front", value)` writes one line: the time, a name, and a number. The yard collects the lines and draws each name as a line on a chart under the robot, with time along the bottom.

```python
while getObstacle("center") < 5000:
    forward(0.3)
    log("front", getObstacle("center"))
stop()
```

The robot drives at a wall from far away. The chart of this run has three parts.

- **Flat at 0.** For the first 8 seconds or so the wall is out of range. A few small spikes stand up from the floor of the chart. Those are the readings from nowhere you met in [Noisy numbers](./01-noisy-numbers.md).
- **A rising line.** Once the wall is within reach, the reading climbs steadily. The line is fuzzy, not sharp. That fuzz is the jitter.
- **Drops to 0.** Here and there the line falls straight to the bottom for one reading and comes back. Those are the misses.

One picture shows the sensor's range, its noise and both of its bad habits. Ten minutes of watching printed numbers would not.

**Keep the log** saves the lines as a file called `robot-log.csv`. CSV means "comma-separated values": plain text with one line for each reading, like `8.6,front,183`. Any spreadsheet opens it, so you can sort the readings, chart them your own way, or hand them to someone else to check.

### Calibrate

The sensor's number is not a distance. To turn one into the other you **calibrate**: put the robot at distances you know, write down what the sensor says at each, and find the rule that joins them.

In the yard the robot's front starts 111 cm from the wall, and `forward(0.5, 1)` moves it 10 cm. So the program can step toward the wall and keep its own count of the gap.

```python
def steady():
    readings = []
    for i in range(9):
        readings.append(getObstacle("center"))
    return sorted(readings)[4]

gap = 111
for step in range(10):
    reading = steady()
    print(gap, reading)
    log("reading", reading)
    forward(0.5, 1)
    gap = gap - 10
```

The robot stands still for each reading, so it can afford the middle of nine.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=logging)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=logging)

Try this:
1. Press **Run** and watch the chart grow. Point to the flat part, the rising part, a spike from nowhere, and a miss.
2. Read **Moved from the start** when the reading first leaves 0 for good. How far from the wall was the robot's front then?
3. Replace the program with the calibration program above and run it. Copy the table it prints.
4. From your table, work out how much the reading rises for each centimeter, and at what gap it reaches 0.
5. Press **Keep the log**. Your calibration is now saved with this lesson.

## Worked example

One run of the calibration program printed this.

| Gap to the wall | Reading |
|---|---|
| 111 cm down to 61 cm | 0 |
| 51 cm | 1029 |
| 41 cm | 2172 |
| 31 cm | 3274 |
| 21 cm | 4500 |

**Find the rule.** From 51 cm to 21 cm the gap closed by 30 cm and the reading rose from 1029 to 4500, which is 3471. So each centimeter closer adds about 116.

Where does the reading reach 0? At 51 cm it is 1029, and 1029 is about 9 centimeters' worth at 116 each. So the sensor's reach ends about 9 cm further out, at 60 cm.

That gives a rule in both directions.

```text
reading = 116 × (60 − gap)        for gaps under 60 cm
gap = 60 − reading ÷ 116
```

**Check it** with a row that was not used to make it. A rule always fits the rows it was made from, so only a new row can test it. At 31 cm the rule says 116 × 29 = 3364. The table says 3274. They differ by 90, which is ordinary jitter for this sensor.

**Use it.** Stop 15 cm from the wall. The rule says the reading there is 116 × 45 = 5220.

```python
while steady() < 5220:
    forward(0.3)
stop()
```

Did it stop at 15 cm? This was run 100 times for each row, with `steady()` taking the middle of 1, 5 or 9 readings.

| Speed | Readings in each check | Usually stops at | From closest to furthest |
|---|---|---|---|
| 0.1 | 1 | 17.4 cm | 15.8 to 19.1 cm |
| 0.1 | 5 | 15.0 cm | 13.5 to 17.0 cm |
| 0.3 | 1 | 16.2 cm | 14.4 to 19.2 cm |
| 0.3 | 5 | 13.5 cm | 10.5 to 16.5 cm |
| 1 | 1 | 15.0 cm | 12.0 to 18.0 cm |
| 1 | 5 | 11.0 cm | 6.0 to 11.0 cm |
| 1 | 9 | 3.0 cm | 3.0 to 12.0 cm |

Two things pull in opposite directions.

At slow speeds, a single reading stops the robot early. Jitter throws up a high reading before the robot is really there, and one high reading is enough to end the loop.

A steady reading stops the robot late. Five readings take a quarter of a second, and the robot keeps driving while they are taken. By the time the middle value says "15 cm", the robot is closer than that. At full speed with nine readings it stops 3 cm from the wall, 12 cm past the mark.

The best row is the slow robot with five readings: 15.0 cm, give or take 2. Steadier numbers are older numbers. A robot that needs both steady and fresh has to slow down, which is what [Bigger error, bigger move](../09-smooth-control/01-bigger-error-bigger-move.md) does on purpose.

**With a real robot:** calibrate with a ruler on the floor, on the surface and in the light you will run in. A white wall and a dark sofa give different readings at the same distance. Redo the table when either changes.

## Your turn (faded example)

Another sensor gives this table.

| Gap | Reading |
|---|---|
| 40 cm | 800 |
| 30 cm | 1600 |
| 20 cm | 2400 |

```text
each centimeter closer adds: ____
the reading reaches 0 at a gap of: ____ cm
reading = ____ × (____ − gap)
the reading at 25 cm should be: ____
```

<details><summary>Answer</summary>

Each 10 cm adds 800, so each centimeter adds 80. At 40 cm the reading is 800, which is 10 centimeters' worth, so it reaches 0 at 50 cm. reading = 80 × (50 − gap). At 25 cm that is 80 × 25 = 2000.

</details>

## Say why

Why can a steadier reading be worse for a moving robot? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- More readings take longer to collect.
- The robot has moved on by speed times that time.

</details>

## Practice

1. The log file has the line `12.4,front,3310`. What are the three parts?

<details><summary>Answer</summary>

The time in seconds since the program started, the name the reading was logged under, and the reading.

</details>

2. With the rule `gap = 60 − reading ÷ 116`, how far away is a wall that reads 2320?

<details><summary>Answer</summary>

2320 ÷ 116 is 20, so the gap is 60 − 20 = 40 cm.

</details>

3. The chart of a run shows the line dropping to 0 for one reading, three times. A classmate says the wall moved. What is a better explanation, and how could the log settle it?

<details><summary>Answer</summary>

The sensor missed three times. In the log each 0 has ordinary readings just before and just after it, a tenth of a second apart. No wall moves away and back that fast.

</details>

4. Why does the calibration program stop the robot for each reading?

<details><summary>Answer</summary>

So that the gap is known exactly while the readings are taken, and so that it can take nine of them without the robot moving on in the meantime.

</details>

5. A robot checks the middle of 5 readings and must stop 20 cm from a wall. It stops at 17 cm every time. Name two changes that would bring it closer to 20.

<details><summary>Answer</summary>

Drive slower, so it moves less while the readings are taken. Or aim for a slightly lower reading, so the stop begins a few centimeters sooner.

</details>

## Check yourself

1. What does `log("front", value)` write down?
2. What are the steps of a calibration?
3. Why does a steadier reading stop a moving robot late?

<details><summary>Answer</summary>

1. The time, the name "front", and the value.
2. Stand at known distances, record the reading at each, find the rule, and check it against a measurement you did not use.
3. It takes time to collect, and the robot keeps moving during that time.

</details>

## Try it outside the lesson

**One thing to do today:** pick something that changes, such as the temperature outside or the number of people in a room, and write down the time and the number twice today.

**Worth keeping:** a log keeps what happened, so you can look at all of it afterward.

## Where this goes next

- [Where am I?](./03-where-am-i.md): a robot that keeps track of its own position, and how fast that goes wrong.

## Sources and credits

The programs, numbers and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. `log()` belongs to the yard: a real robot would write its numbers to a file. See [Credits](../../../credits.md).
