---
id: robots.measure.noisy-numbers
title: "Noisy numbers"
summary: "One sensor reading can be badly wrong. Collect several in a list and take the middle one for an answer you can trust."
level: 3
tags: [robots, python, sensors, data, lists]
track: robots
unit: measure
prerequisites: [robots.sensing-the-world.stop-before-the-wall, robots.loops-that-dance.build-your-moves, math.data-and-chance.averages, coding.lists-and-text.lists]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - collect readings in a list with `append`
> - find the mean and the middle value of a list, and say when each misleads
> - write a function that hands back one steady reading

## From earlier lessons

- From [Stop before the wall](../04-sensing-the-world/02-stop-before-the-wall.md), unit 4: a sensor reading is a number the program can test.
- From [Build your own moves](../03-loops-that-dance/02-build-your-moves.md), unit 3: def teaches the word; calling it does the work.
- From [Averages: mean, median and mode](../../math/09-data-and-chance/01-averages.md), unit 11 of Math: the mean shares the total, and the median is the middle value.
- From [Lists: many values, one name](../../coding/08-lists-and-text/01-lists.md), unit 8 of Coding: a list holds several values in order.

What is the median of 3, 9, 4?

<details><summary>Answer</summary>

4.

</details>

## Start here

First, one from daily life. You are standing on a bathroom scale and it flashes 0. Do you weigh nothing?

<details><summary>Answer</summary>

No, that reading is wrong. You already know this one.

</details>

Step on a bathroom scale three times and you may see three slightly different numbers. Which one is your weight? And what would you do with a reading you know is wrong, like that 0?

## The common wrong idea

"The sensor gives the distance." It feels right because the reading is a crisp number like 3383, and crisp numbers look exact. A reading is a measurement, and every measurement carries some error. Ask a still robot the same question ten times and you get ten answers. Now and then one of them is nonsense.

## The idea

### What noise looks like

A robot stands still, 31 cm from a wall. Its front sensor is read ten times.

```text
3647, 3393, 3240, 3014, 3629, 3529, 3446, 3239, 3235, 3163
```

Nothing moved. The true reading is 3383. The numbers scatter around it, mostly within 200 or so. That scatter is called **noise**. It comes from the sensor's electronics, from stray light, and from the surface it is looking at.

There is a second kind of error, rarer and worse. About 4 times in 100 this sensor misses the wall completely and says 0, which means "nothing there". And when nothing really is there, about 2 times in 100 it reports a small number anyway.

### Collect readings in a list

To do anything about noise you need more than one reading, so you need somewhere to put them. Start with an empty list and add to it.

```python
readings = []
for i in range(9):
    readings.append(getObstacle("center"))
```

`[]` is a list with nothing in it. `readings.append(value)` puts a value on the end. After the loop the list holds nine readings, and `len(readings)` is 9.

### The mean

Add them up and divide by how many there are.

```python
mean = sum(readings) / len(readings)
```

The mean smooths out jitter, because readings that are too high and too low partly cancel. It has one weakness. Here are nine readings where the sensor missed once.

```text
3115, 3768, 3168, 3330, 3283, 3069, 3248, 0, 3520
```

Their mean is 2945. That is more than 400 below the truth, a worse answer than almost any single reading in the list. One wild value drags a mean a long way.

### The middle value

Put the readings in order and take the one in the middle.

```text
0, 3069, 3115, 3168, 3248, 3283, 3330, 3520, 3768
```

The fifth of nine is 3248. The 0 went to one end of the line, where it can do no harm. The middle value is called the **median**. A wild reading can only push it along by one place.

```python
ordered = sorted(readings)
middle = ordered[len(ordered) // 2]
```

`sorted` gives back a new list in order, smallest first. `//` divides and throws away the remainder, so with nine readings `len(ordered) // 2` is 4, and position 4 is the fifth item because lists count from 0. Use an odd number of readings so there is exactly one in the middle.

### A function that hands back an answer

You will want a steady reading again and again, so give the job a name. A function can send a value back to whoever called it with `return`.

```python
def steady():
    readings = []
    for i in range(9):
        readings.append(getObstacle("center"))
    return sorted(readings)[4]

print(steady())
```

`steady()` can now be used anywhere a single reading was used before.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=noise)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=noise)

The robot stands 31 cm from a wall, and **Sensor noise** is ticked. The true reading is 3383.

Try this:
1. Press **Run** three times. Find the highest and lowest reading you see. Did you catch a 0?
2. Change the program to collect the ten readings in a list and print their mean. Run it until one run has a 0 in it. What happened to the mean?
3. Add the `steady()` function from above and print `steady()` five times. How far from 3383 is the worst one?
4. Press **Turn robot 45°** twice so the robot faces open floor, and print 100 single readings. Nothing is in range, so every one should be 0. Count the ones that are not.

## Worked example

How much better is the middle value? The yard's sensor was read 22,000 times with the robot standing still, and the readings were grouped in different ways. "Close" here means within 100 of the true 3383.

| What you use | Time it takes | Close to the truth | Worst miss |
|---|---|---|---|
| one reading | 0.05 s | 41 times in 100 | 3383 |
| mean of 9 | 0.45 s | 63 in 100 | 1618 |
| mean of 21 | 1.05 s | 46 in 100 | 863 |
| middle of 9 | 0.45 s | 80 in 100 | 371 |
| middle of 21 | 1.05 s | 95 in 100 | 186 |

Read down the "Close" column. A single reading is close less than half the time, and its worst miss is the whole reading: a 0 where a wall is.

Now look at the two means. Taking more readings made the mean close less often. With 21 readings there is at least one 0 among them about 6 times in 10, and every 0 pulls the mean down by about 160. More data does not help if the method lets the bad data in.

The middle value gets better with more readings, as you would hope, and its worst miss shrinks.

The second column is the price. Each reading takes about a twentieth of a second, so 21 of them take a full second. A robot that stands still can afford that. A robot driving at a wall cannot, as the next lesson shows.

The same trick deals with readings that appear from nowhere. Facing open floor, single readings were not 0 about 2 times in 100. Taking the middle of five, the answer was 0 in every one of 1,000 tries. Three false readings out of five would be needed to fool it, because with two the middle one is still 0, and that almost never happens.

**With a real robot:** stand it still, print 30 readings, and look before you write any more code. Some sensors jitter by a few counts and some by hundreds. You cannot choose how many readings to take until you have seen the noise.

## Your turn (faded example)

Five readings come back as 2210, 2350, 0, 2290, 2260.

```text
in order: ____, ____, ____, ____, ____
middle value: ____
mean: ____
Which is the better answer, and why? ____
```

<details><summary>Answer</summary>

In order: 0, 2210, 2260, 2290, 2350. The middle value is 2260. The five add up to 9110, so the mean is 1822. The middle value is better: the four good readings are all between 2210 and 2350, and 1822 is far below every one of them.

</details>

## Say why

Why does one wild reading move the mean more than the median? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The mean takes in its whole size.
- The median moves by only one place in the order.

</details>

## Practice

1. What does this print?

```python
r = []
r.append(7)
r.append(3)
r.append(5)
print(len(r), sorted(r)[1])
```

<details><summary>Answer</summary>

`3 5`. The list has three items. In order they are 3, 5, 7, and position 1 is the second one.

</details>

2. Seven readings are in a list called `r`. Which position holds the middle value of `sorted(r)`?

<details><summary>Answer</summary>

Position 3, which is `7 // 2`. Positions 0, 1 and 2 are below it and 4, 5 and 6 are above.

</details>

3. A robot must decide whether a doorway is open. It stops and can take as long as it likes. Would you use one reading, the middle of 5, or the middle of 21?

<details><summary>Answer</summary>

The middle of 21. Time costs nothing while it is stopped, and the middle of 21 is close 95 times in 100.

</details>

4. A classmate's function returns the smallest of five readings, "to be safe near walls". What goes wrong?

<details><summary>Answer</summary>

A missed reading is 0, and 0 is always the smallest. Whenever the sensor misses once in five, the function says nothing is there. That is the opposite of safe.

</details>

5. Why is the mean of 21 readings worse here than the mean of 9?

<details><summary>Answer</summary>

The more readings, the more likely a 0 is among them. With 21 it is there more often than not, and each time it is, it drags the mean down.

</details>

## Check yourself

1. What does `.append` do?
2. How do you find the middle value of a list?
3. What does more readings cost?

<details><summary>Answer</summary>

1. It adds one item to the end of a list.
2. Sort it and take the item at position `len // 2`.
3. Time. Each reading takes a moment, and the answer is older by the time you have it.

</details>

## Try it outside the lesson

**One thing to do today:** write down the numbers 12, 11, 0, 13, 12, put them in order, and circle the middle one.

**Worth keeping:** the middle value of several readings is hard for one wild reading to drag away.

## Where this goes next

- [Keep a log](./02-keep-a-log.md): turn readings into centimeters, and see what a steady reading costs a moving robot.

## Sources and credits

The programs, numbers and problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. The yard's sensor noise is a simple model: a real sensor's noise has its own size and its own bad habits. See [Credits](../../../credits.md).
