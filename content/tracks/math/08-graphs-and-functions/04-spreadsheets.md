---
id: math.graphs-and-functions.spreadsheets
title: "A spreadsheet does the arithmetic"
summary: "Name cells, write formulas that point at other cells, and fill a rule down a column."
level: 2
tags: [math, spreadsheets, formulas, functions, tools]
track: math
unit: graphs-and-functions
prerequisites: [math.graphs-and-functions.rules-tables-graphs, math.division-and-factors.order-of-operations, math.graphs-and-functions.the-coordinate-plane, math.graphs-and-functions.slope-and-lines]
sims: [sheet]
sources: []
audience: ["grades 6-8"]
defaultView: learn
---

> **After this lesson you can:**
> - name any cell in a spreadsheet and write a formula that uses other cells
> - fill a formula down a column and say what changed in each row
> - use a sheet to make the table for a rule, or to total a bill

## From earlier lessons

- From [Functions: rules, tables and graphs](./02-rules-tables-graphs.md), unit 8: a function gives exactly one output for each input.
- From [Order of operations and the calculator](../10-division-and-factors/05-order-of-operations.md), unit 2: parentheses first, then powers, then multiply and divide, then add and subtract.
- From [The coordinate plane](./01-the-coordinate-plane.md), unit 8: a point is named across first, then up.
- From [Slope and straight lines](./03-slope-and-lines.md), unit 8: slope is how much a line goes up or down for each step across.

What is 2 + 3 × 4?

<details><summary>Answer</summary>

14, because the multiplication is done first.

</details>

## Start here

One pen costs 3 dollars. What do 2 pens cost?

<details><summary>Answer</summary>

6 dollars. You already know this one: you multiplied the number of pens by the price.

</details>

By hand, fill in this table for the rule $y = 3x + 2$, for every $x$ from 0 to 20. Time yourself.

Done? Now someone says, "Sorry, the rule was $y = 3x + 5$." How long will the second table take you?

A spreadsheet, a table on a computer that can do the arithmetic, is the tool that makes the second table take one second. People run shops, labs, and whole budgets on that one trick.

## The common wrong idea

"A spreadsheet is a table you type numbers into." You can use it that way, the way you can use a calculator as a paperweight.

The point of a sheet is that a cell, one box in the table, can hold a **formula**, an instruction that says where its number comes from. Type the number 14 and the cell is stuck at 14. Type the formula `=3*A2+2` and the cell works itself out again every time A2 changes.

One more to watch for: thinking the sheet "knows" what you meant. It does exactly what the formula says, in the usual order of operations, and nothing more.

## The idea

A cell can hold a formula, a rule that works out its number from other cells.

**Cells have names.** Columns are lettered, rows are numbered. The cell in column B, row 3 is **B3**. It's a coordinate, like a point on a graph or a square on a chessboard.

**A formula starts with `=`.** After the equals sign you write arithmetic, using cell names where the numbers should come from.

| You type | The cell shows |
|---|---|
| `12` | 12 |
| `=4*5` | 20 |
| `=A2+1` | one more than whatever is in A2 |
| `=3*A2+2` | three times A2, plus 2 |
| `=SUM(D2:D4)` | D2, D3, and D4 added together |

Multiplying is `*` and dividing is `/`, because keyboards have no × or ÷.

**Fill down copies the pattern, not the letters.** If B2 holds `=3*A2+2` and you fill it down, B3 gets `=3*A3+2`, B4 gets `=3*A4+2`, and so on. Each copy points at the cell to its own left. This happens because the sheet reads `A2` inside B2 as "the cell one to my left". That's what makes a whole table from one formula.

**This is a function.** Column A is the input, the formula is the rule, column B is the output. A sheet is a function machine you can see inside.

## Play with it

[![Spreadsheet simulation](../../../sims/sheet/preview.png)](../../../sims/sheet/index.html)

Open the sim: [Spreadsheet](../../../sims/sheet/index.html)

1. The sheet opens on the rule $y = 3x + 2$. Click B2 and read its formula. Click B5 and read that one. What changed, and what stayed?
2. Change A2 from 0 to 10. Which cells changed? Why did they all move at once?
3. Change the formula in B2 to `=3*A2+5` and fill it down. That's the "sorry, wrong rule" job from the start of the lesson.
4. Choose **Doubling**. One column adds 2 each row and one doubles each row. Guess which is bigger at row 10 before you look.
5. Choose **A bill**. Click D2, press **Fill down**, and check the total by hand.

## Worked example

**Make a table for $y = 2x - 3$, for $x$ from 0 to 5.**

1. In A1 type `x`. In B1 type `y`. These are labels.
2. In A2 type `0`. In A3 type `=A2+1`. Fill A3 down to A7. Column A now counts 0, 1, 2, 3, 4, 5.
3. In B2 type `=2*A2-3`. Fill it down to B7.
4. Read the result:

| | A | B |
|---|---|---|
| 1 | x | y |
| 2 | 0 | −3 |
| 3 | 1 | −1 |
| 4 | 2 | 1 |
| 5 | 3 | 3 |
| 6 | 4 | 5 |
| 7 | 5 | 7 |

Column B goes up 2 each row. That's the slope of the line, showing up in the table.

## Your turn (faded example)

**A shop sells pens at USD 3 each. Make a sheet that shows the cost of 1 to 5 pens.**

1. In A2 type `1`. In A3 type `=A2+` $\square$. Fill down to A6.
2. In B2 type `=` $\square$ `*A2`. Fill down.
3. B6 shows $\square$.

<details><summary>Answer</summary>

A3 is `=A2+1`. B2 is `=3*A2`. B6 shows 15, the cost of 5 pens.

</details>

## Say why

Why should a cell hold a formula instead of a number you worked out yourself? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The formula says where the number comes from.
- When an input changes, everything built on it changes with it.

</details>

## Practice

**1.** Which cell is in column D, row 7?

<details><summary>Answer</summary>

D7.

</details>

**2.** A2 holds 6. What does a cell with `=A2*A2-1` show?

<details><summary>Answer</summary>

35. Multiply first: $6 \times 6 = 36$, then subtract 1.

</details>

**3.** C2 holds `=A2+B2`. You fill it down. What formula is in C5?

<details><summary>Answer</summary>

`=A5+B5`. Each row's copy points at its own row.

</details>

**4.** A2 holds 4 and B2 holds 10. What does `=A2+B2/2` show? What would you type to get the number halfway between the two instead?

<details><summary>Answer</summary>

It shows 9, because dividing happens first: $10 / 2 = 5$, then $4 + 5$. For halfway between, add first and then halve: type `=(A2+B2)/2`, which shows 7.

</details>

**5.** D2, D3, and D4 hold 1,536, 1,920, and 540. What does `=SUM(D2:D4)` show?

<details><summary>Answer</summary>

3,996.

</details>

**6.** You saved USD 20 and add USD 5 each week. Write the two formulas that make a sheet of your savings week by week.

<details><summary>Answer</summary>

One way: A2 is `0` and A3 is `=A2+1` for the week number. B2 is `20` and B3 is `=B2+5`. Fill both down. Or B2 can be `=20+5*A2`, filled down. Both give the same column.

</details>

## Check yourself

1. What is the difference between typing `14` and typing `=A2+4` into a cell?
2. What happens to the cell names in a formula when you fill it down?
3. Why is a spreadsheet column a picture of a function?

<details><summary>Answer</summary>

1. `14` stays 14. `=A2+4` is worked out from A2 and changes whenever A2 does.
2. Each row number goes up by one for each row moved, so every copy points at its own row.
3. One column holds inputs, the formula is the rule, and the other column holds the output for each input.

</details>

## Try it outside the lesson

**One thing to do today:** Take a short bill or shopping list. On paper or in a spreadsheet, put a price in one column and a count in the next, and write the formula for each total.

**Worth keeping:** A formula says where a number comes from.

## Where this goes next

- [Two equations at once](./05-two-equations-at-once.md)
- [Straight or curved](./06-straight-or-curved.md): the doubling column again.
- [Price it](../12-build-a-park/02-price-it.md): a bill for a whole park.

## Sources and credits

The examples are invented. See [Credits](../../../credits.md).
