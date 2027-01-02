---
id: math.build-a-park.test-a-prediction
title: "Test a prediction"
summary: "Predict how long a walk through your park takes from timing data, then test it and report the miss."
level: 3
tags: [math, project, data, line-of-fit, prediction, rates]
track: math
unit: build-a-park
prerequisites: [math.data-and-chance.scatter-plots-and-lines-of-fit, math.data-and-chance.median-spread-and-box-plots, math.graphs-and-functions.lines-through-zero, math.ratios-and-rates.unit-rates-and-speed]
sims: [park-planner]
sources: []
audience: ["grades 6-8"]
defaultView: learn
---

> **After this lesson you can:**
> - turn timing data into a rate with a line of fit
> - make a prediction, write it down, and then test it
> - report a result honestly: what you predicted, what happened, and how far off you were

## From earlier lessons

- From [Scatter plots and lines of fit](../09-data-and-chance/05-scatter-plots-and-lines-of-fit.md), unit 11: a line of fit predicts one measurement from another, give or take the usual miss.
- From [Spread, quartiles, and box plots](../09-data-and-chance/04-median-spread-and-box-plots.md), unit 11: ask where the middle is and how spread out the values are.
- From [Lines through zero: proportional graphs](../08-graphs-and-functions/07-lines-through-zero.md), unit 8: proportional means a straight line through zero.
- From [Unit rates and speed](../05-ratios-and-rates/02-unit-rates-and-speed.md), unit 6: find the amount for 1, then compare.

20 meters takes 16 seconds. How long does 1 meter take?

<details><summary>Answer</summary>

0.8 seconds.

</details>

## Start here

Your walk to a shop took 5 minutes yesterday and 5 minutes the day before. About how long do you expect it to take today?

<details><summary>Answer</summary>

About 5 minutes. You already know this one: you used past timings to say what happens next.

</details>

The town wants a sign at the gate: "Loop walk: about ___ minutes."

How would you find the number to put on it? Write down your method before reading on.

If your method was "walk it and time it," good. Now: you walk it in 95 seconds. Your friend takes 120. Whose number goes on the sign?

## The common wrong idea

"A good prediction is one that comes out exactly right." So when the test comes out 6 seconds off, people either call the prediction a failure or quietly change it afterward to match.

Measurements wobble. Walkers differ, and a thumb on a stopwatch is never perfectly on time. A good prediction is one made **before** the test, with an honest "give or take," and a result that lands inside it. Changing a prediction after seeing the answer isn't predicting.

## The idea

A prediction is tested only when you write it down first, with a give or take, and then measure.

**Time is distance times a rate.** If walking takes about 0.7 seconds for each meter:

$$\text{time} = 0.7 \times \text{distance}$$

That's a line through the origin, since no distance takes no time. The slope is the rate, in seconds per meter.

**You don't know the rate. Measure it.** Time several walkers over several distances and plot each as a dot: distance along, time up. The dots make a rising cloud.

**Fit a line through the origin.** Tilt it until it runs through the middle of the cloud. Its slope is your best estimate of seconds per meter.

**The typical miss** is how far the dots sit from the line, on average. A slow walker is slow the whole way, so misses grow with distance: 3 seconds off over 40 m is a bad miss, and 3 seconds off over 300 m is a good one. So state it as a share: seconds missed in every 100 seconds predicted.

**Your give or take is twice the typical miss.** The typical miss is an average, so about half of all walks miss by more than it. Double it, and most walks land inside.

**Predict, then test.** Measure the route's length on the plan, multiply by your slope, and write the prediction down with its give or take. Only then walk it.

**Report three numbers:** predicted, measured, and the difference. If the measured time is inside your give or take, the prediction held. If it's well outside, something in the method needs another look, and saying so is part of the job. One walk just outside isn't proof of a mistake: now and then an honest walk lands there.

## Play with it

[![Park planner, testing](../../../sims/park-planner/preview.png)](../../../sims/park-planner/index.html?step=test)

Open the sim: [Park planner: test](../../../sims/park-planner/index.html?step=test)

1. Choose **3. Test**. Tap corners of squares to draw a walking route through your park, or use the route around the fence line. Read its length.
2. Press **Time 5 walkers**. Five dots appear. Press it twice more. What shape is the cloud?
3. Set **Your line** so it runs through the middle of the dots. Read your seconds per meter.
4. Read **Typical miss** and the prediction for your route. Write the prediction down with its give or take.
5. Press **Walk the route**. Compare measured with predicted.
6. Turn on **Show the best-fit line**. How close was your slope?
7. Walk the route five times. Do the times agree with each other? What are their median and range?

## Worked example

**Timing data gives these (distance in m, time in s) pairs: (40, 30), (60, 41), (100, 72), (120, 80), (150, 108). A line through the origin with slope 0.7 looks right. Predict the time for a 220 m loop, and judge a measured time of 161 s.**

1. Check the line against the dots. It predicts 28, 42, 70, 84, and 105. The misses are 2, 1, 2, 4, and 3.
2. Typical miss, as a share. The misses add up to 12 seconds, out of $28 + 42 + 70 + 84 + 105 = 329$ seconds predicted. $12 \div 329 \approx 0.04$, so about 4 seconds in every 100.
3. Prediction: $0.7 \times 220 = 154$ seconds, about 2 and a half minutes.
4. Give or take. A typical miss on 154 seconds is $154 \times 0.04 = 6.16$, about 6 seconds. Twice that is 12, so expect between 142 and 166 seconds.
5. Measured: 161. Difference: 7 seconds, inside the give or take. The prediction held.
6. One caution for the report: 220 m is beyond the longest timed distance of 150 m, so the line was stretched past its data. Timing some longer walks would make the next prediction safer.

For the sign, "about 3 minutes" is honest. "154 seconds" would claim more than anyone knows.

## Your turn (faded example)

**Your slope is 0.75 seconds per meter with a typical miss of 5 seconds in every 100. Your route is 160 m.**

1. Prediction: $0.75 \times \square = \square$ seconds.
2. A typical miss on that time: $\square$ seconds. Give or take, twice that: $\square$ seconds.
3. So expect from $\square$ to $\square$ seconds.
4. The walk takes 129 seconds. The difference is $\square$ seconds.
5. Did the prediction hold? $\square$.

<details><summary>Answer</summary>

$0.75 \times 160 = 120$ seconds. A typical miss is 5 in every 100, so 6 seconds here, and the give or take is 12: from 108 to 132. The difference is 9 seconds. That is more than the typical miss, as about half of walks are, and still inside the give or take. The prediction held.

</details>

## Say why

Why write the prediction and its give or take before you measure? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- After seeing the result it is easy to say any number was close.
- Written first, the result can show you were wrong, which makes it a test.

</details>

## Practice

**1.** A walker covers 90 m in 60 s. What is the rate in seconds per meter? In meters per second?

<details><summary>Answer</summary>

$60 \div 90 \approx 0.67$ seconds per meter. $90 \div 60 = 1.5$ meters per second.

</details>

**2.** At 0.7 seconds per meter, how long does a 300 m loop take? Give it in minutes.

<details><summary>Answer</summary>

210 seconds, which is 3.5 minutes.

</details>

**3.** A route on a plan goes 10 squares right, 6 up, 10 left, and 6 down, at 2 m per square. How long is it?

<details><summary>Answer</summary>

32 squares, so 64 m.

</details>

**4.** A diagonal step goes 3 squares across and 4 up at 2 m per square. How long is it? (You'll need a theorem from the geometry unit.)

<details><summary>Answer</summary>

$\sqrt{3^2 + 4^2} = 5$ squares, so 10 m.

</details>

**5.** Five walks of the same route take 148, 152, 155, 149, and 171 seconds. Find the median and the mean. Which would you put on the sign, and what might explain the 171?

<details><summary>Answer</summary>

Median 152. Mean $775 \div 5 = 155$. The median: one slow walk pulled the mean up. Perhaps that walker stopped, or the stopwatch was started early.

</details>

**6.** Someone predicts 140 s, give or take 14, measures 163 s, then changes their slope so the prediction reads 163 s and reports "exactly right." What's wrong with that, and what should the report say?

<details><summary>Answer</summary>

The prediction was changed after the test, so it tested nothing. The report should say: predicted 140, measured 163, off by 23, which is outside the give or take of 14, so the rate or the route length needs checking.

</details>

### The project, stage 3

1. Draw the walk you'd want on the gate sign: through the park, on the path where you can.
2. Collect at least 15 timings.
3. Fit your line and write down your seconds per meter and typical miss.
4. Write your prediction for the route, with its give or take, **before** you walk it.
5. Walk it five times. Record all five.

Press **Keep this park** one last time, and **Save a picture of the plan** for your page.

Then write one page, in your notebook, that a town council could read:

- a picture of your park, with its scale
- the bill and the budget
- your prediction, your five results, and how far off you were
- the words for the gate sign
- one thing you'd change if you did it again

That page, with the park itself, is the finished project. Show it to someone and let them try to find a mistake.

## Check yourself

1. What does the slope of your line mean?
2. Why must the prediction be written down before the test?
3. What three numbers does an honest report give?

<details><summary>Answer</summary>

1. The seconds it takes, on average, to walk one meter.
2. So it can be wrong. A prediction adjusted after the result is known hasn't been tested.
3. What was predicted, what was measured, and the difference between them.

</details>

## Try it outside the lesson

**One thing to do today:** Before a short walk or a chore, write down how many minutes you think it will take. Time it, and write the difference.

**Worth keeping:** Write the prediction down before you test it.

## Where this goes next

You've finished the course. Some places to take it:

- Measure a real space, a room, a garden, or a schoolyard, and plan it the same way.
- Time yourself walking real distances and see whether 0.7 seconds per meter is true for you.
- [Physics: Motion](../../physics/01-motion/index.md) picks up distance, time, and rate from here.

## Sources and credits

The timings are made by the simulation, not taken from real walkers. See [Credits](../../../credits.md).
