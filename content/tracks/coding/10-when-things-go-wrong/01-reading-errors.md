---
id: coding.when-things-go-wrong.reading-errors
title: "Errors are messages, not verdicts"
summary: "Read an error from the bottom up, know the six errors beginners meet most, and catch the ones you can expect with try and except."
level: 2
tags: [coding, python, errors, exceptions]
track: coding
unit: when-things-go-wrong
prerequisites: [coding.keeping-and-finding-data.sorting, coding.from-blocks-to-python.variables, coding.functions-and-tools.inputs-and-outputs, coding.keeping-and-finding-data.dictionaries]
sims: [code-pad]
sources:
  - { title: "The Python Tutorial, Errors and Exceptions", url: "https://docs.python.org/3/tutorial/errors.html", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - read an error message: what kind, on which line, and what it says
> - name the six errors beginners meet most and what usually causes each
> - catch an error you expect with `try` and `except`, so the program carries on

## From earlier lessons

- From [Sorting: putting things in order](../09-keeping-and-finding-data/04-sorting.md), unit 9: `sorted` gives back a new list, but `.sort()` changes the list you have and gives back `None`.
- From [Variables and input](../05-from-blocks-to-python/02-variables.md), unit 5: typed text must be turned into a number before you do sums with it.
- From [Inputs and outputs](../06-functions-and-your-own-tools/02-inputs-and-outputs.md), unit 6: `return` hands a value back, and a function without one gives back `None`.
- From [Dictionaries: look it up by name](../09-keeping-and-finding-data/01-dictionaries.md), unit 9: a dictionary finds a value by its key.

What does x hold after x = nums.sort()?

<details><summary>Answer</summary>

None.

</details>

## Start here

A friend asks you to meet at number 12 on your street. Which house do you go to? You already know this one: number 12. A message that names a place tells you where to look.

This program stops with an error. The message opens with `Traceback`, Python's word for the trail of steps that led there. Before reading on, find three facts in the message: the kind of error, the line, and what Python says is wrong.

```text
Traceback (most recent call last):
  File "shop.py", line 8, in <module>
    print(total(prices))
  File "shop.py", line 4, in total
    result = result + price
TypeError: unsupported operand type(s) for +: 'int' and 'str'
```

The last line is the answer to all three, almost: a `TypeError`, a `+` between a whole number and text. The line above it shows where: line 4, inside `total`. Someone put a price in the list as `"3"` instead of `3`.

## The common wrong idea

"An error means I'm bad at this."

It feels right because the message is red and the program has stopped. An error message is the computer telling you, as exactly as it can, what it could not do and where. Working programmers see dozens a day. A program that stops with a clear message is far kinder than one that carries on and quietly gives a wrong answer.

## The idea

Read an error **from the bottom up**.

1. **The last line** names the kind of error and says what went wrong.
2. **The lines above** are the path Python took to get there, most recent last. Each gives a file, a line number, and the line itself. The bottom one is where it stopped. The ones above it are who called whom.
3. Go to that line. The cause is on it or just before it.

The code pad shows the same three facts in its own words: the kind, the line, and a plain hint.

Six kinds cover most of what you will meet:

| Error | Python couldn't… | Usual cause |
|---|---|---|
| `SyntaxError` | read the program at all | a missing `:`, bracket, or quote. If the line named looks right, check the one before it |
| `NameError` | find a name | a spelling slip, or using a name before giving it a value |
| `TypeError` | do that with those kinds of value | text where a number is needed, or the wrong number of inputs to a function |
| `ValueError` | use that particular value | `int("twelve")` |
| `IndexError` | reach that position | going one past the end of a list |
| `KeyError` | find that key | asking a dictionary for a key it doesn't have |

Some errors are your mistake to fix. Others will happen however well you write, because they depend on what someone types. Those you **catch**:

```python
def to_number(text):
    try:
        return int(text)
    except ValueError:
        return None

print(to_number("12"))
print(to_number("twelve"))
```

It prints:

```text
12
None
```

Python tries the lines under `try`. If one of them raises a `ValueError` (runs into that error), it jumps to the lines under `except ValueError` and carries on from there. If nothing goes wrong, the `except` part is skipped.

`None` is Python's value for "nothing here". A function that can't give a real answer often gives back `None`, and the caller checks for it with `is None`.

Always name the error you expect. A bare `except:` catches everything, including the spelling slip you made on the next line, and then you have a program that is wrong and silent about it.

## Play with it

[![Code pad simulation, catching what goes wrong](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=errors)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=errors)

Try this:
1. Run it. Read the error: which kind, which line, and which call caused it?
2. Make `to_number` catch that error and give back `None`.
3. Run again. A different error stops it now. Fix `share`, then press **Check my work**.

## Worked example

Keep asking until the person types a whole number from 1 to 10.

<!-- typed: ten | 42 | 7 -->

```python
def ask_number(low, high):
    while True:
        text = input(f"A number from {low} to {high}: ")
        try:
            number = int(text)
        except ValueError:
            print("That isn't a whole number.")
            continue
        if low <= number <= high:
            return number
        print("That is out of range.")

print("You chose", ask_number(1, 10))
```

With `ten`, then `42`, then `7` typed, it prints this (the typing itself is left out):

```text
A number from 1 to 10: That isn't a whole number.
A number from 1 to 10: That is out of range.
A number from 1 to 10: You chose 7
```

1. `while True` loops until a `return` ends the function.
2. Only the one risky line is inside `try`. `continue` goes back to the top of the loop to ask again.
3. A wrong range is not an error to Python, so an ordinary `if` handles it.

Every program that takes typed input needs a function like this one. Keep it.

## Your turn (faded example)

Finish `price_of` so a missing item gives 0 instead of stopping the program.

```text
prices = {"apple": 3, "pear": 4}

def price_of(item):
    try:
        return prices[item]
    except ______:
        return ______

print(price_of("pear"), price_of("mango"))
```

<details><summary>Answer</summary>

```python
prices = {"apple": 3, "pear": 4}

def price_of(item):
    try:
        return prices[item]
    except KeyError:
        return 0

print(price_of("pear"), price_of("mango"))
```

It prints:

```text
4 0
```

`prices.get(item, 0)` does the same in one line. `try` and `except` earn their place when there is no such shortcut.

</details>

## Say why

Why read an error from the last line up? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The last line says what failed.
- The lines above say how the program got there.

</details>

## Practice

1. Name the kind of error each line causes: `print(scroe)` when the name is `score`; `"5" + 5`; `[1, 2, 3][3]`; `int("3.5")`.
2. A message names line 12, and line 12 looks fine. Where do you look next, and for what?
3. What does this print?

```python
try:
    numbers = [1, 2, 3]
    print(numbers[5])
    print("after")
except IndexError:
    print("no such position")
print("done")
```

4. Write `safe_average(numbers)` that gives the average, or `None` for an empty list. Do it once with `try` and `except ZeroDivisionError`, and once with an `if`. Which reads better?
5. Why is this a bad idea?

```text
try:
    run_the_whole_game()
except:
    pass
```

<details><summary>Answer</summary>

1. `NameError`, `TypeError`, `IndexError`, `ValueError`.
2. The lines before it, for where the trouble started: a name given the wrong value, or a bracket or quote that was never closed.
3. The error jumps past `"after"`:

```text
no such position
done
```

4. Both work. The `if` says what you mean more directly:

```python
def safe_average(numbers):
    if len(numbers) == 0:
        return None
    return sum(numbers) / len(numbers)

print(safe_average([4, 6]), safe_average([]))
```

It prints:

```text
5.0 None
```

5. It hides every error in the whole game, including your own mistakes, and does nothing about them. The game just stops working with no message to read.

</details>

## Check yourself

1. Which line of an error message do you read first?
2. Which error do you get for a misspelled name?
3. What does `except ValueError:` do when no error happens?

<details><summary>Answer</summary>

1. The last one.
2. `NameError`.
3. Nothing. It is skipped.

</details>

## Try it outside the lesson

Today, take one error name from this lesson and write a line of code that would cause it.

**Worth keeping:** read an error from the last line up.

## Where this goes next

- [Tests: prove it works](./02-tests.md)

## Sources and credits

The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
