---
id: coding.functions-and-tools.step-through-it
title: "Step through it: watch a program run"
summary: "Run a program one line at a time, watch every name change, follow a call into a function and back, and use that to find a wrong answer."
level: 2
tags: [coding, python, debugging, functions]
track: coding
unit: functions-and-tools
prerequisites: [coding.functions-and-tools.inputs-and-outputs, coding.from-blocks-to-python.for-and-while]
sims: [code-pad]
sources:
  - { title: "Python Standard Library, pdb, The Python Debugger", url: "https://docs.python.org/3/library/pdb.html", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - run a program one line at a time and say what each line changed
> - follow the order of lines when a function is called
> - find a wrong answer by spotting the first line where a value isn't what you expected

## From earlier lessons

- From [Inputs and outputs](./02-inputs-and-outputs.md), unit 6: a function gets values through its parameters and hands one back with `return`.
- From [for and while](../05-from-blocks-to-python/04-for-and-while.md), unit 5: `for` and `while` send the program back through lines again.

After total = 0 and `for n in range(3): total = total + n`, what is total?

<details><summary>Answer</summary>

3.

</details>

## Start here

You follow a recipe and the soup ends up far too salty. Would tasting after each step help you find where it went wrong? You already know this one: yes. The first salty taste points at the step you just did.

When you press Run, the whole program happens faster than you can see. If the answer at the end is wrong, all you have is the wrong answer.

Now imagine a slow-motion replay with the score on screen: one line at a time, with every variable's value shown beside it. You would see the exact moment the program went wrong. The **Step** button in the code pad is that replay. Programmers call the tool a **debugger**, and every serious editor has one.

## The common wrong idea

"Python runs a program from the top line to the bottom line, in order."

It feels right because that is how you read it. It is true only until a function is called. A `def` is skipped over when Python first meets it: the function is remembered, not run. Later, a call makes Python **jump** into the function, run its lines, and jump back to where it was called from. Loops go back up. The order lines run in is not the order they are written in, and stepping is how you see the real order.

## The idea

Press **Step** instead of Run. One line runs, and then the program waits.

- The **marked line** is the one that will run next.
- **"What the names hold"** lists every variable and its value right now. A value that just changed is highlighted.
- Press Step again for the next line. Press **Run on** to let the rest go at full speed.

Try it in your head on this program. Which lines run, in which order?

```python
def area(width, height):
    result = width * height
    return result

room = area(4, 3)
print(room)
```

It prints:

```text
12
```

The order is: line 1 (Python notes that `area` exists, and runs nothing inside it), line 5 (the call), line 2, line 3, back to line 5 (now `room` gets its value), line 6.

While Python is inside `area`, the names panel shows `width`, `height`, and `result`. When the function returns, those three disappear. They belonged to that one call. This is why a name made inside a function can't be used outside it: by then it is gone.

**Finding a bug by stepping.**

1. Before each step, say what you expect the line to do.
2. Step, and compare.
3. The **first** line where the value isn't what you said is where the bug is.

Don't fix anything until you have seen that line with your own eyes. A change made on a guess can leave the real bug in place and add a new one.

## Play with it

[![Code pad simulation, step through it](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=step)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=step)

Try this:
1. Press **Run**. The change from 50 after spending 20 and 5 should be 25. What does it say?
2. Press **Step** again and again. Say what `spent` should be after each line of `change`, then look.
3. On which line does `spent` stop being what you expected? Fix that line.
4. Press **Check my work**.

**Unit 6 problems.** You have reached the end of the unit. The pad below has problems that use what the whole unit taught, each with a check. Write them without looking back, then go back for anything you needed.

Open the sim: [Unit 6 problems](../../../sims/code-pad/index.html?mode=unit6)

## Worked example

Stepping through a loop inside a function. What does `total` hold after each trip?

```python
def add_up(limit):
    total = 0
    for n in range(1, limit + 1):
        total = total + n
    return total

print(add_up(4))
```

It prints:

```text
10
```

| After the line `total = total + n` runs for the… | n | total |
|---|---|---|
| first time | 1 | 1 |
| second time | 2 | 3 |
| third time | 3 | 6 |
| fourth time | 4 | 10 |

1. A table like this is called a **trace**. Stepping fills it in for you, and you can fill one in by hand on paper for any program.
2. The marked line goes round lines 3 and 4 four times before reaching `return`. A loop is the same lines run again.
3. If the answer had been 6, the table would show the loop stopping one trip early, and you would look at `range`.

## Your turn (faded example)

Fill in the trace for this program by hand. Then step through it in the code pad to check.

```text
def countdown(start):
    n = start
    while n > 0:
        n = n - 2
    return n

print(countdown(5))

After the line n = n - 2 runs:   first time n = ____   second time n = ____   third time n = ____
It prints: ____
```

<details><summary>Answer</summary>

```python
def countdown(start):
    n = start
    while n > 0:
        n = n - 2
    return n

print(countdown(5))
```

It prints:

```text
-1
```

`n` is 3, then 1, then -1. The loop tests `n > 0` before each trip: 5, 3, and 1 pass, and -1 stops it. A count that goes down by 2 from an odd number steps right over zero.

</details>

## Say why

Why look for the first wrong value rather than the last? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Later values are built from earlier ones.
- The first wrong one is where the mistake happened.

</details>

## Practice

1. In the `area` program, which line runs straight after line 1?
2. Why do `width` and `height` vanish from the names panel after the function returns?
3. Write the trace of `total` for `add_up(5)`.
4. Step through any program from Unit 5 that has a loop. How many times is the loop's first line marked?
5. A friend's program prints the wrong total. They want to start changing lines. What do you suggest they do first?

<details><summary>Answer</summary>

1. Line 5, the first line that isn't inside the `def`.
2. They belong to that one call of the function. When it returns, they are thrown away.
3. 1, 3, 6, 10, 15.
4. In a `for` loop, once for each trip round the loop. In a `while` loop, once more than that, for the test that ends it.
5. Step through it, saying what each line should do, and find the first line where the value is not what they expected.

</details>

## Check yourself

1. What does the Step button do?
2. When does the code inside a `def` run?
3. Which line are you looking for when you step through a program with a bug?

<details><summary>Answer</summary>

1. It runs one line and then waits, showing every variable's value.
2. When the function is called, not when Python first reads the `def`.
3. The first line where a value isn't what you expected.

</details>

## Try it outside the lesson

Today, follow a short set of steps one at a time, and say what you expect before you do each one.

**Worth keeping:** look for the first line where a value is not what you expected.

## Where this goes next

- [Unit 8: Lists and text](../08-lists-and-text/index.md)

## Sources and credits

The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
