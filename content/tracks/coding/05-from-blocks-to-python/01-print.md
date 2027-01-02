---
id: coding.from-blocks-to-python.print
title: "Your first Python program"
summary: "Write lines that print text and numbers, run them in order, and read an error message."
level: 1
tags: [coding, python, print]
track: coding
unit: from-blocks-to-python
prerequisites: [coding.decisions-and-variables.random-numbers, coding.events-and-games.when-something-happens, coding.telling-a-computer.instructions-in-order]
sims: [code-pad]
sources:
  - { title: "The Python Tutorial, An Informal Introduction to Python", url: "https://docs.python.org/3/tutorial/introduction.html", license: "PSF-2.0", use: reference }
  - { title: "OpenStax Introduction to Python Programming, 1.2 Input/output", url: "https://openstax.org/books/introduction-python-programming/pages/1-2-input-output", license: "CC-BY-NC-SA-4.0", use: reference }
audience: ["grades 5–8"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - print words and the results of sums
> - tell text apart from a calculation
> - use an error message to find a typing mistake

## From earlier lessons

- From [Random numbers](../04-decisions-and-variables/04-random-numbers.md), unit 4: each random pick is new, and earlier picks do not change it.
- From [When something happens](../03-events-and-games/01-when-something-happens.md), unit 3: a script starts only when the event on its top block happens.
- From [Telling a computer: instructions in order](../01-telling-a-computer/01-instructions-in-order.md), unit 1: a computer follows the steps in the order they are given.

A script says "say hi", then "say bye". Which is shown first?

<details><summary>Answer</summary>

"hi".

</details>

## Start here

A friend says, "Write the words *two plus three*." Then the friend asks, "What is two plus three?" Do you write the same thing both times? You already know this one: no. The first time you copy the words, and the second time you work out 5.

Python needs to be told which of those you mean.

What will each line show?

```python
print("2 + 3")
print(2 + 3)
```

Write your guess before you run it.

## The common wrong idea

"The computer will work out what I meant."

It feels right because a person reading the same line would understand it.

The computer reads exactly what you typed. `Print` with a capital P is a different name from `print`. A missing quote or bracket stops the program before it starts.

## The idea

`print(...)` shows something on the screen. It is the `say` block for text programs. Lines run from top to bottom.

- Text inside quotes is a **string**. Python shows it unchanged.
- Without quotes, Python works it out first.

```python
print("2 + 3")
print(2 + 3)
print("Total:", 4 * 5)
```

It prints:

```text
2 + 3
5
Total: 20
```

The signs are `+`, `-`, `*` for times, and `/` for divide. As in math, `*` and `/` are worked out before `+` and `-`. A comma in `print` shows both items with a space between. A line starting with `#` is a note for people. Python skips it.

With text, `+` joins two strings with no space, so `"sun" + "set"` gives `sunset`. `*` repeats a string, so `"ab" * 3` gives `ababab`.

## Play with it

[![Code pad simulation, first program](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=print)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=print)

The program is already in the code pad. Press **Run**.

Try this:
1. Change `*` to `+`. Predict the last line first.
2. Remove the closing quote on the first line and run. Which line does the message point at?
3. Try `print("ha" * 3)`. What does times do to a string?

The program in the code pad ends with a task in its comments. Do it there, then press **Check my work** to see what is done and what is still missing. **Start over** brings the first program back.

## Worked example

This program has two mistakes.

```text
print("Ready")
Print("Set")
print("Go)
```

1. Run it. Python reports a `SyntaxError` for line 3: the string never ends. It checks the whole file's writing first, so nothing prints.
2. Add the quote: `print("Go")`.
3. Run again. Now "Ready" prints, then a `NameError` for line 2: `Print` is not a name Python knows.
4. Change it to `print`.

The exact wording of messages differs between Python versions. Read the last line and the line number.

## Your turn (faded example)

This program has two mistakes. It should print `6 cats`, `9`, and `Done`.

```text
print(2 * 3, "cats")
Print(4 + 5)
print("Done)
```

1. Run it. Python reports a `SyntaxError` for line 3, because the string never ends. Nothing prints.
2. Fix line 3: ______
3. Run again. What prints first, and which error comes next, for which line? ______
4. Fix that line: ______

<details><summary>Answer</summary>

Line 3 becomes `print("Done")`. On the next run `6 cats` prints, then a `NameError` comes for line 2, because `Print` has a capital P. Change it to `print`.

```python
print(2 * 3, "cats")
print(4 + 5)
print("Done")
```

It prints:

```text
6 cats
9
Done
```

</details>

## Say why

Why do "3 + 4" in quotes and 3 + 4 without them show different things? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Text in quotes is shown exactly as typed.
- Without quotes Python works the sum out first.

</details>

## Practice

1. What does `print("7 - 4")` show?
2. What does `print(10 - 4 - 3)` show?
3. What does `print(2 + 3 * 4)` show, and why?
4. What does `print("-" * 10)` show?
5. Write a program that draws this box using three `print` lines.

```text
+----+
|    |
+----+
```

<details><summary>Answer</summary>

1. `7 - 4`. It is inside quotes.
2. `3`. Python works left to right: 6, then 3.
3. `14`. Times comes before plus, as in math.
4. `----------`, ten dashes.
5. One `print` per row:

```python
print("+----+")
print("|    |")
print("+----+")
```

It prints:

```text
+----+
|    |
+----+
```

</details>

## Check yourself

1. What makes something a string?
2. In what order do lines run?
3. What should you read first in an error message?

<details><summary>Answer</summary>

1. The quotes around it.
2. Top to bottom.
3. The last line, which names the problem, and the line number.

</details>

## Try it outside the lesson

Today, write two `print` lines on paper, one with a sum inside quotes and one without, and say what each would show.

**Worth keeping:** text in quotes is shown as it is, and a sum without quotes is worked out first.

## Where this goes next

- [Variables and input](./02-variables.md)

## Sources and credits

The programs and exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
