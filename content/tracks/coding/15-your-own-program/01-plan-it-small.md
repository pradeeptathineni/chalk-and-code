---
id: coding.your-own-program.plan-it-small
title: "Plan it small"
summary: "Choose a program you can finish, say what it does in one line, and break it into a main function and a few small functions before writing any code."
level: 3
tags: [coding, python, project, planning]
track: coding
unit: your-own-program
prerequisites: [coding.when-things-go-wrong.hunting-bugs, coding.functions-and-tools.inputs-and-outputs, coding.when-things-go-wrong.tests, coding.keeping-and-finding-data.dictionaries]
sims: [code-pad]
sources:
  - { title: "The Python Tutorial, Defining Functions", url: "https://docs.python.org/3/tutorial/controlflow.html#defining-functions", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - say what your program does in one line
> - cut an idea down to a first version you can finish this week
> - list the functions it needs, with each one's inputs and output, before writing them

## From earlier lessons

- From [Hunting bugs](../10-when-things-go-wrong/03-hunting-bugs.md), unit 10: say what should happen, then look for the first place where it does not.
- From [Inputs and outputs](../06-functions-and-your-own-tools/02-inputs-and-outputs.md), unit 6: `return` hands a value back to the program.
- From [Tests: prove it works](../10-when-things-go-wrong/02-tests.md), unit 10: a passing test proves only the cases it checks.
- From [Dictionaries: look it up by name](../09-keeping-and-finding-data/01-dictionaries.md), unit 9: a dictionary finds a value by its key.

Which is easier to test, a function that returns its answer or one that only prints it?

<details><summary>Answer</summary>

The one that returns it.

</details>

## Start here

Which is quicker to finish, a drawing of one cat or a drawing of a whole city? You already know this one: the cat.

Open the finished example below and run it before reading on. It is a flash-card quiz: about sixty lines, one `main`, four small functions, four tests.

[![Code pad simulation, a finished example](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=project-quiz)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=project-quiz)

Read its first lines. Before any code there is one line saying what the program does. Then read `main`: it is short, and it reads almost like a description of the program, because the work is done by functions with clear names. That is what you are going to build.

## The common wrong idea

"A real project has to be big."

It feels right because the games and apps you use are enormous. Those were built by teams over years, one small working piece at a time. A first program that is small and **finished** teaches more than a big one abandoned halfway, and a finished small program can grow. Nobody can use half a program.

## The idea

**1. Pick something you want to exist.** A few that fit this course:

- a quiz on anything you know well
- a number or word guessing game
- a tool: a tip splitter, a unit converter, a study timer plan, a secret-code maker
- a text adventure with a few rooms
- a turtle drawing maker or a small catching game (after the turtle unit)

**2. Say it in one line.** "A quiz that asks five capital cities and gives a score." If you can't say it in one line, it is two programs. Pick one.

**3. Cut it to a first version.** Write down everything you imagine the program doing. Then mark each item **must**, **later**, or **never**. The first version is only the musts. A quiz must ask questions, check answers, and give a score. High-score tables, timers, and levels are later.

**4. Name the data.** What does the program have to remember? A quiz remembers a list of questions with their answers, and a score. Choose the shape: a list, a dictionary, a list of dictionaries. You know all three.

**5. List the functions.** For each one write its name, what goes in, and what comes back. Aim for functions that **take inputs and return a value** without printing or asking. Those can be tested with `assert`. Keep the printing and the `input` calls in `main` or close to it.

For the quiz:

| Function | Goes in | Comes back |
|---|---|---|
| `clean(text)` | a string | the same text in small letters with outer spaces removed |
| `is_right(answer, expected)` | two strings | `True` if they match once cleaned |
| `percent(score, total)` | two numbers | the score as a whole percent |
| `report(score, total)` | two numbers | the text "You got 2 of 3: 67%." |
| `main()` | nothing | nothing: it asks, checks, and prints |

**6. Write the plan into the file as comments.** Then the plan and the program stay together, and each comment turns into a function as you build.

## Play with it

[![Code pad simulation, your own program](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=project)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=project)

Try this:
1. Replace the first line with your one-line description.
2. Fill in the plan: three to six steps in plain words.
3. Under the plan, write a comment for each function: its name, what goes in, what comes back. Don't write the code yet.
4. Press **Run** to make sure the file still runs. If you are signed in, running it also keeps it in your notebook, so it is here when you come back.

## Worked example

A plan for a number guessing game, as it would sit at the top of the file.

```python
# Guess my number: the program picks a number from 1 to 20 and tells you higher or lower.
#
# Plan:
#   1. Pick a secret number.
#   2. Ask for a guess until it is right.
#   3. After each guess say "higher", "lower", or "got it".
#   4. At the end say how many guesses it took.
#
# Functions:
#   hint(guess, secret)   two numbers in; "higher", "lower", or "got it" out
#   to_number(text)       text in; a whole number out, or None
#   rating(count)         a number of guesses in; a short remark out
#   main()                runs the game
#
# Later: choose the range, keep a best score.

def main():
    print("Guess my number. The game is not built yet.")

main()
```

It prints:

```text
Guess my number. The game is not built yet.
```

1. The one-line description comes first. Anyone opening the file knows what it is.
2. Three of the four functions take values and return values. Only `main` talks to the person.
3. "Later" is written down so the ideas are not lost and not in the way.

## Your turn (faded example)

Here is an idea that is too big. Mark each part **must**, **later**, or **never** for a first version, then write the one-line description.

```text
A text adventure with:
  a. three rooms you can walk between
  b. a map drawn on screen
  c. things to pick up and carry
  d. a way to win
  e. saved games
  f. monsters that move around
  g. a help command
```

<details><summary>Answer</summary>

One sound choice: **must** a and d; **later** c and g; **never** (for this version) b, e, and f.

"A text adventure with three rooms where you win by finding the way out."

Yours may differ. What matters is that the must list is short enough to finish, and that it is a whole program by itself: you can start it, play it, and reach an end.

</details>

## Say why

Why plan a small first version? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- It can be finished and tested.
- A working small thing can then grow.

</details>

## Practice

1. Write a one-line description for three different programs you could make. Circle the one you most want to exist.
2. For your choice, list everything you imagine it doing. Mark each must, later, or never.
3. What data does it remember? Choose a shape for each piece and write one example value.
4. List its functions as a table: name, goes in, comes back. Which of them can be tested without typing anything?
5. Read the finished flash-card example again. Which of its functions print or ask, and which only return a value? Why is it built that way?

<details><summary>Answer</summary>

1 to 4 are yours. Check them against this list: the description is one line; the must list has no more than five items; at least three functions return a value and neither print nor ask.

5. Only `main` asks and prints. `clean`, `is_right`, `percent`, and `report` return values. That way the tests can call them and check the answers, with nobody typing.

</details>

## Check yourself

1. How long should the description of your program be?
2. What goes in the first version?
3. Which kind of function is easiest to test?

<details><summary>Answer</summary>

1. One line.
2. Only the musts: the smallest thing that is a whole program.
3. One that takes inputs and returns a value, without printing or asking.

</details>

## Try it outside the lesson

Today, write one line that says what your program will do.

**Worth keeping:** a small finished program teaches more than a big one left halfway.

## Where this goes next

- [Build it one tested step at a time](./02-build-in-steps.md)

## Sources and credits

The plan, the programs, and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
