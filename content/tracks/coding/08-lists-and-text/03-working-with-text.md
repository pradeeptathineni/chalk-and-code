---
id: coding.lists-and-text.working-with-text
title: "Working with text"
summary: "Read letters by position, slice out a part, and use string methods to clean, split, and join text."
level: 2
tags: [coding, python, strings]
track: coding
unit: lists-and-text
prerequisites: [coding.lists-and-text.walking-through-a-list, coding.functions-and-tools.inputs-and-outputs, coding.lists-and-text.lists, coding.from-blocks-to-python.for-and-while]
sims: [code-pad]
sources:
  - { title: "The Python Tutorial, 3.1.2 Text", url: "https://docs.python.org/3/tutorial/introduction.html#text", license: "PSF-2.0", use: reference }
  - { title: "Python Standard Library, String Methods", url: "https://docs.python.org/3/library/stdtypes.html#string-methods", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - read a letter by its index and cut out a slice
> - clean up typed text with `strip`, `lower`, and `replace`
> - split a sentence into a list of words and join a list back into text

## From earlier lessons

- From [Walking through a list](./02-walking-through-a-list.md), unit 8: start a best-so-far with the first item, not with 0.
- From [Inputs and outputs](../06-functions-and-your-own-tools/02-inputs-and-outputs.md), unit 6: `return` hands a value back to the program.
- From [Lists: many values, one name](./01-lists.md), unit 8: the first item is at position 0.
- From [for and while](../05-from-blocks-to-python/04-for-and-while.md), unit 5: a `for` loop can count with range.

In word = ["c", "a", "t"], what is at position 0?

<details><summary>Answer</summary>

"c".

</details>

## Start here

A friend's quiz asks for the capital of France, and your friend writes `paris` with a small p. Is the city right? You already know this one: yes.

Now a program asks the same question. One person types `Paris`, another `paris`, a third ` Paris ` with spaces. All three are right. To a computer these are three different pieces of text. What would you do to each answer before comparing it?

## The common wrong idea

"`name.upper()` changes `name`."

It feels right because a list's `append` really does change the list. Text can't be changed once it is made. A string method makes a **new** string and hands it back. If you don't store or print what it hands back, nothing happens.

```python
name = "ana"
name.upper()
print(name)
name = name.upper()
print(name)
```

It prints:

```text
ana
ANA
```

## The idea

A piece of text is called a **string**. It behaves like a list of letters: it has a length, positions that start at 0, and a `for` loop can walk through it.

```python
word = "python"
print(len(word), word[0], word[-1])
for letter in "abc":
    print(letter)
```

It prints:

```text
6 p n
a
b
c
```

A **slice** cuts out a part. `word[a:b]` starts at position `a` and stops **before** position `b`. Leave a side empty to mean "from the start" or "to the end".

```python
word = "python"
print(word[0:2], word[2:], word[:3], word[-3:])
```

It prints:

```text
py thon pyt hon
```

Slices work on lists in the same way.

Strings come with tools called **methods**. You write them after a dot.

```python
answer = "  Paris "
print(answer.strip())
print(answer.strip().lower())
print("a-b-c".replace("-", " "))
print("banana".count("a"), "banana".find("n"))
print("wow".startswith("w"), "42".isdigit())
```

It prints:

```text
Paris
paris
a b c
3 2
True True
```

`count` says how many times a piece appears, and `find` gives the position of its first appearance. `startswith` and `isdigit` answer `True` or `False`: does the text start this way, and is it all digits?

Two methods connect strings and lists. `split` cuts text into a list, and `join` glues a list into text.

```python
sentence = "the quick brown fox"
words = sentence.split()
print(words, len(words))
print("-".join(words))
print("2026-12-31".split("-"))
```

It prints:

```text
['the', 'quick', 'brown', 'fox'] 4
the-quick-brown-fox
['2026', '12', '31']
```

To put values into text, an **f-string** is the clearest way. Put `f` before the quote and names inside `{ }`.

```python
name = "Ana"
score = 7
print(f"{name} has {score} points, {10 - score} to go.")
```

It prints:

```text
Ana has 7 points, 3 to go.
```

## Play with it

[![Code pad simulation, working with text](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=text)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=text)

Try this:
1. Run the program. `same(" paris ", "Paris")` says `False`. Change `same` so it ignores capitals and spaces around the answer.
2. Write `initials`, so that `initials("ada lovelace")` gives `"AL"`. Split the name, then walk through the words.
3. Press **Check my work**. Then try `"abc"[0] = "z"` on a line of its own and read the error.

## Worked example

Is a word a palindrome, the same forward and backward, like "level"?

```python
def is_palindrome(text):
    letters = text.lower().replace(" ", "")
    return letters == letters[::-1]

print(is_palindrome("Level"))
print(is_palindrome("Never odd or even"))
print(is_palindrome("Python"))
```

It prints:

```text
True
True
False
```

1. Capitals and spaces shouldn't matter, so clean first: lower-case everything and remove the spaces.
2. `letters[::-1]` is a slice with a step of −1. It walks backward, which reverses the string.
3. `==` compares the two strings letter by letter and gives `True` or `False`, which the function returns as it is.

## Your turn (faded example)

Finish `count_vowels` so it counts the letters a, e, i, o, and u.

```text
def count_vowels(text):
    count = 0
    for letter in ______:
        if letter in "aeiou":
            ______
    return count

print(count_vowels("Education"))
```

<details><summary>Answer</summary>

```python
def count_vowels(text):
    count = 0
    for letter in text.lower():
        if letter in "aeiou":
            count += 1
    return count

print(count_vowels("Education"))
```

It prints:

```text
5
```

`in` asks whether the letter appears anywhere in `"aeiou"`. Without `.lower()` the capital E would be missed.

</details>

## Say why

Why does name.upper() seem to do nothing on a line by itself? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Text can't be changed.
- The method hands back new text, which is lost unless you store or use it.

</details>

## Practice

1. With `s = "keyboard"`, what are `s[0]`, `s[3:6]`, `s[:3]`, and `s[-1]`?
2. What does this print?

```python
text = "Hello"
text.replace("H", "J")
print(text)
print(text.replace("H", "J"))
```

3. Turn `"milk, eggs, rice"` into the list `['milk', 'eggs', 'rice']`.
4. Write `shout(text)` that returns the text in capitals with `!` at the end, so `shout("stop")` gives `"STOP!"`.
5. Write `longest(words)` that returns the longest word in a list. Use it on a sentence you split.

<details><summary>Answer</summary>

1. `"k"`, `"boa"`, `"key"`, and `"d"`.
2. The first `replace` makes a new string that nobody keeps:

```text
Hello
Jello
```

3. Split on the comma and the space together:

```python
print("milk, eggs, rice".split(", "))
```

It prints:

```text
['milk', 'eggs', 'rice']
```

4. Make the new string and return it:

```python
def shout(text):
    return text.upper() + "!"

print(shout("stop"))
```

It prints:

```text
STOP!
```

5. Best so far, comparing lengths:

```python
def longest(words):
    best = words[0]
    for word in words:
        if len(word) > len(best):
            best = word
    return best

print(longest("the quick brown fox jumped".split()))
```

It prints:

```text
jumped
```

</details>

## Check yourself

1. What does `"hello"[1:3]` give?
2. Does `text.lower()` change `text`?
3. Which method turns a sentence into a list of words?

<details><summary>Answer</summary>

1. `"el"`: positions 1 and 2. The slice stops before 3.
2. No. It hands back a new string. Write `text = text.lower()` to keep it.
3. `split`.

</details>

## Try it outside the lesson

Today, write one word three ways, with different capitals and spaces, and say what you would change to make them match.

**Worth keeping:** a string method hands back new text, so store it if you want to keep it.

## Where this goes next

- [Loops inside loops](./04-loops-inside-loops.md)

## Sources and credits

The programs and exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
