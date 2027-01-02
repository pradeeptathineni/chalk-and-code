---
id: physics.motion.frame-by-frame
title: "Frame by frame: measuring motion from a picture"
summary: "Mark a strobe photograph, build a table of time and position, and read speed and acceleration off the slopes, the way video analysis and a motion sensor do."
level: 2
tags: [physics, kinematics, measurement, video analysis, motion sensor, graphs, spreadsheet]
track: physics
unit: motion
prerequisites: [physics.motion.how-fast, physics.motion.speeding-up, physics.measuring.how-sure]
sims: [frame-by-frame, sheet]
sources: []
audience: ["grades 6–8 and up"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - turn a strobe picture or a video into a table of time and position
> - find speed from the slope of position against time, and acceleration from the slope of speed against time
> - explain how a motion sensor measures distance with sound, and why small marking errors make big speed errors

## From earlier lessons

- From [How fast? Speed, velocity and the slope of a position graph](./02-how-fast.md), unit 2: velocity is the change in position divided by the time it took, and its sign says which way.
- From [Speeding up: acceleration and the constant-acceleration equations](./03-speeding-up.md), unit 2: acceleration is how fast velocity changes, not how fast something is going.
- From [How sure are you?](../06-measuring/03-how-sure.md), unit 1: a measurement says how much when it also says how far off it could be.

Something moves 6 cm in 2 seconds. What is its velocity?

<details><summary>Answer</summary>

3 cm each second, in the direction it moved.

</details>

## Start here

First, one from daily life. Two people leave the same door at the same time. A minute later one is much farther down the street. Who walked faster?

<details><summary>Answer</summary>

The one who is farther down the street. You already know this one. Here the same idea reads a photograph.

</details>

A camera's shutter is held open in a dark room. A lamp flashes four times a second while something moves across the picture. You get one photograph with the thing in it many times over.

In one such picture the images are crowded together on the left and spread far apart on the right.

Where was it moving fastest? Decide, and say why, before you read on.

## The common wrong idea

"Where there are lots of images, there is lots of motion."

A crowded patch looks busy, and busy looks fast.

But the lamp flashes at a steady beat. Every gap between two images took the same time. A small gap means the thing covered little ground in that time: it was slow there. A wide gap means it was fast. In the picture above it moved fastest on the right. If it travelled from left to right, it sped up.

## The idea

A strobe picture is a table waiting to be written down.

- **Time** comes from counting flashes. With 4 flashes a second, each gap is 0.25 s.
- **Position** comes from a ruler in the picture.

From two rows you get a speed:

$$\text{speed} = \frac{\text{change in position}}{\text{change in time}}$$

That is a slope. Plot position against time and the steepness of the line through your points **is** the speed. A straight line means one steady speed. A line that bends upward means speeding up.

Take it one step further. Work out the speed between each pair of neighboring marks and plot those against time. The slope of **that** graph is the acceleration, as you saw in [Speeding up](./03-speeding-up.md).

**Video analysis** is the same thing with more frames. A phone films 30 or 60 pictures a second. Software shows them one at a time, you click the ball in each, and it builds the table. Sports coaches, crash investigators, and physicists all use it.

**A motion sensor** skips the picture. It sends out a click of sound too high to hear and times the echo. Sound travels about 343 m/s in a room, and the click goes out and back, so:

$$\text{distance} = \frac{343 \times \text{echo time}}{2}$$

It does this dozens of times a second and hands you the table directly. Bats find moths the same way.

**Every mark has an error.** If your click is off by a few millimeters, the position is off by a few millimeters, which is small. But speed comes from the *difference* of two positions divided by a short time, and that turns a small error into a large one. You met spread in [How sure are you?](../06-measuring/03-how-sure.md). Here you will see it grow.

## Play with it

[![Frame by frame simulation](../../../sims/frame-by-frame/preview.png)](../../../sims/frame-by-frame/index.html)

Open the sim: [Frame by frame](../../../sims/frame-by-frame/index.html)

1. The picture opens on **A rolling ball**. Mark every image, by tapping the middle of each or by pressing **Mark the next image**. Look at the spacing before you look at any numbers. What kind of motion is it?
2. Pick two rows of your table that are far apart. Work out the speed from them by hand. Then tick **Best straight lines** and read the slope of position against time. How close were you?
3. Choose **A cart being pulled** and mark it. The first few images overlap, as they do in real strobe pictures: do your best. Tick **Speeds between marks**. What shape do the speed points make? Read the slope of speed against time. What is that number called?
4. Look at the position graph for the cart with the best line on it. Does a straight line suit those points? What does that tell you?
5. Choose **A sliding block**. Before you mark anything, sketch what you expect the speed graph to look like. Then mark it and check. At about what time would the speed line reach zero?
6. Press **Clear the marks** and mark the block again by tapping, this time a little carelessly. Compare the position graph with the speed graph. Which one shows your carelessness more?
7. Tick **Motion sensor**. The table fills by itself. Check one row: the table gives the echo time in milliseconds, so divide it by 1000 to get seconds, then multiply by 343 and halve it.

To go further, open the [Spreadsheet](../../../sims/sheet/index.html) and press **Empty sheet**. Type your times into column A and positions into column B. In C3 type `=(B3-B2)/(A3-A2)` and press **Fill down**. Column C is your speed column, made by one formula.

## Worked example

A toy car is photographed with a lamp flashing 10 times a second. Against the ruler, its images are at 0.050 m, 0.092 m, 0.134 m, 0.176 m, and 0.218 m.

1. Each gap takes $1 \div 10 = 0.1$ s.
2. First gap: $0.092 - 0.050 = 0.042$ m. Speed: $0.042 \div 0.1 = 0.42$ m/s.
3. Every other gap is also 0.042 m, so the speed is a steady 0.42 m/s.
4. Check with the two end rows: $(0.218 - 0.050) \div 0.4 = 0.42$ m/s. Using rows far apart is safer, because the same marking error is spread over a longer time.

Now a marble let go on a slope, same lamp. Images at 0.000 m, 0.010 m, 0.040 m, 0.090 m, and 0.160 m.

1. Gaps: 0.010, 0.030, 0.050, 0.070 m.
2. Speeds: 0.10, 0.30, 0.50, 0.70 m/s.
3. The speed rises by 0.20 m/s every 0.1 s. Acceleration: $0.20 \div 0.1 = 2.0$ m/s per second.

## Your turn (faded example)

A lamp flashes 5 times a second. A puck's images are at 0.10 m, 0.34 m, and 0.58 m.

1. Time for each gap: $1 \div 5 = \square$ s
2. First gap: $0.34 - 0.10 = \square$ m, so the speed is $\square \div \square = \square$ m/s
3. Second gap: $\square$ m, so the speed is $\square$ m/s
4. The puck is moving at a $\square$ speed.

<details><summary>Answer</summary>

Each gap takes 0.2 s. Both gaps are 0.24 m, so both speeds are $0.24 \div 0.2 = 1.2$ m/s. The puck moves at a steady speed.

</details>

## Say why

With a steady flash, what do the gaps between positions tell you? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The time between flashes is the same, so a wider gap means a higher speed.
- A change in the gaps from one to the next means it is accelerating.

</details>

## Practice

1. A lamp flashes 20 times a second. A rolling ball's images are evenly spaced, 3 cm apart. How fast is it rolling?

<details><summary>Answer</summary>

Each gap takes $1 \div 20 = 0.05$ s. Speed: $0.03 \div 0.05 = 0.6$ m/s.

</details>

2. A cart is marked every 0.5 s at 0.20 m, 0.45 m, 0.80 m, and 1.25 m. Find its acceleration.

<details><summary>Answer</summary>

Gaps: 0.25, 0.35, 0.45 m. Speeds: 0.5, 0.7, 0.9 m/s. The speed rises by 0.2 m/s every 0.5 s, so the acceleration is $0.2 \div 0.5 = 0.4$ m/s per second.

</details>

3. A motion sensor's click comes back after 4.0 ms. How far away is the wall?

<details><summary>Answer</summary>

$343 \times 0.004 \div 2 = 0.686$ m. Halving matters: the sound went there and back.

</details>

4. You mark one image 1 cm away from where it really is. By how much is the speed for that gap wrong if the flashes are 0.25 s apart? What if they are 0.05 s apart?

<details><summary>Answer</summary>

$0.01 \div 0.25 = 0.04$ m/s, and $0.01 \div 0.05 = 0.2$ m/s. Flashing faster gives more rows, but each speed is worse, because the same slip is divided by a smaller time.

</details>

5. A position graph is a straight line from 0.3 m at 0 s to 2.3 m at 4 s. What is the speed, and what does the 0.3 m tell you?

<details><summary>Answer</summary>

Slope: $(2.3 - 0.3) \div 4 = 0.5$ m/s. The 0.3 m is where the thing was when the clock started.

</details>

## Check yourself

1. In a strobe picture, what does a wide gap between two images mean?
2. Which graph's slope is the speed? Which graph's slope is the acceleration?
3. Why does a motion sensor halve the distance the sound traveled?

<details><summary>Answer</summary>

1. The thing was moving fast there: it covered more ground in the same time.
2. Position against time gives speed. Speed against time gives acceleration.
3. The sound went out to the thing and back again, so it covered the distance twice.

</details>

## Try it outside the lesson

**Keep this:** Copy one of your tables into your notebook, with the slope you read from it and one sentence on what the motion was. In the final unit you will measure a real launch speed, and this is the method.

**One thing to do today:** clear a path, then walk it while someone claps a steady beat, one step per clap, first with short steps and then with long ones, and say which was faster.

**Worth keeping:** with a steady beat, a wider gap between positions means a higher speed.

## Where this goes next

- [Pushes, pulls and balance](../02-pushes-and-pulls/01-forces-and-balance.md), for what makes the cart speed up and the block slow down
- [Measure the launch](../09-land-it/01-measure-the-launch.md), where a speed you measure decides where a ball lands

## Sources and credits

The activities, problems, and worked numbers are original to this lesson. See [Credits](../../../credits.md) for licenses.
