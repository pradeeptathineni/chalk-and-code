---
id: math.geometry.similar-shapes-and-scale
title: "Similar shapes and scale drawings"
summary: "Enlarge a shape by a scale factor, read a scale drawing, and know what happens to lengths and to areas."
level: 3
tags: [math, geometry, similarity, scale, tools]
track: math
unit: geometry
prerequisites: [math.geometry.moving-and-turning-shapes, math.ratios-and-rates.recipes-and-maps]
sims: [shape-moves]
sources: []
audience: ["grades 7–8"]
defaultView: learn
---

> **After this lesson you can:**
> - enlarge or shrink a shape by a scale factor and find a missing side in similar shapes
> - turn a length on a scale drawing into a real length, and back
> - say what a scale factor does to an area

## Start here

You make a bigger print of a photo of a friend, without squashing it or pulling it out of shape. Does the face keep the same shape?

<details><summary>Answer</summary>

Yes. You already know this one: a bigger copy made this way is the same shape at a larger size.

</details>

A floor plan is drawn so that 1 cm on paper stands for 2 m of real floor. On the plan, a bedroom is a rectangle 2 cm by 1.5 cm.

How big is the real room? And here is the one that catches people: how many times larger is the real room's **area** than the drawing's?

## The common wrong idea

"If every length is doubled, the area is doubled too." People believe it because one number went in, so one number should come out.

Doubling stretches the shape in **two** directions. A 1 by 1 square becomes 2 by 2, which holds four of the original. The number that every length is multiplied by is called the **scale factor**. Areas go up by the scale factor **squared**.

## The idea

Enlarging a shape multiplies every length by the same number.

**Enlargement.** An enlargement from the origin multiplies both coordinates of every point by the same number $k$, the **scale factor**:

$$(x, y) \to (kx, ky)$$

If $k$ is more than 1 the shape grows. Between 0 and 1 it shrinks. (The proper name for this move is a dilation.)

**What it keeps and what it changes.**

- Every **angle** stays the same.
- Every **length** is multiplied by $k$.
- The **area** is multiplied by $k^2$.

Two shapes are **similar** when one can be carried onto the other by an enlargement together with slides, flips, and turns. Similar shapes have the same angles, and their matching sides are in the same ratio. That ratio is how you find a missing side.

**Scale drawings.** A map, a floor plan, or a model is a shape similar to the real thing. The **scale** says what one unit on paper stands for.

- "1 cm stands for 2 m" means: multiply a paper length in centimeters by 2 to get meters.
- Written as a ratio with the same units, that is 1 : 200, because 2 m is 200 cm.

**The scale ruler as a tool.** Architects use a ruler printed with several scales, so that they can read real meters straight off the paper. You can make one: mark a strip of card every centimeter, and number the marks 0, 2, 4, 6, ... for a "1 cm to 2 m" plan. Then you measure the drawing and read the real length, with no multiplying.

**Areas on a scale drawing.** At 1 cm to 2 m, one square centimeter of paper stands for $2 \times 2 = 4$ square meters. Convert the lengths first, then multiply.

Now the bedroom from the start. It is 4 m by 3 m, so 12 m². And 2 m is 200 cm, so the scale factor is 200: every real length is 200 times its drawn length. The real area is $200 \times 200 = 40{,}000$ times the drawing's.

## Play with it

[![Move a shape simulation](../../../sims/shape-moves/preview.png)](../../../sims/shape-moves/index.html?mode=enlarge)

Open the sim: [Move a shape](../../../sims/shape-moves/index.html?mode=enlarge)

Try this:
1. Set **Enlarge by** to 2 and predict where corner A, at $(1, 1)$, lands. Press **Enlarge about O**. What happened to side AB and to the area?
2. Press **Start over** and enlarge by 0.5. Is the image still the same shape?
3. Enlarge by 2, then slide and flip the image. The readout still says "similar". Why doesn't moving it afterwards matter?

## Worked example

Two triangles are similar. The small one has sides 3 cm, 4 cm, and 5 cm. The large one's shortest side is 7.5 cm. Find its other sides and compare the areas.

1. Scale factor: matching sides are 3 and 7.5, so $k = 7.5 \div 3 = 2.5$.
2. Other sides: $4 \times 2.5 = 10$ cm and $5 \times 2.5 = 12.5$ cm.
3. The small triangle is right-angled (3, 4, 5), so its area is $\tfrac{1}{2} \times 3 \times 4 = 6$ cm². The large one: $\tfrac{1}{2} \times 7.5 \times 10 = 37.5$ cm².
4. Check with the rule: $k^2 = 2.5 \times 2.5 = 6.25$, and $6 \times 6.25 = 37.5$. It matches.

## Your turn (faded example)

On a plan with the scale 1 cm to 5 m, a garden is 4 cm by 3 cm. Find the real garden's sides and area.

1. Real length: $4 \times \square = \square$ m. Real width: $3 \times \square = \square$ m.
2. Real area: $\square \times \square = \square$ m².
3. Check: the paper area is $\square$ cm², and each square centimeter stands for $\square$ m². $\square \times \square = \square$ m².

<details><summary>Answer</summary>

20 m by 15 m, so 300 m². Check: the paper area is 12 cm², each standing for $5 \times 5 = 25$ m², and $12 \times 25 = 300$.

</details>

## Practice

1. Enlarge the point $(3, -2)$ from the origin by a scale factor of 4.

<details><summary>Answer</summary>

$(12, -8)$.

</details>

2. A photo 10 cm wide and 15 cm tall is enlarged so that it is 25 cm wide. How tall is it?

<details><summary>Answer</summary>

$k = 25 \div 10 = 2.5$, so the height is $15 \times 2.5 = 37.5$ cm.

</details>

3. A map has the scale 1 : 50,000. Two towns are 6 cm apart on the map. How far apart are they really, in kilometers?

<details><summary>Answer</summary>

$6 \times 50{,}000 = 300{,}000$ cm, which is 3,000 m, or 3 km.

</details>

4. A model car is built at 1 : 20. The real car is 4.2 m long. How long is the model?

<details><summary>Answer</summary>

$4.2 \div 20 = 0.21$ m, which is 21 cm.

</details>

5. A square logo is enlarged by a scale factor of 3 for a poster. The small logo used 2 ml of ink. About how much will the large one use?

<details><summary>Answer</summary>

Ink covers area, and the area is multiplied by $3^2 = 9$: about 18 ml.

</details>

6. A tree casts a shadow 12 m long. At the same moment a 2 m pole casts a shadow 3 m long. How tall is the tree?

<details><summary>Answer</summary>

The sun's rays make similar triangles. Height to shadow is $2 : 3$ for the pole, so the tree is $12 \times \tfrac{2}{3} = 8$ m tall.

</details>

## Check yourself

1. In similar shapes, what stays the same and what changes?
2. A scale factor of 5 multiplies area by how much?
3. What does the scale 1 : 100 mean?

<details><summary>Answer</summary>

1. The angles stay the same. Every length is multiplied by the same scale factor.
2. By 25.
3. One unit on the drawing stands for 100 of the same unit in real life: 1 cm for 1 m.

</details>

## Try it outside the lesson

**One thing to do today:** Pick a small rectangle, such as a postcard. Measure its sides, double both, and work out how many times the area grows.

**Worth keeping:** Lengths are multiplied by the scale factor, and areas by the scale factor squared.

## Where this goes next

- [Draw it to scale](../12-build-a-park/01-draw-it-to-scale.md): the start of the park project.
- [Slope and lines](../08-graphs-and-functions/03-slope-and-lines.md): similar triangles are why a line has one slope.

## Sources and credits

The examples are invented. See [Credits](../../../credits.md).
