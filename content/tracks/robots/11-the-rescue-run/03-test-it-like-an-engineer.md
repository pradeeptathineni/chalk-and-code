---
id: robots.rescue-run.test-it-like-an-engineer
title: "Test it like an engineer"
summary: "Judge the rescue robot by ten runs, not one, change one thing at a time, and tell a real improvement from luck."
level: 3
tags: [robots, python, engineering, testing, data]
track: robots
unit: rescue-run
prerequisites: [robots.rescue-run.build-it-in-stages, math.data-and-chance.averages, math.data-and-chance.samples, robots.rescue-run.design-it]
sims: [robot-yard]
sources:
  - { title: "Learning Computing with Robots, 2011 edition (Institute for Personal Robots in Education)", url: "https://cs.brynmawr.edu/~dkumar/Myro/Text/Fall2011Calico/PDF/LCRCalicoV2.pdf", license: "free to reproduce and modify with notice to the editor; see the terms in the book", use: reference }
  - { title: "Myro library, community Python port", url: "https://github.com/jarulsamy/myro", license: "GPL-3.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 60
---

> **After this lesson you can:**
> - sum up ten runs with a count, a mean and a range
> - change one thing, test again, and say whether the change helped
> - tell a difference that is real from one that is run-to-run luck

## From earlier lessons

- From [Build it in stages](./02-build-it-in-stages.md), unit 11: add one piece, test it, and only then add the next.
- From [Averages: mean, median and mode](../../math/09-data-and-chance/01-averages.md), unit 11 of Math: the mean shares the total equally.
- From [Samples: what a handful says about the whole bag](../../math/09-data-and-chance/07-samples.md), unit 11 of Math: small samples vary.
- From [Design it](./01-design-it.md), unit 11: write down what must be true.

What is the mean of 10, 12, and 14?

<details><summary>Answer</summary>

12.

</details>

## Start here

First, one from daily life. A friend makes one long basketball shot. Does that show they will make it every time?

<details><summary>Answer</summary>

No, one shot is not enough to tell. You already know this one.

</details>

A friend shows you a video of their robot finishing the rescue. It is a great run. How many times did they film before they got it? What would you want to see before you believed the robot was good?

## The common wrong idea

"It worked when I ran it, so it works." It feels right because you watched it happen. But one run is one sample of something that changes every time. The motors wobble, the sensors jitter, and the plates hang in new places. A run that came home tells you the robot can come home. It does not tell you how often.

## The idea

### A table of runs

**Test 10 runs** plays ten rescues in a row, with the plates shuffled each time, and writes one row for each. This is a real table from the balanced robot you finished in the last lesson, with wobble and noise on.

| Run | Far room | Signal | Home | Time | Bumps | False alarms |
|---|---|---|---|---|---|---|
| 1 | yes | yes | yes | 48.0 s | 2 | 0 |
| 2 | yes | yes | yes | 48.6 s | 13 | 0 |
| 3 | yes | yes | yes | 33.9 s | 0 | 0 |
| 4 | yes | yes | yes | 52.7 s | 6 | 0 |
| 5 | yes | yes | yes | 36.6 s | 0 | 0 |
| 6 | yes | yes | yes | 42.9 s | 6 | 0 |
| 7 | yes | yes | yes | 56.4 s | 11 | 0 |
| 8 | yes | yes | yes | 36.3 s | 2 | 0 |
| 9 | yes | yes | yes | 34.0 s | 0 | 0 |
| 10 | yes | yes | yes | 33.6 s | 0 | 0 |

Ten rows are too many to hold in your head, so they are boiled down to three numbers.

- **The count.** R6 counts the runs that did all of R1 to R5: found the far room, signaled, raised no false alarm, and got home within 180 seconds. Here that is 10 of 10.
- **The mean.** Add the ten times and divide by ten: 42.3 seconds.
- **The range.** The quickest and the slowest: 33.6 to 56.4 seconds.

The range matters as much as the mean. A robot with a mean of 42 seconds and a worst run of 56 is safe against a 180 second limit. A robot with the same mean and a worst run of 175 is one bad day from failing.

### Read the rows, not only the summary

Look down the Time column. The three quickest runs, all near 34 seconds with no bumps, are the ones where the red plate hung at the bottom of the wall, with a straight line home. The runs with the plate at the top took 48 to 56 seconds: the robot had to get around the tall wall, and that is where it bumps. The middle place gave times in between.

So most of the spread is not luck. It is three different jobs taking turns. A table shows you that. A mean alone hides it.

### The same robot, tested again

Press **Test 10 runs** a second time without touching anything and the numbers move. This robot was tested 30 times, ten runs each, with nothing changed. It came home in 10 of 10 every time. The other two numbers did this:

| | Lowest test | A usual test | Highest test |
|---|---|---|---|
| Mean time | 37.6 s | 42 s | 46.8 s |
| Bumps in ten runs | 12 | 34 | 56 |

One test of the same robot said 12 bumps and another said 56. The reason is in the rows you just read. Sorted by where the red plate hung, the runs look like this:

| Red plate | Usual time | Usual bumps in a run |
|---|---|---|
| bottom | 33 s | 0 |
| middle | 40 s | 4 |
| top | 53 s | 7 |

The plates are shuffled, so one test of ten runs may get the top place five times and the next only once. The robot is the same. The jobs it was handed are not.

Remember the first table. If you change the program and the bumps go from 34 to 25, or the mean moves by 3 seconds, you have learned nothing yet, because the robot does that by itself.

### One change at a time

An engineer's test has a shape.

1. **Baseline.** Test the robot as it is and write the numbers down.
2. **A reason.** Say what you think is wrong and why, from something you saw.
3. **One change.** Change one thing only.
4. **Test again**, the whole ten runs, every column.
5. **Decide.** Keep the change if the numbers are better by more than the robot's own spread. Put it back if not.

Step 4 says every column for a reason. A change made to fix bumps on the way home can break the search without anyone noticing, if all you look at is bumps.

## Play with it

[![Robot yard simulation](../../../sims/robot-yard/preview.png)](../../../sims/robot-yard/index.html?mode=rescue)

Open the sim: [Robot yard](../../../sims/robot-yard/index.html?mode=rescue)

Your kept robot opens here. If you have none, the yard opens a finished balanced robot to test.

Try this:
1. Press **Test 10 runs**. Write down the count, the mean, the quickest and slowest time from the table, and the bumps. This is your baseline.
2. Test again without changing anything. See how far the mean and the bumps move.
3. Add the side rule from the worked example below. Leave the side sensors at 40°. Test.
4. Change only **Side sensors point** to 70°, and test. Then 20°, and test.
5. Choose the design you would send on a real rescue, and press **Keep my robot**. It keeps the program, the design and your last test.

## Worked example

**Baseline.** Home in 10 of 10, about 42 seconds, and usually between 30 and 45 bumps in ten runs.

**A reason.** All of the bumps happen at one spot: the end of the tall wall, clipped as the robot turns for home. The front sensor looks straight ahead and misses a corner that is off to one side. The side sensors might see it.

**One change.** A side rule, placed below the wall rule and above the seeking:

```python
        elif getObstacle("right") > 3500:
            move(0.5, 0.4)
        elif getObstacle("left") > 3500:
            move(0.5, -0.4)
```

Something close on the right: curve left. Something close on the left: curve right.

**Test again.** Then change where the sensors point, which is a second change, and so gets its own tests. Each robot below was tested 30 times, ten runs each.

| Robot | Home | Mean time | Bumps in ten runs | A usual test |
|---|---|---|---|---|
| no side rule, sensors at 40° | 10 of 10 | 38 to 47 s | 12 to 56 | 34 bumps |
| side rule, sensors at 20° | 10 of 10 | 42 to 55 s | 27 to 101 | 57 bumps |
| side rule, sensors at 40° | 10 of 10 | 40 to 45 s | 1 to 18 | 9 bumps |
| side rule, sensors at 70° | 10 of 10 | 40 to 48 s | 0 to 6 | 0 bumps |

**Decide.** With the sensors at 70° the worst test of thirty had 6 bumps. The unchanged robot never did better than 12. The two do not overlap at all, so the rule with that angle helped, and one test is enough to see it.

At 40° a usual test falls from 34 bumps to 9. The ranges overlap only near their ends, from 12 to 18, so two or three tests settle it.

At 20° the same rule makes the robot worse: a usual test has 57 bumps against 34. Sensors that point almost forward mostly see what the front sensor already sees, and the rule fires in the wrong places. But look at the ranges. They overlap from 27 to 56, so a single test of each could easily show the worse robot ahead. A difference this size needs several tests before you can call it.

Suppose you had added the rule and set the sensors to 20° in one step. The tests would have said "worse", and you would have thrown out a good rule because of a bad angle. Two changes at once give one answer, and you cannot tell which change it belongs to.

Now the times. The mean times of the four robots overlap almost completely, apart from the 20° robot being a few seconds slower. Time does not tell the 40° and 70° robots apart. Bumps do: about 9 in ten runs against about none. A robot that works near people or anything fragile would take 70°.

**The fast robot.** In [Design it](./01-design-it.md) the fast robot by the long way was predicted to reach the far room in 15.8 seconds, close behind balanced. Here is what four tests of the whole rescue said.

| Test | Home | Mean time of the runs that came home |
|---|---|---|
| A | 5 of 10 | 69.7 s |
| B | 9 of 10 | 77.3 s |
| C | 8 of 10 | 73.1 s |
| D | 6 of 10 | 116.8 s |

R6 asks for 8 of 10 runs that do everything. A run that didn't get home can't count, so tests A and D fail. B and C can pass only if their runs home also did R1 to R3 and R5. Nothing changed between the tests. Over all forty runs it came home 28 times, which is 7 in 10. A robot that sits near the line needs more runs before you can call it. A robot that scores 10 of 10 six times in a row does not.

The design that looked close on paper came home 7 times in 10, while the balanced robot came home every time. Paper told you where to start. The test told you what was true.

**With a real robot:** ten runs take an afternoon, so plan them. Put the robot down at the same mark each time, charge the battery first, and fill in the table as you go. A different start, or a tired battery that slows the motors, would mix a second change into your runs. Do not leave out the bad runs. They are the ones you learn from.

### Write it up

A robot nobody can check is a story. Finish with one page in your notebook that someone else could follow.

1. **The job:** the requirements R1 to R6.
2. **The design:** gearing and sensor angle, and what each choice cost.
3. **The test:** the count, the mean, the range and the bumps from your last ten runs.
4. **The changes:** each one, the reason for it, what the test said, and whether you kept it.
5. **Next:** the one thing you would try with another week.

## Your turn (faded example)

Ten runs of a robot gave these times home, in seconds: 50, 62, 48, 55, 51, 70, 49, 53, 52. One run did not come home. The runs that came home did everything else R6 asks.

```text
count: home in ____ of 10
mean of the runs that came home: ____ s
range: ____ to ____ s
Does it pass "at least 8 of 10"? ____
```

<details><summary>Answer</summary>

Home in 9 of 10. The nine times add up to 490, so the mean is about 54.4 s. The range is 48 to 70 s. It passes, since 9 is at least 8.

</details>

## Say why

Why isn't one better run proof that a change helped? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Runs vary by themselves.
- A change counts only if it beats that spread.

</details>

## Practice

1. Two robots both have a mean of 60 seconds. One has a range of 55 to 66 and the other 30 to 170. The limit is 180 seconds. Which would you send, and why?

<details><summary>Answer</summary>

The first. Its worst run is far inside the limit. The second came within 10 seconds of failing, so a slightly worse day would put it over.

</details>

2. Your baseline is 45 bumps in ten runs. After a change you get 41. Did the change help?

<details><summary>Answer</summary>

You cannot say. The same robot gave anything from 12 to 56 with no change, so 41 is inside its own spread. Test several more times, or look for a bigger effect.

</details>

3. You raise the driving speed and change the wall rule's threshold in one edit. The mean time falls by 9 seconds and one run in ten no longer comes home. What should you do next?

<details><summary>Answer</summary>

Put one of the two changes back and test again. With both in, you cannot tell which made it quicker and which made it fail.

</details>

4. A change cuts the bumps to zero. You look at the Bumps column, see ten zeros, and keep it. What did you forget to check?

<details><summary>Answer</summary>

The other columns. The change could have broken the signal or the trip home. Read Far room, Signal, Home, Time and False alarms every time.

</details>

5. A robot comes home in 8 of 10 in its first test. Has it met "at least 8 of 10"?

<details><summary>Answer</summary>

It passed this test, but it sits right on the line, and the next ten could give 6 or 9. Test again several times before trusting it.

</details>

## Check yourself

1. Which three numbers sum up a ten-run test?
2. Why test the unchanged robot twice before changing anything?
3. What goes wrong when two things are changed between tests?

<details><summary>Answer</summary>

1. The count of runs that passed, the mean time, and the range from quickest to slowest.
2. To learn how far its numbers move by themselves, so you can tell a real change from that.
3. The test gives one result and you cannot tell which change caused it.

</details>

## Try it outside the lesson

**One thing to do today:** toss a balled-up piece of paper into a bin 10 times from the same spot, and write down how many go in.

**Worth keeping:** one run shows that something can happen, and many runs show how often.

## Where this goes next

You have finished the course. The same loop of requirements, a design with a cost, stages, and tests is how robots, bridges and apps get built. Take your kept robot to a new yard of your own: move the lamp, or ask what a wider gravel strip would do to your design.

## Sources and credits

The yard, the job, the programs, the numbers and the problems are original. The command names and their meanings follow the Myro library and its textbook, listed above. See [Credits](../../../credits.md).
