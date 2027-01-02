---
id: coding.when-things-go-wrong.tests
title: "Tests: prove it works"
summary: "Write small test functions that check your code for you, choose the cases that find bugs, and run them every time you change something."
level: 3
tags: [coding, python, testing]
track: coding
unit: when-things-go-wrong
prerequisites: [coding.when-things-go-wrong.reading-errors, coding.functions-and-tools.reusing-code, coding.functions-and-tools.inputs-and-outputs, coding.lists-and-text.working-with-text]
sims: [code-pad]
sources:
  - { title: "pytest documentation, Get Started", url: "https://docs.pytest.org/en/stable/getting-started.html", license: "MIT", use: reference }
  - { title: "Python Standard Library, unittest", url: "https://docs.python.org/3/library/unittest.html", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - write a test: a small function that checks another function with `assert`
> - choose test cases at the edges, where bugs live
> - use tests to change code without breaking it

## From earlier lessons

- From [Errors are messages, not verdicts](./01-reading-errors.md), unit 10: read an error from the last line up.
- From [Reusing your code](../06-functions-and-your-own-tools/03-reusing-code.md), unit 6: `assert` stops the program when what it is told is false.
- From [Inputs and outputs](../06-functions-and-your-own-tools/02-inputs-and-outputs.md), unit 6: `return` hands a value back to the program.
- From [Working with text](../08-lists-and-text/03-working-with-text.md), unit 8: a string method hands back new text.

Which line of an error report says what failed?

<details><summary>Answer</summary>

The last one.

</details>

## Start here

Apples cost 2 each. What should 3 apples cost? You already know this one: 6. If the receipt says 5, you know something is wrong, because you worked out the answer first.

You wrote a function that works out a game score. You tried it once, it looked right, and you moved on. Three weeks later you change it to add a bonus. How do you know the old scores are still right?

You could try them all again by hand, every time, forever. Or you could write the checks down once, as code, and let the computer run them in a second.

## The common wrong idea

"I ran it and it worked, so it works."

It feels right because you saw the right answer with your own eyes. You saw it for one input. A function that says 2024 is a leap year can still be wrong about 1900. And code that worked yesterday can be broken by today's change somewhere else. "It worked when I tried it" is one data point. A set of tests is a standing proof that you can run again.

## The idea

A **test** is a function whose name starts with `test_`. It calls your code and uses `assert` to state what must be true.

```python
def clamp(value, low, high):
    if value < low:
        return low
    if value > high:
        return high
    return value

def test_inside_stays():
    assert clamp(5, 0, 10) == 5

def test_below_goes_to_low():
    assert clamp(-3, 0, 10) == 0

def test_above_goes_to_high():
    assert clamp(99, 0, 10) == 10

test_inside_stays()
test_below_goes_to_low()
test_above_goes_to_high()
print("all passed")
```

It prints:

```text
all passed
```

`assert` does nothing when what follows is true, and stops with `AssertionError` when it is false. So a test that finishes quietly has passed.

In the code pad, **Run tests** finds every function whose name starts with `test_`, runs each one, and lists which passed and which failed. On a computer, a tool called **pytest** does the same for a whole folder of files. The naming rule is the same in both, so tests you write here run there unchanged.

**Which cases?** One test of an ordinary value proves little. Bugs live at the edges:

- **The ordinary case.** 5 between 0 and 10.
- **Each boundary.** Exactly 0 and exactly 10. Is the edge in or out?
- **Just outside.** -1 and 11.
- **The empty or zero case.** An empty list, empty text, 0.
- **The odd one.** A negative number, a repeated value, a single item.

Give each test a name that says what it checks. When `test_empty_list_gives_zero` fails, the name has told you what broke before you read a line of code.

**Tests let you change code.** Once the tests pass, you can rewrite the inside of a function any way you like, press Run tests, and know within a second whether it still does its job. Many programmers write the test first, watch it fail, then write the code that makes it pass. A test you have never seen fail might not be testing anything.

## Play with it

[![Code pad simulation, tests find the bug](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=tests)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=tests)

Try this:
1. Press **Run tests**. One test, and it passes. The function is still wrong.
2. Write three more tests: 1900 is not a leap year, 2000 is, 2023 is not. Run them and watch one fail.
3. Fix `is_leap` until every test passes. Then press **Check my work**.

## Worked example

`middle` should give the middle item of a list. Write the tests first, then find out what they catch.

```python
def middle(items):
    return items[len(items) // 2]

def test_odd_length():
    assert middle([1, 2, 3]) == 2

def test_single_item():
    assert middle([7]) == 7

def test_even_length_takes_the_later_one():
    assert middle([1, 2, 3, 4]) == 3

test_odd_length()
test_single_item()
test_even_length_takes_the_later_one()
print(middle("chalk"))
```

It prints:

```text
a
```

1. The even-length test forced a decision the code had made by accident: with four items, which is "the middle"? The test writes the decision down.
2. One case is still missing: the empty list. `middle([])` stops with `IndexError`. Whether that is right is another decision. If it should give `None`, write that test, watch it fail, and add an `if`.
3. Writing tests is how you find the questions you hadn't asked.

## Your turn (faded example)

Finish the two tests for `initials`, the function you wrote in Working with text. Code you already have is the first thing worth testing.

```text
def initials(name):
    letters = ""
    for word in name.split():
        letters += word[0].upper()
    return letters

def test_two_words():
    assert initials("ada lovelace") == ______

def test_empty_name():
    assert initials("") == ______

test_two_words()
test_empty_name()
print("all passed")
```

<details><summary>Answer</summary>

```python
def initials(name):
    letters = ""
    for word in name.split():
        letters += word[0].upper()
    return letters

def test_two_words():
    assert initials("ada lovelace") == "AL"

def test_empty_name():
    assert initials("") == ""

test_two_words()
test_empty_name()
print("all passed")
```

It prints:

```text
all passed
```

The empty name works because `"".split()` is an empty list, so the loop never runs. The test proves it, and will tell you if a later change breaks it.

</details>

## Say why

Why doesn't a passing test show a program is right? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- It checks only the cases written in it.
- So choose cases where the behavior changes, and run them after every edit.

</details>

## Practice

1. What happens when Python runs `assert 2 + 2 == 5`? And `assert 2 + 2 == 4`?
2. List five test cases for `biggest(numbers)`, which gives the largest number in a list. Say what each is for.
3. This function is wrong at both of its edges. Which two ages find the bugs, and what is the fix?

```text
def is_teen(age):
    return age > 13 and age < 19
```

4. Take `count_vowels(text)` from Working with text, or write it again, and write three tests for it, including one for text with capital letters. Run them.
5. A friend says, "My tests all pass, so my program has no bugs." What is wrong with that?

<details><summary>Answer</summary>

1. The first stops with `AssertionError`. The second does nothing.
2. For example: `[3, 9, 2]` (ordinary), `[5]` (single item), `[-5, -2, -9]` (all negative, which catches starting from 0), `[4, 4]` (repeats), and `[]` (empty: decide what should happen).
3. Thirteen and nineteen. Both are teens, and `is_teen(13)` and `is_teen(19)` both give `False`. Use `age >= 13 and age <= 19`. One test at each edge would have caught both.
4. One way:

```python
def count_vowels(text):
    count = 0
    for letter in text.lower():
        if letter in "aeiou":
            count += 1
    return count

def test_plain():
    assert count_vowels("banana") == 3

def test_capitals():
    assert count_vowels("AEIOU") == 5

def test_empty():
    assert count_vowels("") == 0

test_plain()
test_capitals()
test_empty()
print("all passed")
```

It prints:

```text
all passed
```

5. Tests only show what they check. Passing tests mean no bug in those cases. The cases nobody thought of are still open, which is why the edge list matters.

</details>

## Check yourself

1. How does a test function's name have to start?
2. What does a passing `assert` do?
3. Name two kinds of edge case worth testing.

<details><summary>Answer</summary>

1. With `test_`.
2. Nothing. The program carries on.
3. Any two of: a boundary value, just outside the boundary, empty or zero, a single item, negatives, repeats.

</details>

## Try it outside the lesson

Today, work out one answer in your head, such as the change from a payment, before you look at what the receipt or the calculator says.

**Worth keeping:** a passing test proves only the cases it checks.

## Where this goes next

- [Hunting bugs](./03-hunting-bugs.md)

## Sources and credits

The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
