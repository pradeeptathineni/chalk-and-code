---
id: coding.keeping-and-finding-data.dictionaries
title: "Dictionaries: look it up by name"
summary: "Store values under keys, look them up, change them, and count things with a dictionary."
level: 2
tags: [coding, python, dictionaries]
track: coding
unit: keeping-and-finding-data
prerequisites: [coding.lists-and-text.loops-inside-loops, coding.lists-and-text.walking-through-a-list, coding.lists-and-text.lists]
sims: [code-pad]
sources:
  - { title: "The Python Tutorial, 5.5 Dictionaries", url: "https://docs.python.org/3/tutorial/datastructures.html#dictionaries", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - make a dictionary and look a value up by its key
> - add, change, and safely read entries
> - count how often things appear

## From earlier lessons

- From [Loops inside loops](../08-lists-and-text/04-loops-inside-loops.md), unit 8: the inner loop runs all the way through for each step of the outer loop.
- From [Walking through a list](../08-lists-and-text/02-walking-through-a-list.md), unit 8: a single pass can count what it meets.
- From [Lists: many values, one name](../08-lists-and-text/01-lists.md), unit 8: a list finds an item by its position.

How do you get the third item of a list called names?

<details><summary>Answer</summary>

names[2].

</details>

## Start here

A price board says tea 2, juice 3, soup 5. What does juice cost? You already know this one: 3. You went to the name and read the number beside it.

You have two lists: `names = ["Ana", "Bo", "Cy"]` and `scores = [7, 3, 8]`. What is Bo's score? Notice the two steps you took: first find Bo's position, then read the same position in the other list. What goes wrong if someone sorts one list and not the other?

## The common wrong idea

"A dictionary is a list with words for positions, so it has a first item I can get with `[0]`."

It feels right because a dictionary prints in the order you filled it. But `[0]` in a dictionary means "the entry whose **key** (the name it is stored under) is 0". If there is no such key, Python stops with `KeyError`. You reach into a dictionary by key, never by position.

## The idea

A **dictionary** stores pairs. Each pair is a **key** and the **value** kept under it. Curly brackets make it, and a colon joins each key to its value.

```python
scores = {"Ana": 7, "Bo": 3, "Cy": 8}
print(scores["Bo"])
scores["Bo"] = 5
scores["Di"] = 9
print(scores)
print(len(scores), "Ana" in scores, "Zed" in scores)
```

It prints:

```text
3
{'Ana': 7, 'Bo': 5, 'Cy': 8, 'Di': 9}
4 True False
```

- `scores["Bo"]` looks up the value under the key `"Bo"`. No searching by position.
- Storing under a key that exists replaces the value. Storing under a new key adds a pair.
- `in` asks whether a **key** is there.

Asking for a key that isn't there stops the program. `.get` is the gentle way: it hands back `None`, or a value you choose.

```python
scores = {"Ana": 7}
print(scores.get("Zed"))
print(scores.get("Zed", 0))
```

It prints:

```text
None
0
```

A `for` loop walks through the keys. `.items()` gives each key with its value.

```python
scores = {"Ana": 7, "Bo": 3}
for name in scores:
    print(name, scores[name])
for name, score in scores.items():
    print(f"{name}: {score}")
```

It prints:

```text
Ana 7
Bo 3
Ana: 7
Bo: 3
```

Keys are usually strings or numbers. A value can be anything, even a list or another dictionary.

## Play with it

[![Code pad simulation, dictionaries](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=dicts)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=dicts)

Try this:
1. Run it. The program stops with `KeyError`. Which letter caused it, and why wasn't it in the dictionary yet?
2. Fix `count_letters` with `.get(letter, 0)`, so a letter seen for the first time starts from 0.
3. Press **Step** and watch `counts` grow. Then press **Check my work**.

## Worked example

Count how many times each word appears in a sentence.

```python
sentence = "the cat and the hat and the bat"
counts = {}
for word in sentence.split():
    counts[word] = counts.get(word, 0) + 1
print(counts)
print(counts["the"])
```

It prints:

```text
{'the': 3, 'cat': 1, 'and': 2, 'hat': 1, 'bat': 1}
3
```

1. Start with an empty dictionary, `{}`.
2. `split` gives the list of words, and the loop takes them one at a time.
3. `counts.get(word, 0)` reads the count so far, or 0 for a new word. Add 1 and store it back under the same key.
4. This is the count pattern from the last unit, with one counter per word instead of one counter in all.

## Your turn (faded example)

Finish the program so it prints each fruit's total price: the price for one, times how many.

```text
prices = {"apple": 2, "melon": 5}
basket = {"apple": 3, "melon": 1}
for fruit in basket:
    cost = prices[______] * basket[______]
    print(fruit, cost)
```

<details><summary>Answer</summary>

```python
prices = {"apple": 2, "melon": 5}
basket = {"apple": 3, "melon": 1}
for fruit in basket:
    cost = prices[fruit] * basket[fruit]
    print(fruit, cost)
```

It prints:

```text
apple 6
melon 5
```

The same key opens both dictionaries. That is what replaces the "same position in two lists" trick, and nothing breaks if either one is reordered.

</details>

## Say why

Why is a dictionary safer than two lists kept side by side? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each value is stored under its own key.
- Nothing depends on two lists staying in the same order.

</details>

## Practice

1. With `ages = {"Kai": 12, "Lena": 11}`, what are `ages["Lena"]`, `len(ages)`, and `"Mo" in ages`?
2. What does this print?

```python
stock = {"pens": 4}
stock["pens"] = stock["pens"] - 1
stock["ink"] = 2
print(stock)
```

3. What happens with `print(ages["Mo"])` for the dictionary in question 1? Write a line that prints 0 instead.
4. Write a loop that prints the name of everyone in `{"Ana": 7, "Bo": 3, "Cy": 8}` who scored 7 or more.
5. Write `most_common(text)` that returns the letter that appears most often in a word. Try `"banana"`.

<details><summary>Answer</summary>

1. 11, 2, and `False`.
2. One value changes and one pair is added:

```text
{'pens': 3, 'ink': 2}
```

3. It stops with `KeyError: 'Mo'`. The gentle way: `print(ages.get("Mo", 0))`.
4. Walk the pairs and test the value:

```python
for name, score in {"Ana": 7, "Bo": 3, "Cy": 8}.items():
    if score >= 7:
        print(name)
```

It prints:

```text
Ana
Cy
```

5. Count first, then find the best so far among the counts:

```python
def most_common(text):
    counts = {}
    for letter in text:
        counts[letter] = counts.get(letter, 0) + 1
    best = text[0]
    for letter in counts:
        if counts[letter] > counts[best]:
            best = letter
    return best

print(most_common("banana"))
```

It prints:

```text
a
```

</details>

## Check yourself

1. In `{"Ana": 7}`, which part is the key and which is the value?
2. What error do you get for a key that isn't there?
3. What does `d.get("x", 0)` give when `"x"` isn't a key?

<details><summary>Answer</summary>

1. `"Ana"` is the key. 7 is the value.
2. `KeyError`.
3. 0.

</details>

## Try it outside the lesson

Today, write three things and their prices as pairs, name first, and then find one price by its name.

**Worth keeping:** a dictionary finds a value by its key, not by its position.

## Where this goes next

- [Reading a table of data](./02-reading-a-table.md)

## Sources and credits

The programs and exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
