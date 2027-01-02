---
id: coding.a-programmers-tools.ai-assistants
title: "AI assistants: a tool to check, not to trust"
summary: "What an AI coding assistant is, what it is good and bad at, and the rule for using one: never keep code you haven't read, run, and tested."
level: 3
tags: [coding, tools, ai, testing, judgment]
track: coding
unit: a-programmers-tools
prerequisites: [coding.a-programmers-tools.the-browser-inspector, coding.when-things-go-wrong.tests, coding.lists-and-text.walking-through-a-list]
sims: [code-pad]
sources:
  - { title: "NIST AI 600-1, Artificial Intelligence Risk Management Framework: Generative Artificial Intelligence Profile", url: "https://doi.org/10.6028/NIST.AI.600-1", license: "Public domain (US government work)", use: reference }
  - { title: "OpenAI Terms of Use", url: "https://openai.com/policies/row-terms-of-use/", license: "reference only", use: reference }
  - { title: "Anthropic Consumer Terms of Service", url: "https://assets.claude.com/43c13f51a6d9755341433f79cf63c966ed9200ea.pdf", license: "reference only", use: reference }
  - { title: "NSPCC, Talking to children about AI", url: "https://www.nspcc.org.uk/keeping-children-safe/online-safety/talking-to-children-about-ai/", license: "reference only", use: reference }
  - { title: "FTC, How To Recover Your Hacked Email or Social Media Account", url: "https://consumer.ftc.gov/articles/how-recover-your-hacked-email-or-social-media-account", license: "Public domain (US government work)", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - say in plain words what an AI assistant does when it writes code
> - name the jobs it helps with and the ways it goes wrong
> - check code you didn't write with the same tools you use on your own
> - decide when using one helps you learn and when it stops you learning

## From earlier lessons

- From [The browser's inspector](./04-the-browser-inspector.md), unit 12: never paste into the console what you don't understand.
- From [Tests: prove it works](../10-when-things-go-wrong/02-tests.md), unit 10: a passing test proves only the cases it checks.
- From [Walking through a list](../08-lists-and-text/02-walking-through-a-list.md), unit 8: start a best-so-far with the first item, not with 0.

Finding the largest of [-4, -2] with a best that starts at 0, what comes out?

<details><summary>Answer</summary>

0, which is wrong.

</details>

## Start here

A friend says, very firmly, that 2 plus 2 is 5. Does saying it firmly make it right? You already know this one: no.

An AI assistant wrote this function when asked for "the middle value of a list of numbers". It added a note: "This returns the median of the list." The median is the middle value when the numbers are put in order. When there is an even count of numbers there are two in the middle, and the median is halfway between them.

```python
def median(numbers):
    middle = len(numbers) // 2
    return numbers[middle]

print(median([1, 2, 3]))
```

It prints:

```text
2
```

It runs. It gives the right answer for `[1, 2, 3]`. The note sounds sure of itself. Is the function right? Before reading on, think of a list that would catch it out.

Try `[3, 1, 2]`. The middle value by size is 2, and the function gives 1, because it takes the middle **position** without putting the numbers in order. It also gets even counts wrong: for `[1, 2, 3, 4]` it gives 3, and the median is 2.5. The code was neat, the note was confident, and it was wrong in two ways.

## The common wrong idea

"The AI knows how to code, so what it writes is right."

It feels right because the answers arrive instantly, in tidy code, in a confident voice, and are often correct. An assistant has no way to **know** its code works. It doesn't run it unless it is given tools to, and it can sound exactly as sure when it is wrong as when it is right. How confident an answer sounds tells you nothing about whether it is correct. Only checking does.

## The idea

**What it is.** An AI assistant is a program trained on an enormous amount of text and code. Given the words so far, it works out which words are likely to come next, again and again, and that produces answers. It has seen so much code that the likely next words are often good code. Unless it has been given tools for it, it is not looking anything up, and it is not running your program.

**What it is good at:**

- **Explaining.** Paste an error message and ask what it means. Paste a function and ask what each line does.
- **Being the rubber duck.** Describing your problem clearly enough to ask is often how you solve it.
- **Suggesting test cases.** "What inputs might break this function?" gets a useful list of edges.
- **First drafts of things you could write yourself** and can check: a function with a clear job and tests.
- **Showing another way.** "Is there a simpler way to write this?"

**How it goes wrong:**

- **Plausible and wrong.** Code that looks right and fails at the edges, like the median.
- **Made-up parts.** It may use a function or a module (a set of ready-made tools) that doesn't exist, because the name sounded likely.
- **Out of date.** It may describe an older version of a tool.
- **It answers the question you asked,** not the one you meant, and doesn't know what your program is for.
- **It agrees too easily.** Tell it a correct answer is wrong and it will often apologize and change it.

**The rule.** Code from an assistant is code from a stranger. Before you keep a line of it:

1. **Read it.** Every line. If you can't say what a line does, you don't understand the code yet. Ask, or look it up.
2. **Run it.**
3. **Test it,** with your own tests, especially at the edges.

If it passes all three, it is yours, and you answer for it. "The AI wrote it" explains nothing when the program is wrong. Whoever puts their name on the work is responsible for it.

**Learning is different from producing.** A calculator is a fine tool for someone who can already add. Handing it to a child who is learning to add teaches them nothing. While you are learning a thing, the struggle **is** the learning: the wrong tries are where the understanding comes from. So in a lesson, do the exercise yourself. Use an assistant afterward the way you would use a good teacher: to explain what you didn't follow, or to look at your working answer and suggest what could be better. Asking it for the answer gets you the answer and skips the part you came for.

**Good sense with any online service:**

- **Don't paste secrets.** No passwords, no home address, nobody's private details. What you type is sent to a company's computers. If you already pasted a password, change it and sign out of that account on every device. It happens to people of any age. Tell someone you trust (under 18, a parent or another adult).
- **Mind the age rules.** ChatGPT requires users to be at least 13, or older where the country says so, and under 18 needs a parent's or guardian's permission. Claude requires 18. Check the rules of any other, and ask first.
- **Follow your school's rules,** and say when you used an assistant. Passing off its work as your own is the same as copying from a friend.

## Play with it

[![Code pad simulation, check the assistant's work](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=ai-check)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=ai-check)

Try this:
1. Press **Run tests**. The assistant's one test passes.
2. Write a test with a list that is out of order, and one with an even number of items. Run them and watch them fail.
3. Fix `median`. Careful: one tempting fix sorts the caller's own list, which changes data that isn't yours to change. The last check looks for that.
4. Press **Check my work**.

## Worked example

Using an assistant well, on a real task. You need a function that says whether a game nickname fits a site's rule: at least 8 characters long, with a digit in it.

1. **Write the tests first, yourself.** They are your statement of what you want, and the assistant can't get those wrong for you.

```python
def fits_rule(name):
    has_digit = False
    for letter in name:
        if letter.isdigit():
            has_digit = True
    return len(name) >= 8 and has_digit

def test_long_with_digit():
    assert fits_rule("chalkboard7")

def test_too_short():
    assert not fits_rule("abc1")

def test_no_digit():
    assert not fits_rule("chalkboard")

def test_exactly_eight():
    assert fits_rule("abcdefg1")

def test_empty():
    assert not fits_rule("")

test_long_with_digit()
test_too_short()
test_no_digit()
test_exactly_eight()
test_empty()
print("all passed")
```

It prints:

```text
all passed
```

2. **Ask for the function**, giving the rules exactly. Suppose what comes back is the `fits_rule` above.
3. **Read it.** A flag that starts `False` and turns `True` when a digit is seen: the pattern you know. `>= 8` includes exactly eight. You can explain every line.
4. **Run your tests.** Five pass, including the boundary and the empty case.
5. **Now it is yours.** If the assistant had written `> 8`, `test_exactly_eight` would have caught it, and the confident note beside the code would not have mattered.

The order is the point: your tests, then its code. The other way around, you end up writing tests that agree with whatever the code does.

## Your turn (faded example)

An assistant offers this, saying it "returns the largest number in the list". Write two tests: one it passes, and one that exposes the bug.

```text
def largest(numbers):
    best = 0
    for n in numbers:
        if n > best:
            best = n
    return best

def test_ordinary():
    assert largest([3, 9, 2]) == ______

def test_that_finds_the_bug():
    assert largest(______) == ______
```

<details><summary>Answer</summary>

Against the code as offered, `test_ordinary` passes and `test_all_negative` stops with `AssertionError`, because starting from 0 gives 0 for a list of negative numbers. Here is the fixed function with both tests:

```python
def largest(numbers):
    best = numbers[0]
    for n in numbers:
        if n > best:
            best = n
    return best

def test_ordinary():
    assert largest([3, 9, 2]) == 9

def test_all_negative():
    assert largest([-5, -2, -9]) == -2

test_ordinary()
test_all_negative()
print("all passed")
```

It prints:

```text
all passed
```

You met this bug in Unit 8. An assistant makes the same mistakes people do, because it learned from what people wrote.

</details>

## Say why

Why must you test code an assistant wrote? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- It writes likely text without running it.
- Only reading, running, and testing show that it works.

</details>

## Practice

1. In one or two sentences, what is an AI assistant doing when it writes code?
2. Sort these into "good use" and "poor use" while you are learning: asking it to explain an error message; pasting in a practice exercise and copying out the answer; asking what test cases you have missed; asking it to write your whole project; asking why your working code works.
3. An assistant gives you code that uses `list.shuffle_sort()`. Python says `AttributeError`. What happened, and what do you do?
4. You tell an assistant its correct answer is wrong, and it apologizes and changes it. What does that tell you about how to treat its answers?
5. Name two things you should never paste into an assistant.

<details><summary>Answer</summary>

1. Working out, from the words so far, which words are likely to come next, having been trained on a great deal of text and code. It isn't running the code or checking it.
2. Good: explaining an error, suggesting missed test cases, explaining why working code works. Poor: copying out an exercise answer, having it write your whole project.
3. It made up a method that doesn't exist. Look up what lists really offer, in Python's documentation or with `help(list)`, and write it with those.
4. That it follows your lead and doesn't hold on to what is true. Agreement from it is not evidence. Check with a test.
5. Passwords and private details: yours or anyone else's, such as a home address.

</details>

## Check yourself

1. What three things do you do before keeping code an assistant wrote?
2. Does a confident explanation mean the code is correct?
3. Who is responsible for code an assistant wrote, once you use it?

<details><summary>Answer</summary>

1. Read every line, run it, and test it.
2. No.
3. You are.

</details>

## Try it outside the lesson

Today, take one function you have written, think of an input that might break it, and try it.

**Worth keeping:** never keep code you haven't read, run, and tested.

## Where this goes next

- [How a machine learns from examples](./06-learning-from-examples.md)
- Back to the [Coding track](../index.md)

## Sources and credits

The programs and the exercises are original. The age rules follow OpenAI's Terms of Use and Anthropic's Consumer Terms of Service; keeping personal details out follows the NSPCC's Talking to children about AI; the steps after a pasted password follow the FTC's How To Recover Your Hacked Email or Social Media Account (all checked January 1, 2027). Listed in the front matter and in [Credits](../../../credits.md).
