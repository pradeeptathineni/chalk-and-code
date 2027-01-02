---
id: coding.when-things-go-wrong.hunting-bugs
title: "Hunting bugs"
summary: "Find a bug by method: make it happen again, predict, watch the values with Step or print, halve the search, and fix one thing at a time."
level: 3
tags: [coding, python, debugging]
track: coding
unit: when-things-go-wrong
prerequisites: [coding.when-things-go-wrong.tests, coding.functions-and-tools.step-through-it, coding.keeping-and-finding-data.searching, coding.telling-a-computer.acting-and-debugging]
sims: [code-pad]
sources:
  - { title: "Python Standard Library, pdb, The Python Debugger", url: "https://docs.python.org/3/library/pdb.html", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - find a bug that gives a wrong answer with no error message
> - use Step and `print` to compare what you expected with what happened
> - shrink the search by halves, and fix one thing at a time

## From earlier lessons

- From [Tests: prove it works](./02-tests.md), unit 10: a passing test proves only the cases it checks.
- From [Step through it: watch a program run](../06-functions-and-your-own-tools/04-step-through-it.md), unit 6: look for the first line where a value is not what you expected.
- From [Searching: one by one, or by halves](../09-keeping-and-finding-data/03-searching.md), unit 9: halving works only when the items are in order.
- From [Acting out a program and debugging](../01-telling-a-computer/02-acting-and-debugging.md), unit 1: look for the first step that differs from the plan.

All tests pass. Can the program still be wrong?

<details><summary>Answer</summary>

Yes, on a case no test checks.

</details>

## Start here

You count 2 socks, then 3 more, and say you have 6. How many should there be? You already know this one: 5. Knowing what should happen is how you notice that something went wrong.

This function should add up the numbers from 1 to n. It runs without any error and says the total from 1 to 4 is 6. It should be 10.

```python
def total_to(n):
    total = 0
    for i in range(n):
        total += i
    return total

print(total_to(4))
```

It prints:

```text
6
```

Don't fix it yet. First say what you **expect** `i` to be on each trip round the loop. Then check: `range(4)` gives 0, 1, 2, 3. The loop never reaches 4. The fix is `range(1, n + 1)`.

You found that by comparing a prediction with what really happened. That is all debugging is.

## The common wrong idea

"Change something and run it again. Sooner or later it will work."

It feels right because sometimes it does work, and it feels like progress. Each blind change can add a second bug while hiding the first, and when the program finally gives the right answer you don't know why, so you can't trust it. One minute of finding out what the program is really doing beats twenty minutes of guessing.

## The idea

A bug with no error message is a place where what you **believe** the program does and what it **does** have come apart. The method is to find that place.

1. **Make it happen again.** Find an input that shows the bug every time. The smaller the better: a list of three items, not three hundred.
2. **Say what should happen.** Work the small case out by hand, line by line.
3. **Watch what does happen.** Press **Step** and read "What the names hold" after each line. The first line where a value differs from your hand-worked one is where the bug is, or just after it.
4. **Fix one thing.** Then run the small case and your tests again.
5. **Add a test** for the case that failed, so this bug can never come back unnoticed.

When there is no Step button, `print` does the same job. Put one inside the loop that shows the values you care about:

```python
def total_to(n):
    total = 0
    for i in range(n):
        total += i
        print("i:", i, "total:", total)
    return total

total_to(4)
```

It prints:

```text
i: 0 total: 0
i: 1 total: 1
i: 2 total: 3
i: 3 total: 6
```

The first line already shows the surprise: `i` starts at 0. Label what you print, and take the prints out when you are done.

**Halve the search.** In a long program, don't read from the top. Print or check a value halfway through. If it is right there, the bug is in the second half. If it is wrong, it is in the first. That is binary search from Unit 9, used on your own program: ten checks can find one bad line in a thousand.

**Say it out loud.** Explain the program line by line to a friend, or to a rubber duck on your desk. Having to say what each line does, in words, is often when you hear yourself say something that isn't true. Programmers really do this, and it has a name: rubber duck debugging.

**Suspect your own code first.** It is almost never Python that is wrong. And when you have stared at the same lines for twenty minutes, walk away for five. Bugs are often found on the way back from the kitchen.

## Play with it

[![Code pad simulation, hunt two bugs](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=debug)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=debug)

Try this:
1. Run it. Both answers are wrong, with no error. Write down what each should be.
2. Press **Step** through `longest_word`. Watch `word` and `longest`. On which line does `longest` take a value you didn't expect, and what is that line comparing?
3. `count_long` has two bugs. Step through it and fix one at a time. Then press **Check my work**.

**Unit 10 problems.** You have reached the end of the unit. The pad below has problems that use what the whole unit taught, each with a check. Write them without looking back, then go back for anything you needed.

Open the sim: [Unit 10 problems](../../../sims/code-pad/index.html?mode=unit10)

## Worked example

`average_of_passing` should average the scores of 50 or more. For `[40, 60, 80]` it should say 70.0. It says 46.666…

```python
def average_of_passing(scores):
    total = 0
    for score in scores:
        if score >= 50:
            total += score
    return total / len(scores)

print(average_of_passing([40, 60, 80]))
```

It prints:

```text
46.666666666666664
```

1. **Small case, by hand:** 60 and 80 pass. Their total is 140, there are 2 of them, so 70.0.
2. **Halve it:** is `total` right when the loop ends? Step to the `return` line: `total` is 140. Right. So the loop is fine and the bug is in the last line.
3. **Look at that line:** it divides by `len(scores)`, which is 3, all the scores. It should divide by how many passed.
4. **Fix one thing:** count the passing scores in the loop and divide by that count.

```python
def average_of_passing(scores):
    total = 0
    count = 0
    for score in scores:
        if score >= 50:
            total += score
            count += 1
    return total / count

def test_only_passing_scores_count():
    assert average_of_passing([40, 60, 80]) == 70.0

test_only_passing_scores_count()
print(average_of_passing([40, 60, 80]))
```

It prints:

```text
70.0
```

5. **Add the test**, as above. And notice the next question the fix raises: what if nobody passed? Then `count` is 0. That is the next test to write.

## Your turn (faded example)

`last_two` should give the last two items of a list, and it gives the wrong ones. Add one `print` that shows what the slice is, then fix it.

```text
def last_two(items):
    return items[len(items) - 2:len(items) - 1]

print(last_two([1, 2, 3, 4]))
```

<details><summary>Answer</summary>

Printing the two numbers shows the slice runs from 2 up to, but not including, 3. A slice stops before its end number, so the end should be `len(items)`, or be left out.

```python
def last_two(items):
    return items[len(items) - 2:]

print(last_two([1, 2, 3, 4]))
```

It prints:

```text
[3, 4]
```

`items[-2:]` says the same thing more briefly.

</details>

## Say why

Why predict before you watch the program run? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A silent bug is where what you believe and what happens part.
- You can only spot that place if you said what you believed.

</details>

## Practice

1. Put the steps in order: fix one thing; make the bug happen with a small input; add a test; work out by hand what should happen; watch the values to find the first surprise.
2. What does this print, and what did its writer expect? Find the first surprising value.

```python
def count_down(n):
    while n > 0:
        n -= 1
        print(n)

count_down(3)
```

3. A program has 400 lines and its final answer is wrong. You print a value at line 200 and it is correct. Where do you look next?
4. This should say whether a word reads the same backward. It says `False` for "Level". Find out why with one `print`, and fix it.

```text
def same_backward(word):
    return word == word[::-1]
```

5. Why add a test after fixing a bug, when the bug is already fixed?

<details><summary>Answer</summary>

1. Make it happen with a small input; work out what should happen; watch the values; fix one thing; add a test.
2. It prints 2, 1, 0. The writer expected 3, 2, 1. The first surprise is the first line printed: `n` is lowered before it is printed. Swap the two lines in the loop.
3. Between lines 200 and 400. Check around line 300 next.
4. Printing `word[::-1]` shows `leveL`. The capital L doesn't equal the small l. Compare lowered copies:

```python
def same_backward(word):
    word = word.lower()
    return word == word[::-1]

print(same_backward("Level"), same_backward("chalk"))
```

It prints:

```text
True False
```

5. So that if a later change brings the bug back, the test fails at once and tells you, instead of someone finding it weeks later.

</details>

## Check yourself

1. What is the first step in finding a bug?
2. When you step through a program, which line are you looking for?
3. What is rubber duck debugging?

<details><summary>Answer</summary>

1. Make it happen again, with the smallest input you can.
2. The first line where a value differs from what you expected.
3. Explaining your program out loud, line by line, to find the place where what you say and what the code does don't match.

</details>

## Try it outside the lesson

Today, explain a set of steps you know, such as making a sandwich, out loud and one at a time, and notice any step you left out.

**Worth keeping:** say what should happen, then look for the first place where it does not.

## Where this goes next

- Back to the [Coding track](../index.md)

## Sources and credits

The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
