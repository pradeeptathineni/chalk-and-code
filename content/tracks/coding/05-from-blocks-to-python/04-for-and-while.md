---
id: coding.from-blocks-to-python.for-and-while
title: "for and while"
summary: "Repeat a counted number of times with for, and repeat while a condition holds with while."
level: 2
tags: [coding, python, loops]
track: coding
unit: from-blocks-to-python
prerequisites: [coding.from-blocks-to-python.if, coding.loops-and-patterns.repeat-blocks, coding.decisions-and-variables.a-timer, coding.from-blocks-to-python.variables]
sims: [code-pad]
sources:
  - { title: "The Python Tutorial, More Control Flow Tools", url: "https://docs.python.org/3/tutorial/controlflow.html", license: "PSF-2.0", use: reference }
  - { title: "OpenStax Introduction to Python Programming, 5.1 While loop", url: "https://openstax.org/books/introduction-python-programming/pages/5-1-while-loop", license: "CC-BY-NC-SA-4.0", use: reference }
  - { title: "OpenStax Introduction to Python Programming, 5.2 For loop", url: "https://openstax.org/books/introduction-python-programming/pages/5-2-for-loop", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - predict the numbers that `range` gives
> - choose `for` or `while` for a job
> - spot a loop that never ends

## From earlier lessons

- From [Decisions in Python](./03-if.md), unit 5: Python runs the first branch that is true and skips the rest.
- From [Repeat blocks](../02-loops-and-patterns/01-repeat-blocks.md), unit 2: what is inside the repeat happens on every pass.
- From [A timer](../04-decisions-and-variables/03-a-timer.md), unit 4: a repeat until loop checks its question before each pass.
- From [Variables and input](./02-variables.md), unit 5: a name keeps its value until you store another.

Repeat 4 times: add 2 to a total that starts at 0. What is the total?

<details><summary>Answer</summary>

8.

</details>

## Start here

You are asked to clap three times, and you have clapped twice. How many claps are left? You already know this one: one.

"Stir 20 times." "Stir until the sugar is gone." Both repeat. What is different about knowing when to stop?

## The common wrong idea

"`range(5)` counts 1, 2, 3, 4, 5."

It feels right because people count from 1 and stop on the last number they say.

`range(5)` gives **0, 1, 2, 3, 4**. There are five numbers, it starts at 0, and it stops before 5.

## The idea

`for` is `repeat 10` with a counter you can use.

```python
for i in range(5):
    print(i, end=" ")
print()
for i in range(1, 6):
    print(i, end=" ")
print()
```

It prints:

```text
0 1 2 3 4 
1 2 3 4 5 
```

`end=" "` keeps the next `print` on the same line. `print()` ends the line.

`while` repeats as long as its condition is **true**. It is Scratch's `repeat until` turned around.

```python
time_left = 3
while time_left > 0:
    print(time_left)
    time_left -= 1
print("Time!")
```

It prints:

```text
3
2
1
Time!
```

Something inside a `while` loop must move the condition toward false. If nothing does, press Ctrl and C together to stop the program.

A third number in `range` is the **step**, the amount added each time. `range(1, 10, 3)` gives 1, 4, 7. A negative step counts down: `range(5, 0, -1)` gives 5, 4, 3, 2, 1. The stop number is still left out.

## Play with it

[![Code pad simulation, for and while](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=loops)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=loops)

The program is already in the code pad. Press **Run**.

Try this:
1. Predict the numbers from `range(2, 11, 2)`, then print them with a loop. What does the 2 at the end do?
2. Delete `time_left -= 1`. Say what you expect, run it, and stop it with the **Stop** button (in a terminal, with Ctrl and C).
3. Start `time_left` at 0. How many numbers print?

The program in the code pad ends with a task in its comments. Do it there, then press **Check my work** to see what is done and what is still missing. **Start over** brings the first program back.

## Worked example

Add the numbers 1 to 4.

```python
total = 0
for n in range(1, 5):
    total += n
    print(n, total)
```

It prints:

```text
1 1
2 3
3 6
4 10
```

1. `total` starts at 0, before the loop. Inside the loop it would reset every pass.
2. `range(1, 5)` gives 1 to 4.
3. Each pass adds the current number, so the last total is 10.

The same sum works with `while`. Now you move the counter yourself.

```python
total = 0
n = 1
while n <= 4:
    total += n
    n += 1
print(total)
```

It prints:

```text
10
```

1. The condition says when to keep going: 4 still has to be added, so it is `n <= 4`.
2. `n += 1` moves `n` toward 5, where the condition is false and the loop stops.

## Your turn (faded example)

This should double a number until it passes 100 and count the doublings.

```text
n = 1
doubles = 0
while ______:
    n = n * 2
    doubles += 1
print(n, doubles)
```

<details><summary>Answer</summary>

```python
n = 1
doubles = 0
while n <= 100:
    n = n * 2
    doubles += 1
print(n, doubles)
```

It prints:

```text
128 7
```

The values are 2, 4, 8, 16, 32, 64, 128. At 64 the condition is still true, so it doubles once more.

</details>

## Say why

Why must something inside a while loop change what its condition looks at? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The loop goes on as long as the condition is true.
- If nothing changes it, it never stops.

</details>

## Practice

1. How many times does `for i in range(8):` run its block, and what is the last `i`?
2. What does this print?

```python
for i in range(3):
    print("*" * (i + 1))
```

3. Print the 7 times table from 7 × 1 to 7 × 10, one result per line.
4. Write a countdown from 10 to 0 with `for` and a third number in `range`.
5. Guessing game: the secret is 37. Ask until the player is right, say "higher" or "lower", and count the tries.

<details><summary>Answer</summary>

1. Eight times. The last `i` is 7.
2. It prints:

```text
*
**
***
```

3. The counter does the work:

```python
for k in range(1, 11):
    print(7, "x", k, "=", 7 * k)
```

It prints:

```text
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
7 x 6 = 42
7 x 7 = 49
7 x 8 = 56
7 x 9 = 63
7 x 10 = 70
```

4. The stop number is left out, so stop at −1:

```python
for n in range(10, -1, -1):
    print(n, end=" ")
print()
```

It prints:

```text
10 9 8 7 6 5 4 3 2 1 0 
```

5. You can't know the number of tries ahead, so use `while`:

```text
secret = 37
guess = 0
tries = 0
while guess != secret:
    guess = int(input("Guess: "))
    tries += 1
    if guess < secret:
        print("higher")
    elif guess > secret:
        print("lower")
print("Got it in", tries)
```

Guessing 50, 25, 37 shows `lower`, `higher`, `Got it in 3`. For a surprise secret, add `import random` at the top and use `secret = random.randint(1, 100)`.

</details>

## Check yourself

1. What numbers does `range(3)` give?
2. When do you pick `while` over `for`?
3. What makes a `while` loop endless?

<details><summary>Answer</summary>

1. 0, 1, 2.
2. When you can't say in advance how many passes you need.
3. Its condition never becomes false.

</details>

## Try it outside the lesson

Today, do one job by count, such as 10 claps, and one until something is true, such as tidying until a table is clear.

**Worth keeping:** use `for` when you know the number of passes, and `while` when you only know when to stop.

## Where this goes next

- [Naming a set of steps](../06-functions-and-your-own-tools/01-naming-steps.md)

## Sources and credits

The programs and exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
