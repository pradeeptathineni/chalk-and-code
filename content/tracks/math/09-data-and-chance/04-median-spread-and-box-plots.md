---
id: math.data-and-chance.median-spread-and-box-plots
title: "Spread, quartiles, and box plots"
summary: "Describe how spread out a set of numbers is, draw it as a box plot, and spot a value that doesn't belong."
level: 2
tags: [math, data, median, quartiles, box-plot, spread]
track: math
unit: data-and-chance
prerequisites: [math.data-and-chance.averages, math.data-and-chance.charts]
sims: [spread]
sources: []
audience: ["grades 6-7"]
defaultView: learn
---

> **After this lesson you can:**
> - find the quartiles and the range of a set of numbers
> - draw and read a box plot
> - say why one extreme value moves the mean but hardly moves the median

## Start here

Five people stand in a line from shortest to tallest. Which place in the line is the middle one?

<details><summary>Answer</summary>

The third, with two people on each side. You already know this one: put things in order, then find the middle.

</details>

A small shop has nine workers. A job ad says: "Average weekly pay here is USD 592."

Here is what the nine are paid each week, in dollars:

380, 400, 410, 420, 430, 450, 460, 480, 1,900

Check the ad's arithmetic. Is it honest? Would you expect USD 592 if you took the job? Who is the 1,900?

## The common wrong idea

"The average tells you what's typical." The ad's number is correct arithmetic and a bad description. Eight of the nine workers earn less than it.

One number can't describe a set. Two sets can share a mean and be nothing alike: 49, 50, 51 and 0, 50, 100 both average 50. You need to say where the middle is **and** how spread out the values are.

## The idea

To describe a set of numbers, say where its middle is and how spread out it is.

Put the numbers in order first. Everything here depends on that.

**Median.** The middle value. Half the values are below it, half above. For the shop: 430.

**Quartiles.** Cut each half in half again.

- The **lower quartile** is the median of the lower half: 380, 400, 410, 420 gives 405.
- The **upper quartile** is the median of the upper half: 450, 460, 480, 1,900 gives 470.

(When the count is odd, leave the median itself out of both halves.)

**Middle half.** The distance between the quartiles, $470 - 405 = 65$. Half of all the values sit in a band that wide. It's also called the interquartile range. A small number means the values crowd together.

**Range.** Biggest minus smallest: $1{,}900 - 380 = 1{,}520$. It's quick to find, but one odd value can decide it.

**Box plot.** Five numbers drawn on a number line: smallest, lower quartile, median, upper quartile, biggest. A box covers the middle half, a line marks the median, and two whiskers reach out to the ends.

**Outlier.** A value far from the rest, like the 1,900. It drags the mean toward itself (592 here). The median barely notices, because it only counts positions. So for lopsided sets, such as pay or house prices, the median is the fairer middle.

## Play with it

[![Middle and spread simulation](../../../sims/spread/preview.png)](../../../sims/spread/index.html?mode=pay)

Open the sim: [Middle and spread](../../../sims/spread/index.html?mode=pay)

1. The sim opens on the shop's pay. Find the box, the median line, and the long whisker. Which worker makes the whisker long?
2. Press **Start over**, set the new value to 2,000, and add it: a second owner. Watch the mean and the median. Which one moves more?
3. Choose **Quiz scores**. Add one score of 0. How far does the mean move? The median?
4. Keep adding values to make the box as narrow as you can while the whiskers stay long. What would such a class's scores look like?
5. Choose **Long jumps**. Read off the five numbers and say in one sentence what a typical jump is.

## Worked example

**Eleven quiz scores out of 20: 12, 7, 14, 9, 17, 12, 10, 15, 13, 11, 14. Find the five numbers for a box plot.**

1. Order them: 7, 9, 10, 11, 12, **12**, 13, 14, 14, 15, 17.
2. Median: the 6th of 11 values, 12.
3. Lower half (leave out the median): 7, 9, 10, 11, 12. Its middle is 10.
4. Upper half: 13, 14, 14, 15, 17. Its middle is 14.
5. Smallest 7, biggest 17.

Five numbers: 7, 10, 12, 14, 17. The middle half is $14 - 10 = 4$ wide, and the range is 10.

## Your turn (faded example)

**Seven bus waits in minutes: 4, 9, 2, 6, 15, 5, 7.**

1. In order: $\square$.
2. Median: $\square$.
3. Lower half: $\square$, so the lower quartile is $\square$.
4. Upper half: $\square$, so the upper quartile is $\square$.
5. The middle half is $\square$ wide and the range is $\square$.

<details><summary>Answer</summary>

In order: 2, 4, 5, 6, 7, 9, 15. Median 6. Lower half 2, 4, 5 gives 4. Upper half 7, 9, 15 gives 9. The middle half is 5 wide and the range is 13.

</details>

## Practice

**1.** Find the median and range of 3, 8, 8, 10, 21.

<details><summary>Answer</summary>

Median 8. Range $21 - 3 = 18$.

</details>

**2.** Find the quartiles of 1, 3, 4, 6, 8, 9, 12, 15.

<details><summary>Answer</summary>

Lower half 1, 3, 4, 6: lower quartile 3.5. Upper half 8, 9, 12, 15: upper quartile 10.5. (The median is 7.)

</details>

**3.** A box plot shows 20, 35, 40, 50, 90. How wide is the middle half? What share of the values are between 35 and 50?

<details><summary>Answer</summary>

15 wide. About half of the values.

</details>

**4.** Five houses on a street sell for 200, 210, 220, 230, and 1,500 thousand dollars. Find the mean and the median. Which describes the street better?

<details><summary>Answer</summary>

Mean $2{,}360 \div 5 = 472$ thousand. Median 220 thousand. The median: four of the five houses are near it, and none is near the mean.

</details>

**5.** Two classes both have a median score of 70. Class A's middle half is 6 wide and Class B's is 30 wide. What's different about them?

<details><summary>Answer</summary>

Class A's scores crowd close to 70. Class B's are far more mixed, with many well above and well below.

</details>

**6.** In the shop, the owner's pay rises from 1,900 to 5,000. What happens to the median, the upper quartile, the range, and the mean?

<details><summary>Answer</summary>

Median stays 430. Upper quartile becomes $(460 + 480) \div 2 = 470$, unchanged. Range grows to 4,620. Mean rises to $8{,}430 \div 9 \approx 937$.

</details>

## Check yourself

1. What five numbers does a box plot show?
2. What does the width of the box tell you?
3. Why is the median a better middle than the mean for pay?

<details><summary>Answer</summary>

1. Smallest, lower quartile, median, upper quartile, biggest.
2. How spread out the middle half of the values is.
3. A few very high earners pull the mean up, but the median stays at the person in the middle.

</details>

## Try it outside the lesson

**One thing to do today:** Write down the prices of five things you bought lately, put them in order, and find the middle price and the range.

**Worth keeping:** Ask where the middle is and how spread out the values are.

## Where this goes next

- [Histograms and the shape of data](./08-histograms.md)
- [Scatter plots and lines of fit](./05-scatter-plots-and-lines-of-fit.md)
- [Test a prediction](../12-build-a-park/03-test-a-prediction.md): timings that never come out the same twice.

## Sources and credits

The data is invented. See [Credits](../../../credits.md).
