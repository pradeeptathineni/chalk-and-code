---
id: coding.keeping-and-finding-data.sorting
title: "Sorting: putting things in order"
summary: "Sort by hand to see what it costs, then use Python's sorted with a key to order anything by any rule."
level: 3
tags: [coding, python, algorithms, sorting]
track: coding
unit: keeping-and-finding-data
prerequisites: [coding.keeping-and-finding-data.searching, coding.lists-and-text.walking-through-a-list, coding.functions-and-tools.inputs-and-outputs, coding.lists-and-text.lists]
sims: [code-pad]
sources:
  - { title: "Python documentation, Sorting Techniques", url: "https://docs.python.org/3/howto/sorting.html", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - sort a list by hand, by finding the smallest item again and again
> - use `sorted` and `.sort()`, and say how they differ
> - sort by any rule with `key=`, and from largest to smallest with `reverse=True`

## From earlier lessons

- From [Searching: one by one, or by halves](./03-searching.md), unit 9: halving works only when the items are in order.
- From [Walking through a list](../08-lists-and-text/02-walking-through-a-list.md), unit 8: start a best-so-far with the first item.
- From [Inputs and outputs](../06-functions-and-your-own-tools/02-inputs-and-outputs.md), unit 6: `return` hands a value back to the program.
- From [Lists: many values, one name](../08-lists-and-text/01-lists.md), unit 8: a list can be changed in place.

Can you search [5, 2, 9] by halves as it stands?

<details><summary>Answer</summary>

No. It isn't in order.

</details>

## Start here

Three children are 12, 9, and 15 years old, and they line up youngest first. How old is the first one in the line? You already know this one: 9.

Deal yourself seven playing cards face up in a row and put them in order. Watch your own hands.

Most people do one of two things. They scan for the lowest card and move it to the left end, then the lowest of the rest, and so on. Or they take cards one at a time and slide each into its place among those already in order. Each is a real sorting method with a name: selection sort and insertion sort. This lesson builds the first.

## The common wrong idea

"`numbers.sort()` gives me the sorted list."

It feels right because sorting should give something back. `.sort()` changes the list in place and gives back `None`. Writing `numbers = numbers.sort()` throws your list away. Use `.sort()` on its own line, or use `sorted(numbers)`, which leaves the list alone and gives back a new sorted one.

```python
numbers = [31, 8, 19]
print(sorted(numbers))
print(numbers)
print(numbers.sort())
print(numbers)
```

It prints:

```text
[8, 19, 31]
[31, 8, 19]
None
[8, 19, 31]
```

## The idea

**Selection sort** is the first card method. Find the smallest item, move it to a new list, and repeat with what is left.

```python
def smallest_at(items):
    best = 0
    for i in range(len(items)):
        if items[i] < items[best]:
            best = i
    return best

def in_order(items):
    left = list(items)
    result = []
    while left:
        result.append(left.pop(smallest_at(left)))
    return result

print(in_order([31, 8, 19, 8, 2]))
```

It prints:

```text
[2, 8, 8, 19, 31]
```

`list(items)` makes a copy, so the caller's list is not emptied. `left.pop(i)` removes the item at position `i` and gives it back. `while left:` runs as long as the list has anything in it.

What does it cost? Finding the smallest of n items takes n looks, and that is done n times, on a list that shrinks each time. That comes to about n × n ÷ 2 looks. For 1,000 items it is about 500,000. For a million items it is 500 billion, which is hours.

Python's `sorted` uses a far better method. It needs about n × (the number of halvings of n) looks: around 10,000 for 1,000 items, and 20 million for a million, which takes about a second. You met that halving count in the last lesson. So the rule for real programs is short: **use `sorted`**. You wrote your own once so you know what it is doing for you.

`sorted` orders numbers by size and text by alphabet. Capital letters come before all small letters, so `"Fig"` sorts before `"apple"`.

To sort by a different rule, pass `key=` a function. `sorted` calls it on each item and orders the items by what it gives back.

```python
words = ["pear", "Fig", "apple", "kiwi"]

def lowered(word):
    return word.lower()

print(sorted(words))
print(sorted(words, key=lowered))
print(sorted(words, key=len))
print(sorted(words, key=len, reverse=True))
```

It prints:

```text
['Fig', 'apple', 'kiwi', 'pear']
['apple', 'Fig', 'kiwi', 'pear']
['Fig', 'pear', 'kiwi', 'apple']
['apple', 'pear', 'kiwi', 'Fig']
```

Notice `key=len` and `key=lowered` have no brackets. You are handing over the function itself, for `sorted` to call. Notice too that `"pear"` and `"kiwi"`, the same length, stay in the order they started in. Python's sort never swaps items that tie.

The same works for a table. To sort rows by a column, the key function takes a row and gives back that column's value.

## Play with it

[![Code pad simulation, sorting by hand](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=sort)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=sort)

Try this:
1. Read `smallest_at`. It is the best-so-far pattern, keeping a position instead of a value.
2. Finish `in_order` with a `while` loop, without `sorted`, `.sort()`, or `min`.
3. Press **Step** and watch `left` shrink while `result` grows. Then press **Check my work**.

## Worked example

Print a week's days from warmest to coolest, then the three most common letters in a word.

```python
rows = [
    {"day": "Mon", "high": 21},
    {"day": "Tue", "high": 19},
    {"day": "Wed", "high": 24},
]

def high_of(row):
    return row["high"]

for row in sorted(rows, key=high_of, reverse=True):
    print(row["day"], row["high"])

counts = {}
for letter in "mississippi":
    counts[letter] = counts.get(letter, 0) + 1
top = sorted(counts, key=counts.get, reverse=True)
print(top[:3])
```

It prints:

```text
Wed 24
Mon 21
Tue 19
['i', 's', 'p']
```

1. `high_of` turns a row into the number to sort by. `reverse=True` puts the largest first.
2. Sorting a dictionary sorts its keys. `key=counts.get` orders each letter by its count.
3. `i` and `s` both appear four times. They tie, so they stay in the order they were first seen.

## Your turn (faded example)

Finish the program so it prints the names from shortest to longest.

```text
names = ["Alexander", "Bo", "Christina", "Dee"]
for name in sorted(names, key=______):
    print(name)
```

<details><summary>Answer</summary>

```python
names = ["Alexander", "Bo", "Christina", "Dee"]
for name in sorted(names, key=len):
    print(name)
```

It prints:

```text
Bo
Dee
Alexander
Christina
```

`Alexander` and `Christina` both have nine letters, so they keep their starting order.

</details>

## Say why

Why does sorting by hand slow down so much as the list grows? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Each round looks through what is left again.
- Twice the items means about four times the looks.

</details>

## Practice

1. What do these print?

```python
scores = [7, 3, 9]
copy = sorted(scores)
scores.sort(reverse=True)
print(scores, copy)
```

2. Selection sort on 10 items makes about 50 looks. About how many on 100 items? On 1,000?
3. Sort `["banana", "Cherry", "apple"]` so that capitals don't matter.
4. What happens with `sorted([3, "a", 2])`? Why?
5. Take this sentence: `"the cat and the dog and the bird"`. Print each different word with its count, most common first.

<details><summary>Answer</summary>

1. `.sort` changed `scores`; `sorted` made `copy` earlier, from the old order:

```text
[9, 7, 3] [3, 7, 9]
```

2. About 5,000, and about 500,000. Ten times the items is a hundred times the work.
3. Give a key that lowers each word:

```python
def lowered(word):
    return word.lower()

print(sorted(["banana", "Cherry", "apple"], key=lowered))
```

It prints:

```text
['apple', 'banana', 'Cherry']
```

4. It stops with `TypeError`: Python can't say whether 3 is less than `"a"`. A list to be sorted has to hold things that can be compared with each other.
5. Count with a dictionary, then sort the keys by their counts:

```python
counts = {}
for word in "the cat and the dog and the bird".split():
    counts[word] = counts.get(word, 0) + 1
for word in sorted(counts, key=counts.get, reverse=True):
    print(word, counts[word])
```

It prints:

```text
the 3
and 2
cat 1
dog 1
bird 1
```

That is the unit check in small: split, count, sort.

</details>

## Check yourself

1. What does `.sort()` give back?
2. What does `key=len` tell `sorted` to do?
3. Why use `sorted` in real programs when you can write your own sort?

<details><summary>Answer</summary>

1. `None`. It changes the list in place.
2. To order the items by their length.
3. It is correct and far faster on long lists than a simple hand-written sort.

</details>

## Try it outside the lesson

Today, put five things in order of size by picking out the smallest, then the smallest of the rest, until none are left.

**Worth keeping:** `sorted` gives back a new list, but `.sort()` changes the list you have and gives back `None`.

## Where this goes next

- [Reading short Python](./05-tuples-and-comprehensions.md)

## Sources and credits

The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
