---
id: coding.your-own-program.build-in-steps
title: "Build it one tested step at a time"
summary: "Turn the plan into a program by adding one small function at a time, each with a test, so the program works at the end of every step."
level: 3
tags: [coding, python, project, testing]
track: coding
unit: your-own-program
prerequisites: [coding.your-own-program.plan-it-small, coding.when-things-go-wrong.tests, coding.when-things-go-wrong.hunting-bugs, coding.when-things-go-wrong.reading-errors]
sims: [code-pad]
sources:
  - { title: "pytest documentation, Get Started", url: "https://docs.pytest.org/en/stable/getting-started.html", license: "MIT", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - build a program in steps that each end with something that runs
> - write a function and its test together
> - keep a working copy to go back to when a change goes wrong

## From earlier lessons

- From [Plan it small](./01-plan-it-small.md), unit 16: a small finished program teaches more than a big one left halfway.
- From [Tests: prove it works](../10-when-things-go-wrong/02-tests.md), unit 10: a passing test proves only the cases it checks.
- From [Hunting bugs](../10-when-things-go-wrong/03-hunting-bugs.md), unit 10: say what should happen, then look for the first place where it does not.
- From [Errors are messages, not verdicts](../10-when-things-go-wrong/01-reading-errors.md), unit 10: try and except catch a failure you expect.

What should your first version be?

<details><summary>Answer</summary>

Small enough to finish and test.

</details>

## Start here

You build a tower one block at a time, and it falls just as you add the fifth block. Which block do you check first? You already know this one: the fifth.

Two people build the same game. The first writes all 80 lines, then presses Run for the first time, and gets an error on line 12. After fixing it there is another on line 30, then a wrong answer with no error at all. Somewhere in 80 untested lines are an unknown number of bugs.

The second writes one function, 5 lines, with a test. Runs it. Writes the next. When something breaks, the bug is in the last 5 lines, because everything before them was working a minute ago.

Both write the same 80 lines. Only one of them knows where to look.

## The common wrong idea

"Testing as I go will slow me down."

It feels right because a test is extra typing. The typing is seconds. What takes hours is hunting a bug through code you have never seen work. Small steps move the hunt from "anywhere" to "the last thing I touched".

## The idea

Work in a loop. Each trip around is a few minutes.

1. **Pick the next function** from your plan. Start with ones that return a value.
2. **Write a test for it first.** What should it give for an ordinary input, and for an edge?
3. **Write the function.** Press **Run tests**.
4. **When it passes, use it** from `main`, and press **Run** to see the program do one more thing than before.
5. **Keep a copy** of the working program. Then go around again.

Three rules make the loop work:

- **The program runs at the end of every step.** It does less than the finished one, but what is there works. If you must stop for the day, you stop with a working program.
- **One change at a time.** If you change three things and it breaks, you have three suspects.
- **When a step goes wrong and you can't see why, go back.** Return to the last working copy and take a smaller step. That is not giving up. It is the fastest way forward.

`main` grows last. At first it can call one function and print the result. By the end it is the short description of your program that you saw in the flash-card example.

When something you didn't plan for comes up, and it will, add it to the plan as a comment before writing it. If it is a "later", leave it there.

## Play with it

[![Code pad simulation, your own program](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=project)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=project)

Try this:
1. Your plan from the last lesson should be here. If the pad shows the blank starter, paste your plan in.
2. Take the first function from your plan around the loop: test, function, **Run tests**, use it in `main`, **Run**.
3. Press **Keep a copy** after each step that works.
4. Press **Check my work** now and then. It shows how much of the finished shape is in place: `main`, three other functions, three tests, all passing.

## Worked example

The first two trips around the loop for the guessing game.

**Trip 1: `hint`.** The test comes first and says what is wanted.

```python
def hint(guess, secret):
    if guess < secret:
        return "higher"
    if guess > secret:
        return "lower"
    return "got it"

def test_hint():
    assert hint(3, 10) == "higher"
    assert hint(15, 10) == "lower"
    assert hint(10, 10) == "got it"

def main():
    print(hint(3, 10))

test_hint()
main()
```

It prints:

```text
higher
```

The game can't be played yet, but it runs, and one piece is proved.

**Trip 2: `to_number`,** so a typed guess that isn't a number can't stop the game. The loop in `main` arrives with it.

<!-- typed: ten | 5 | 12 -->

```python
def hint(guess, secret):
    if guess < secret:
        return "higher"
    if guess > secret:
        return "lower"
    return "got it"

def to_number(text):
    try:
        return int(text)
    except ValueError:
        return None

def test_hint():
    assert hint(3, 10) == "higher"
    assert hint(15, 10) == "lower"
    assert hint(10, 10) == "got it"

def test_to_number():
    assert to_number("12") == 12
    assert to_number("ten") is None

def main():
    secret = 12
    count = 0
    while True:
        guess = to_number(input("Your guess: "))
        if guess is None:
            print("Type a whole number.")
            continue
        count += 1
        print(hint(guess, secret))
        if guess == secret:
            break
    print("That took", count, "guesses.")

test_hint()
test_to_number()
main()
```

With `ten`, then `5`, then `12` typed, it prints this (the typing itself is left out):

```text
Your guess: Type a whole number.
Your guess: higher
Your guess: got it
That took 2 guesses.
```

1. The secret is fixed at 12 for now. A fixed secret lets you check the game by hand. `random.randint(1, 20)` goes in on a later trip, as one change.
2. `break` leaves the loop. The bad guess was not counted, a decision the plan didn't mention, so it gets a line in the plan.
3. Two functions, two tests, and a game that can be played. The next trip adds `rating`.

## Your turn (faded example)

Trip 3 adds `rating`: 1 to 3 guesses is "Sharp!", 4 to 6 is "Good.", and more is "Got there." Finish the test first, then the function.

```text
def rating(count):
    if count <= ______:
        return "Sharp!"
    if count <= ______:
        return "Good."
    return "Got there."

def test_rating():
    assert rating(1) == "Sharp!"
    assert rating(3) == ______
    assert rating(4) == ______
    assert rating(6) == ______
    assert rating(7) == "Got there."

test_rating()
print(rating(5))
```

<details><summary>Answer</summary>

```python
def rating(count):
    if count <= 3:
        return "Sharp!"
    if count <= 6:
        return "Good."
    return "Got there."

def test_rating():
    assert rating(1) == "Sharp!"
    assert rating(3) == "Sharp!"
    assert rating(4) == "Good."
    assert rating(6) == "Good."
    assert rating(7) == "Got there."

test_rating()
print(rating(5))
```

It prints:

```text
Good.
```

The tests sit on both sides of each boundary, 3 and 4, 6 and 7, where a `<` typed for `<=` would hide.

</details>

## Say why

Why keep the program working at the end of every step? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- If it worked a step ago, the new fault is in what you just changed.
- That makes it quick to find.

</details>

## Practice

1. Take the first function in your plan around the loop.
2. Take the second and third around. After each, run the whole program.
3. Break one of your functions on purpose: change a `<` to `<=`. Do your tests notice? If not, which test is missing?
4. Your program has grown. Read `main` out loud. Does it read like a description of the program? If a stretch of it takes more than a few lines to do one job, move that job into a function with a name.
5. Press **Check my work**. Which checks are still open, and which trip around the loop will close each?

<details><summary>Answer</summary>

These are yours. Signs it is going well: you press Run tests every few minutes; a failing test points at code you wrote in the last few minutes; `main` is getting clearer as it grows, not murkier.

If a test doesn't notice the break in question 3, add a test at that boundary. You have just found a case your tests weren't watching.

</details>

## Check yourself

1. What should be true of your program at the end of every step?
2. A change breaks the program and you can't see why. What do you do?
3. Why write the test before the function?

<details><summary>Answer</summary>

1. It runs, and every test passes.
2. Go back to the last working copy and take a smaller step.
3. It makes you decide what the function should do before you write it, and you see the test fail first, so you know it can.

</details>

## Try it outside the lesson

Today, take one function from your plan, write one test for it, and make it pass.

**Worth keeping:** keep the program working at the end of every step.

## Where this goes next

- [Let someone use it](./03-let-someone-use-it.md)

## Sources and credits

The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
