---
id: coding.your-own-program.let-someone-use-it
title: "Let someone use it"
summary: "Watch another person run your program without helping, write down where they get stuck, and fix the program instead of explaining it."
level: 3
tags: [coding, python, project, usability]
track: coding
unit: your-own-program
prerequisites: [coding.your-own-program.build-in-steps, coding.when-things-go-wrong.reading-errors, coding.lists-and-text.working-with-text]
sims: [code-pad]
sources:
  - { title: "The Python Tutorial, Errors and Exceptions", url: "https://docs.python.org/3/tutorial/errors.html", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - run a five-minute test of your program with another person
> - tell apart what they said from what they did
> - make the program handle whatever a person types

## From earlier lessons

- From [Build it one tested step at a time](./02-build-in-steps.md), unit 16: keep the program working at the end of every step.
- From [Errors are messages, not verdicts](../10-when-things-go-wrong/01-reading-errors.md), unit 10: check what was typed, and ask again.
- From [Working with text](../08-lists-and-text/03-working-with-text.md), unit 8: `strip` and `lower` give back a cleaned-up copy of typed text.

A new step breaks the program. Where do you look first?

<details><summary>Answer</summary>

At what that step changed.

</details>

## Start here

A form asks "How old are you?" and someone writes "blue". Does that answer the question? You already know this one: no.

Your program works. You have run it thirty times. Here is the catch: every one of those thirty times, the person at the keyboard was the one person on Earth who already knows what to type.

Hand it to someone else and watch. Within a minute they will type something you never thought of, or sit looking at a prompt that is perfectly clear to you. Nothing else teaches you as much about your own program.

## The common wrong idea

"If they get stuck, I'll just explain it."

It feels right because explaining is kind and quick. You won't be there next time. The program has to do the explaining by itself: through its prompts, its messages, and what it does with a wrong answer. Each time you feel the urge to say something to your tester, you have found a line the program should print.

## The idea

**The test takes five minutes.**

1. Ask one person. A parent, a brother or sister, a friend. Say: "I'm testing my program, not you. Nothing you do is wrong."
2. Give them one sentence about what it is. Then **stop talking**.
3. Watch. Keep a sheet of paper and write down three kinds of thing:
   - where they **paused** or looked unsure
   - what they **typed** that you didn't expect
   - anything that **stopped** the program or gave a wrong answer
4. When they finish, ask two questions: "What was confusing?" and "What did you expect to happen that didn't?"
5. Say thank you. Don't defend the program. If you argue, they stop telling you what went wrong.

What people **do** is better evidence than what they **say**. Someone who says "it's good" after pausing for ten seconds at the first prompt has told you about the first prompt.

**Then fix the program, in this order.**

1. **Anything that stopped it.** A program must never stop with an error because of what a person typed. Use the `ask_number` idea from the errors lesson: check the input, say what was wrong in plain words, and ask again.
2. **Prompts that made them pause.** Say what to type: `Your guess (a number from 1 to 20): ` beats `Guess: `.
3. **Answers that were right but not accepted.** "Paris ", "paris", and "PARIS" are all right. Clean up text before comparing it.
4. **How it starts and ends.** One line at the start says what this is and how to play. The end says it is the end.

Each fix goes round the same loop as before: a test where one can be written, the change, Run tests, Run.

Then test again, with a **different** person if you can. The first tester now knows too much.

## Play with it

[![Code pad simulation, your own program](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=project)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=project)

Try this:
1. Before anyone else tries it, be a careless user yourself. At every prompt press Enter with nothing typed. Then type a word where a number is wanted, and a huge number. Fix whatever stops the program.
2. Hand it to someone. Watch, write, don't talk.
3. Fix the top item on your sheet. Run your tests. Press **Keep a copy**.

## Worked example

A tester played the guessing game from the last lesson. The sheet says:

- Paused at "Your guess:". Asked "between what and what?"
- Typed `twelve`. The program said "Type a whole number." Fine.
- Typed `50`. The program said "lower", and they kept going higher than 20 for three more guesses.
- At the end, sat waiting. Wasn't sure it had finished.

Three fixes, each one a small change:

<!-- typed: 50 | 12 -->

```python
LOW = 1
HIGH = 20

def to_number(text):
    try:
        return int(text)
    except ValueError:
        return None

def in_range(number):
    return LOW <= number <= HIGH

def test_in_range():
    assert in_range(1) and in_range(20)
    assert not in_range(0) and not in_range(21)

def main():
    secret = 12
    print("I am thinking of a number from", LOW, "to", HIGH)
    while True:
        guess = to_number(input("Your guess (" + str(LOW) + " to " + str(HIGH) + "): "))
        if guess is None or not in_range(guess):
            print("Type a whole number from", LOW, "to", HIGH)
            continue
        if guess == secret:
            break
        if guess < secret:
            print("higher")
        else:
            print("lower")
    print("Got it! Thanks for playing.")

test_in_range()
main()
```

With `50`, then `12` typed, it prints this (the typing itself is left out):

```text
I am thinking of a number from 1 to 20
Your guess (1 to 20): Type a whole number from 1 to 20
Your guess (1 to 20): Got it! Thanks for playing.
```

1. The range is said once at the start and again in every prompt.
2. `in_range` is a new small function with a test on both sides of each boundary.
3. `LOW` and `HIGH` are named once at the top, in capitals, a common way to mark values that don't change. To make the game 1 to 100, change one line.
4. The last line says the game is over.

## Your turn (faded example)

A tester of a quiz typed `yes please` at "Play again? (y/n)". Finish `wants_again` so that anything starting with y or Y means yes.

```text
def wants_again(text):
    text = text.strip().______()
    return text.startswith(______)

print(wants_again("y"), wants_again("Yes please"), wants_again(" no"), wants_again(""))
```

<details><summary>Answer</summary>

```python
def wants_again(text):
    text = text.strip().lower()
    return text.startswith("y")

print(wants_again("y"), wants_again("Yes please"), wants_again(" no"), wants_again(""))
```

It prints:

```text
True True False False
```

The empty answer counts as no. That is a decision, and a test should record it.

</details>

## Say why

Why watch someone else use your program? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- You already know what to type.
- Their stumbles show where the program fails to explain itself.

</details>

## Practice

1. Be the careless user: at each prompt in your program try nothing, a word, a huge number, and a negative number. List what happened.
2. Run the five-minute test with one person. Write your sheet.
3. Sort the sheet: what stopped the program, what made them pause, what right answers were refused, how it started and ended.
4. Fix the top item, with a test if one can be written.
5. A tester says "it's fine" but took three tries to get past the first prompt. What do you change, and why?

<details><summary>Answer</summary>

1 to 4 are yours. A good sheet has at least three things on it. If yours is empty, your tester was being polite or you were helping. Try someone younger. They are less polite.

5. The first prompt. What they did is the evidence. Say in the prompt exactly what to type, and accept more forms of a right answer.

</details>

## Check yourself

1. What do you say while your tester is using the program?
2. Which problems do you fix first?
3. Why test with a different person the second time?

<details><summary>Answer</summary>

1. Nothing.
2. Anything that stopped the program or gave a wrong answer.
3. The first person has already learned how the program works, so they won't get stuck where a new person would.

</details>

## Try it outside the lesson

Today, ask one person to try your program, and write down where they pause without helping them.

**Worth keeping:** fix the program instead of explaining it.

## Where this goes next

- [Keep it and run it on your own computer](./04-keep-and-run.md)

## Sources and credits

Watching a person use the thing without helping is the common way to test anything people use. The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
