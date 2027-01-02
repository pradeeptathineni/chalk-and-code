---
id: physics.land-it.test-it
title: "Test it, and say how sure"
summary: "Let the ball fall twenty times, judge your prediction against the scatter, and find out why a shortcut through energy lands long."
level: 3
tags: [physics, project, error, energy, rolling]
track: physics
unit: land-it
prerequisites: [physics.land-it.predict-the-landing, physics.energy.roller-coasters, physics.energy.kinds-and-changes, physics.measuring.how-sure]
sims: [table-launch]
sources: []
audience: ["grades 6–8 and up"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - judge a prediction against the scatter of real results
> - say what "right" means for a claim with a doubt on it
> - explain why a rolling ball leaves a ramp slower than its height suggests

## From earlier lessons

- From [Predict the landing](./02-predict-the-landing.md), unit 9: the height sets how long the fall lasts, and the speed sets how far the ball gets in that time.
- From [Roller coasters: height and speed](../03-energy/02-roller-coasters.md), unit 6: without a motor or a push, nothing climbs higher than where it started from rest.
- From [Energy changing form](../03-energy/01-kinds-and-changes.md), unit 6: energy is never used up; it moves or changes form.
- From [How sure are you?](../06-measuring/03-how-sure.md), unit 1: a measurement says how much when it also says how far off it could be.

Five landings fall between 52 and 56 cm. Is a guess of 54 cm inside the scatter?

<details><summary>Answer</summary>

Yes.

</details>

## Start here

First, one from daily life. You toss a rolled-up sock at the same basket ten times. Does it land in exactly the same spot each time?

<details><summary>Answer</summary>

No. You already know this one.

</details>

The cup is down. Your notebook says where the ball will land and how far off you might be.

Before you let go: if the ball lands 0.4 cm from your number, were you right? What about 2 cm? What about 2 cm on the first run and 0.3 cm on the second?

You need a rule for "right" before the first landing, not after. Otherwise any result can be argued into a success.

## The common wrong idea

"If the ball misses the middle of the cup, the physics was wrong."

It feels right because a prediction looks like a promise.

But the ball doesn't land in one place. Let it go twenty times from the same mark and it lands in twenty slightly different places, because your fingers never release it quite the same way. A prediction can't be closer than the ball is to itself. The fair question is whether your number sits inside the scatter.

## The idea

Let the ball fall many times. The landings have an **average** and a **spread**.

- About two landings in three fall within one spread of the average.
- Nearly all fall within two spreads.

This holds when most results bunch near the average and fewer land farther out on either side, as these do.

So here is the rule, set in advance: **the prediction holds if it sits within two spreads of the average landing.** If it sits farther out than that, something in the thinking was wrong, and the interesting work is finding what.

A miss you can explain teaches more than a hit.

## Play with it

[![Table launch simulation](../../../sims/table-launch/preview.png)](../../../sims/table-launch/index.html)

Open the sim: [Table launch](../../../sims/table-launch/index.html)

1. Check the cup is on your prediction. Untick **Catch the ball at the edge**.
2. Press **Let go**. Watch the whole flight.
3. Press **Let go 10 times**, twice. Read the average landing and its spread.
4. Is your prediction within two spreads of the average? Write the verdict.
5. Press **Keep this experiment**.

Now a second prediction, by a shortcut. In [Roller coasters](../03-energy/02-roller-coasters.md) you found a speed from a height alone: all the height energy becomes motion energy, so $v = \sqrt{2 g h}$. No gates, no timing.

6. Tick the catch again. Work out the speed from the release height by that rule, then the reach. Move the cup there.
7. Untick the catch and press **Let go 10 times**. What happened?
8. Choose **Ice block, sliding** and repeat steps 6 and 7 for the block. What happened this time?

## Worked example

Twenty landings average 66.5 cm with a spread of 0.9 cm. The prediction was 66.7 cm.

1. Two spreads: $2 \times 0.9 = 1.8$ cm.
2. The fair range runs from $66.5 - 1.8 = 64.7$ cm to $66.5 + 1.8 = 68.3$ cm.
3. 66.7 cm is inside it. **The prediction holds.**

Now the shortcut, for the same 20 cm release:

1. $2 \times 9.81 \times 0.20 \approx 3.92$
2. $v = \sqrt{3.92} \approx 1.98$ m/s
3. Reach $= 1.98 \times 0.404 \approx 0.800$ m, which is 80.0 cm.

The ball lands at 66.5 cm. The shortcut is 13.5 cm long, fifteen spreads out. That isn't scatter. Something real is missing.

**What is missing.** The block slides, and nearly all its height energy becomes speed. Its shortcut prediction lands within a centimeter or two. The ball *rolls*. As it speeds up it also has to spin up, and spinning takes energy. For a solid ball, two parts in seven of the energy go into the spin, leaving five in seven for travel:

$$v = \sqrt{\tfrac{5}{7} \times 2 g h} = \sqrt{\tfrac{5}{7} \times 3.92} \approx 1.67 \text{ m/s}$$

That gives a reach of $1.67 \times 0.404 \approx 0.675$ m. Much closer. The last centimeter is the track taking a little energy as heat.

The energy rule wasn't wrong. It was applied to a ball as if it were a block.

## Your turn (faded example)

A hollow ball keeps even more of its energy in spin, because its mass is farther from its center and has to move faster as it turns. The share is two parts in five, leaving three in five for travel. Release height 20 cm, so $2 g h \approx 3.92$.

1. $v = \sqrt{\tfrac{3}{5} \times 3.92} = \sqrt{\square} \approx \square$ m/s
2. Reach $= \square \times 0.404 \approx \square$ m

Then choose **Hollow ball** and test it.

<details><summary>Answer</summary>

$\tfrac{3}{5} \times 3.92 \approx 2.35$, and the square root is about 1.53 m/s. Reach $= 1.53 \times 0.404 \approx 0.618$ m, about 62 cm. The simulation's hollow ball lands a little short of that, because the track still takes its share.

</details>

## Say why

Why judge a prediction against the scatter and not against one landing? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Landings differ even when nothing is changed.
- A miss far outside that spread means a cause was left out.

</details>

## Practice

1. Landings average 47.0 cm with a spread of 0.7 cm. Three people predicted 47.9, 45.2, and 48.6 cm. Whose predictions hold?

<details><summary>Answer</summary>

Two spreads is 1.4 cm, so the fair range is 45.6 to 48.4 cm. Only 47.9 cm holds. The other two are outside it.

</details>

2. Your prediction holds, but only 12 of 20 landings went in the cup. Did the physics fail?

<details><summary>Answer</summary>

No. The cup reaches 4 cm either side of its middle, and the ball's own scatter decides how many fall inside that. A steadier release would put more in. The prediction is about where the middle of the scatter is.

</details>

3. A solid ball and a hollow ball of the same size roll down the same ramp together. Which reaches the bottom first, and does their mass matter?

<details><summary>Answer</summary>

The solid ball. Less of its energy goes into spin, so more goes into speed. Mass doesn't matter: it multiplies every kind of energy by the same factor and cancels.

</details>

4. Measuring the speed with gates gave a prediction that held. Working it out from the height gave one that missed. What does that say about measuring against assuming?

<details><summary>Answer</summary>

The gates measured the speed the ball really had, spin, heat, and all. The shortcut assumed where the energy went. A measurement carries the things you forgot to think of.

</details>

## Check yourself

1. When does a prediction "hold"?
2. Why did the shortcut work for the block and miss for the ball?
3. What does a miss far outside the scatter tell you?

<details><summary>Answer</summary>

1. When it sits within two spreads of the average result.
2. The block slides, so its height energy becomes speed. The ball rolls, so part becomes spin.
3. That something real was left out of the thinking, not that you were unlucky.

</details>

## Try it outside the lesson

**Finish the project:**

Write one page in your notebook that someone who wasn't there could check:

- the setup: what rolled, from how high, off a table how high
- the measurement: your gate times, their average, and the speed with its doubt
- the claim: where you said it would land, and how sure you were, written before the test
- the test: how many runs, the average landing, and the spread
- the verdict: held, or missed, by the two-spreads rule
- one thing that surprised you

Press **Keep this experiment** once more, then add the kept entry to your portfolio. It opens with your setup in it, ready to run again.

**One thing to do today:** toss a rolled-up sock at the same spot on the floor ten times and look at how the landings scatter.

**Worth keeping:** decide what counts as right before you test, and judge your prediction against the scatter.

## Where this goes next

- Do it for real. The [unit page](./index.md) lists what you need.
- Change one thing and predict again: a higher table, a steeper ramp, a different ball.

## Sources and credits

The activities, problems, and worked numbers are original to this lesson. See [Credits](../../../credits.md) for licenses.
