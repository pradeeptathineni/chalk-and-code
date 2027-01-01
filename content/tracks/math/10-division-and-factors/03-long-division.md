---
id: math.division-and-factors.long-division
title: "Long division by chunks"
summary: "Divide a three-digit number by taking away big chunks of groups, then shorten it to the standard method."
level: 2
tags: [math, division, long-division]
track: math
unit: division-and-factors
prerequisites: [math.division-and-factors.remainders, math.number-sense.estimating]
sims: [sharing-and-grouping]
sources: []
audience: ["grades 4–6"]
defaultView: learn
---

> **After this lesson you can:**
> - divide a three-digit number by a one-digit number, with or without a remainder
> - estimate the answer first, so a slip shows up
> - explain what each line of the standard long division is doing

## Start here

3 friends share 30 dollars equally. How much does each one get?

<details><summary>Answer</summary>

10 dollars. You already know this one: 3 tens are 30.

</details>

A book has 868 pages. You want to finish it in exactly 7 days, reading the same amount each day.

Nobody has shown you a method yet. Find the pages a day anyway. (Hint: would 100 pages a day be too many, too few, or about right?)

## The common wrong idea

"Long division is a recipe: divide, multiply, subtract, bring down. If you forget a step you're stuck." That seems sensible, because it is usually taught as a chant.

The recipe is only a tidy way of writing down something simpler: **keep taking away groups of 7 until you can't, and count how many groups you took.** If you know that, you can rebuild the recipe whenever you forget it.

## The idea

Long division takes away big groups first and keeps count of how many.

Taking away one 7 at a time from 868 would take 124 subtractions. So take them away in round **chunks** that you can multiply at once: 100 groups, 10 groups, 1 group.

| Left | Chunk taken | Groups |
|---|---|---|
| 868 | $100 \times 7 = 700$ | 100 |
| 168 | $20 \times 7 = 140$ | 20 |
| 28 | $4 \times 7 = 28$ | 4 |
| 0 | | **124** |

Add the groups: $100 + 20 + 4 = 124$. So $868 \div 7 = 124$.

Three things to notice:

- **Any chunk that fits is allowed.** Taking 10 groups twice instead of 20 groups once is slower, not wrong.
- **Estimate first.** $7 \times 100 = 700$ and $7 \times 200 = 1400$, so the answer is between 100 and 200, nearer 100. An answer of 1,240 or 12 would be caught at once.
- **It is an area question.** A strip 7 squares high holds 868 squares. How long is it? Each chunk is a piece of the strip.

**The standard method** is the same work with the biggest possible chunk at each place, written without the zeros:

1. Hundreds: how many 7s in 8? **1** (that is 100 groups, 700). Left: 1 hundred.
2. Bring down the 6: 16 tens. How many 7s in 16? **2** (20 groups, 140). Left: 2 tens.
3. Bring down the 8: 28. How many 7s in 28? **4**. Left: 0.

On paper it looks like this. Each line is one of the chunks above, with its zeros left off:

```text
    1 2 4
    -----
7 ) 8 6 8
    7            1 × 7   (100 groups, 700)
    -
    1 6          bring down the 6
    1 4          2 × 7   (20 groups, 140)
    ---
      2 8        bring down the 8
      2 8        4 × 7   (4 groups, 28)
      ---
        0        nothing left
```

**When the first digit is too small.** In $456 \div 6$, there are no 6s in 4, so nothing goes above the 4. Take the first two digits together: 45 tens. Seven 6s are 42, so write 7 above the 5, with 3 tens left. Bring down the 6 to make 36, and six 6s are 36. The answer is 76, a two-digit number, which the estimate agrees with: $6 \times 70 = 420$.

The digits 1, 2, 4 land above the hundreds, tens, and ones: 124.

## Play with it

[![Sharing and grouping simulation](../../../sims/sharing-and-grouping/preview.png)](../../../sims/sharing-and-grouping/index.html?mode=chunks)

Open the sim: [Sharing and grouping](../../../sims/sharing-and-grouping/index.html?mode=chunks)

Try this:
1. Divide 868 by 7 using as few presses as you can. Then press **Start over** and do it a slower way. Is the answer the same?
2. Set 500 and 6. Estimate first: more or less than 100? Then divide. What is left at the end, and why can't you take another group?
3. Set a number below 70 with a group size of 7. Why does **Take 10 groups** refuse?

## Worked example

Divide 953 by 4.

1. Estimate: $4 \times 200 = 800$ and $4 \times 300 = 1200$, so the answer is between 200 and 300.
2. Take 200 groups: $200 \times 4 = 800$. Left: $953 - 800 = 153$.
3. Take 30 groups: $30 \times 4 = 120$. Left: $153 - 120 = 33$.
4. Take 8 groups: $8 \times 4 = 32$. Left: $33 - 32 = 1$, which is less than 4, so stop.
5. Groups: $200 + 30 + 8 = 238$. So $953 \div 4 \to 238$ remainder $1$.
6. Check: $4 \times 238 + 1 = 952 + 1 = 953$.

## Your turn (faded example)

Divide 675 by 5.

1. Estimate: $5 \times 100 = 500$ and $5 \times 200 = 1000$, so the answer is between $\square$ and $\square$.
2. Take 100 groups: $500$. Left: $\square$.
3. Take $\square$ groups: $\square \times 5 = 150$. Left: $\square$.
4. Take $\square$ groups: $\square \times 5 = 25$. Left: $0$.
5. $675 \div 5 = \square$. Check: $5 \times \square = 675$.

<details><summary>Answer</summary>

Between 100 and 200. After 100 groups, 175 is left. Take 30 groups (150), leaving 25. Take 5 groups (25), leaving 0. $675 \div 5 = 135$, and $5 \times 135 = 675$.

</details>

## Practice

1. Divide 96 by 8.

<details><summary>Answer</summary>

10 groups is 80, leaving 16. 2 groups is 16. $96 \div 8 = 12$.

</details>

2. Divide 742 by 6.

<details><summary>Answer</summary>

100 groups (600), leaving 142. 20 groups (120), leaving 22. 3 groups (18), leaving 4. $742 \div 6 \to 123$ remainder $4$. Check: $6 \times 123 + 4 = 742$.

</details>

3. Divide 618 by 3. Watch the middle digit.

<details><summary>Answer</summary>

200 groups (600), leaving 18. No tens fit: 10 groups would be 30. 6 groups (18), leaving 0. $618 \div 3 = 206$. The zero in the tens place matters: 26 would fail the estimate, which says "about 200".

</details>

4. A school has USD 1,250 to buy calculators at USD 9 each. How many can it buy, and how much money is left?

<details><summary>Answer</summary>

100 groups (900), leaving 350. 30 groups (270), leaving 80. 8 groups (72), leaving 8. That is 138 calculators with USD 8 left. Round down: part of a calculator can't be bought.

</details>

5. Without dividing, say which of these is $3{,}456 \div 8$: 43, 432, or 4,320. How do you know?

<details><summary>Answer</summary>

432. $8 \times 400 = 3{,}200$ is close to 3,456, so the answer is a little over 400.

</details>

## Check yourself

1. Why take away 100 groups at a time instead of one?
2. If you take smaller chunks than you could have, is the answer wrong?
3. In the standard method for $868 \div 7$, what does the first digit, 1, really stand for?

<details><summary>Answer</summary>

1. It is quick to multiply by 100 and it uses up most of the number in one step.
2. No. It takes more lines, but the groups add up to the same answer.
3. 100 groups of 7, which is 700.

</details>

## Try it outside the lesson

**One thing to do today:** Divide the number of pages in a book by 7, using chunks. Then check by multiplying back and adding what is left.

**Worth keeping:** Take away the biggest round chunk you can, and count the groups.

## Where this goes next

- [Dividing by a two-digit number](./07-dividing-by-two-digits.md): the same chunks with bigger groups.
- [Factors, multiples, and primes](./04-factors-and-primes.md): the numbers that divide with nothing left over.
- [Unit rates and speed](../05-ratios-and-rates/02-unit-rates-and-speed.md) uses division all the time.

## Sources and credits

The stories and numbers are invented. See [Credits](../../../credits.md).
