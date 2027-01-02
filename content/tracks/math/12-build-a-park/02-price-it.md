---
id: math.build-a-park.price-it
title: "Price it"
summary: "Turn a park plan into a bill, find what drives the cost, and change the plan until it fits the budget."
level: 3
tags: [math, project, budget, area, spreadsheets, inequalities]
track: math
unit: build-a-park
prerequisites: [math.build-a-park.draw-it-to-scale, math.graphs-and-functions.spreadsheets, math.geometry.circles-and-pi, math.expressions-and-equations.inequalities]
sims: [park-planner, sheet]
sources: []
audience: ["grades 6-8"]
defaultView: learn
---

> **After this lesson you can:**
> - price each part of a plan by its area, its edge, or its count
> - find which parts drive a bill and cut it with the least loss
> - show that a plan meets a budget, written as an inequality

## From earlier lessons

- From [Draw it to scale](./01-draw-it-to-scale.md), unit 12: lengths multiply by the scale once, and areas twice.
- From [A spreadsheet does the arithmetic](../08-graphs-and-functions/04-spreadsheets.md), unit 8: a formula says where a number comes from.
- From [Circles and pi](../07-geometry/05-circles-and-pi.md), unit 9: the distance around a circle is a little more than three times the distance across.
- From [Inequalities](../06-expressions-and-equations/04-inequalities.md), unit 7: an inequality answers with a range of numbers.

About how far is it around a circle 10 m across?

<details><summary>Answer</summary>

About 31 m.

</details>

## Start here

Paint costs USD 8 a can, and you need 3 cans. What do you pay?

<details><summary>Answer</summary>

USD 24. You already know this one: the number of cans times the price of one.

</details>

Look at your park from the last lesson. Without working anything out, write down a guess for what it costs to build. Then guess which single part costs the most.

Keep both guesses. Most people are wrong about the second one, and the reason is worth finding.

## The common wrong idea

"The big things cost the most." The lawn is the biggest shape on nearly every plan, so it looks like the place to save money.

Cost is amount **times price**. Lawn is USD 8 a square meter. Playground surfacing is USD 90. A playground a tenth the size of the lawn costs more than the lawn. Shrinking the lawn to save money barely moves the bill, and you lose the grass.

## The idea

A bill is each amount times its price, added up.

**Three ways things are priced.**

| Priced by | Parts | Price |
|---|---|---|
| area (each m²) | lawn | USD 8 |
| | flower bed | USD 25 |
| | path | USD 40 |
| | playground | USD 90 |
| | pond | USD 110 |
| length (each m) | pond edging | USD 30 |
| | fence around the plot | USD 28 |
| count (each) | tree | USD 180 |
| | bench | USD 350 |

**One line of the bill** is amount times price. The **total** is the sum of the lines. That's exactly the bill sheet from the spreadsheet lesson: a column of amounts, a column of prices, a column of products, and a sum.

**The pond is a circle.** With radius $r$ in real meters:

$$\text{area} = \pi r^2 \qquad \text{edge} = 2 \pi r$$

**The budget is an inequality.**

$$\text{total} \le \text{budget}$$

Any plan on the right side of that line is allowed. Your job is to find a good one, not the only one.

**Scale hits the bill twice.** Double the meters per square and every area, and so every area cost, is multiplied by 4. Edges and fences only double. Counts don't change at all.

## Play with it

[![Park planner, pricing](../../../sims/park-planner/preview.png)](../../../sims/park-planner/index.html?step=price)

Open the sim: [Park planner: price](../../../sims/park-planner/index.html?step=price)

1. Build or rebuild your park, then choose **2. Price**. Compare the total with your guess, and the most expensive line with your second guess.
2. Pick one line of the bill and check it by hand from the part's real size.
3. Make the lawn two squares narrower. How much did you save? Now put it back and make the playground one square narrower. Compare.
4. Turn on the fence. How much does it add? Work it out from the plot's real size first.
5. Change the scale and watch which lines jump the most. Then set it back.
6. Open the [spreadsheet](../../../sims/sheet/index.html?mode=empty) and type your bill, one line to a row from row 1, with the amount in column B and the price in column C. In D1 type `=B1*C1`, choose D1 again, and press **Fill down**. In E1 type `=SUM(D1:D10)`. Does that total match the planner's, give or take a few dollars of rounding?

## Worked example

**At 2 m per square, a park has a lawn 8 squares by 6, a path 24 squares by 1, a playground 5 squares by 4, a pond of radius 2 squares, 4 trees, and 2 benches. Price it. The budget is USD 20,000, and the town wants a fence.**

1. Lawn: $16 \times 12 = 192$ m², times 8 is USD 1,536.
2. Path: $48 \times 2 = 96$ m², times 40 is USD 3,840.
3. Playground: $10 \times 8 = 80$ m², times 90 is USD 7,200.
4. Pond: radius 4 m. Area $\pi \times 4^2 \approx 50.3$ m², times 110 is about USD 5,529. Edge $2 \pi \times 4 \approx 25.1$ m, times 30 is about USD 754.
5. Trees: $4 \times 180$ is USD 720. Benches: $2 \times 350$ is USD 700.
6. Total: $1{,}536 + 3{,}840 + 7{,}200 + 5{,}529 + 754 + 720 + 700 = 20{,}279$.

$20{,}279 > 20{,}000$, so the plan is already USD 279 over, before the fence. A fence around the 48 m by 32 m plot adds $160 \times 28 = 4{,}480$, which makes USD 24,759: over by 4,759. Something has to give, and choosing what is the real work of this lesson.

## Your turn (faded example)

**The fenced park above costs USD 24,759 against a budget of 20,000. The brief says there must be a playground. Which single change makes it fit?**

1. Removing the pond saves $5{,}529 + \square = \square$.
2. The new total is $24{,}759 - \square = \square$.
3. Is that at most 20,000? $\square$.
4. Halving the lawn instead would save only $\square$.

<details><summary>Answer</summary>

Removing the pond saves $5{,}529 + 754 = 6{,}283$. The new total is 18,476, which is at most 20,000. Yes. Halving the lawn would save only 768, nowhere near enough. Removing the playground would save 7,200 and fit too, but the brief requires one, so it stays.

</details>

## Say why

Why does a change of scale raise the cost of grass more than the cost of fence? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each cost is amount times price.
- Grass is bought by area, which grows by the scale twice, and fence by length, which grows once.

</details>

## Practice

**1.** A flower bed is 6 m by 4 m. What does it cost?

<details><summary>Answer</summary>

$24 \times 25$ is USD 600.

</details>

**2.** Which costs more: 300 m² of lawn or 30 m² of playground?

<details><summary>Answer</summary>

Lawn: USD 2,400. Playground: USD 2,700. The playground, at a tenth of the size.

</details>

**3.** A pond has a radius of 3 m. Find its area cost and its edging cost. Use 3.14 for $\pi$.

<details><summary>Answer</summary>

Area $3.14 \times 9 = 28.26$ m², times 110 is about USD 3,109. Edge $2 \times 3.14 \times 3 = 18.84$ m, times 30 is about USD 565.

</details>

**4.** The plot is 24 squares by 16. What does the fence cost at 1 m per square? At 2 m per square?

<details><summary>Answer</summary>

Around: $2 \times (24 + 16) = 80$ m, so USD 2,240. At 2 m per square it's 160 m, USD 4,480. The fence doubles.

</details>

**5.** A park's area costs come to USD 12,000 and its trees and benches to USD 1,500 at 1 m per square. Estimate both at 2 m per square with the same drawing.

<details><summary>Answer</summary>

Area costs become four times as much, USD 48,000. Trees and benches stay USD 1,500.

</details>

**6.** You have USD 2,000 left. Benches cost USD 350 and trees USD 180. Write an inequality for $b$ benches and $t$ trees, and give two different pairs that use most of the money.

<details><summary>Answer</summary>

$350b + 180t \le 2{,}000$. For example 4 benches and 3 trees (USD 1,940), or 2 benches and 7 trees (USD 1,960).

</details>

### The project, stage 2

The town's budget is USD 20,000 and the park must be fenced.

1. Price your park from stage 1 with the fence on.
2. If it's over, change the plan until it fits. Keep everything the brief asked for.
3. If it's well under, spend what's left on what makes the park better. Say why you chose it.

Press **Keep this park** again. This time the bill is kept with it.

Write in your notebook: the bill, line by line, the total, the inequality that shows it fits, and one sentence on the change that saved or used the most money.

## Check yourself

1. What two numbers make one line of a bill?
2. Why does shrinking the lawn save so little?
3. What happens to area costs when the scale doubles?

<details><summary>Answer</summary>

1. The amount (area, length, or count) and the price for one unit of it.
2. Lawn has the lowest price per square meter, so even a lot of it is a small part of the bill.
3. They become four times as much.

</details>

## Try it outside the lesson

**One thing to do today:** Take a receipt or a shopping list and find the line that costs the most. Check whether it is also the one you bought the most of.

**Worth keeping:** Cost is amount times price.

## Where this goes next

- [Test a prediction](./03-test-a-prediction.md)

## Sources and credits

The prices are invented for this project and are not a guide to real building costs. See [Credits](../../../credits.md).
