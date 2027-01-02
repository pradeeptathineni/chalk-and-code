---
id: coding.keeping-and-finding-data.searching
title: "Searching: one by one, or by halves"
summary: "Find an item by checking every one, then find it far faster in a sorted list by halving, and count the looks each way takes."
level: 3
tags: [coding, python, algorithms, searching]
track: coding
unit: keeping-and-finding-data
prerequisites: [coding.lists-and-text.lists, coding.from-blocks-to-python.for-and-while, coding.lists-and-text.walking-through-a-list, coding.from-blocks-to-python.variables]
sims: [code-pad]
sources:
  - { title: "Python Standard Library, bisect", url: "https://docs.python.org/3/library/bisect.html", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - search a list one item at a time and say how many looks it can take
> - search a sorted list by halving it, and explain why that needs the list sorted
> - say roughly how many looks each way needs for a list of any size

## From earlier lessons

- From [Variables and input](../05-from-blocks-to-python/02-variables.md), unit 5: `//` divides and keeps only the whole number, so `17 // 5` is 3.
- From [Lists: many values, one name](../08-lists-and-text/01-lists.md), unit 8: a list finds an item by its position.
- From [for and while](../05-from-blocks-to-python/04-for-and-while.md), unit 5: use `while` when you only know when to stop.
- From [Walking through a list](../08-lists-and-text/02-walking-through-a-list.md), unit 8: a single pass can carry a best-so-far along.

How many looks can it take to find an item in a list of 100, checking one by one?

<details><summary>Answer</summary>

Up to 100.

</details>

## Start here

A friend is thinking of a number from 1 to 10. You guess 5, and your friend says "too high". Could the number be 8? You already know this one: no, because 8 is higher than 5.

Now think of a number from 1 to 100. A friend guesses, and you only say "too low", "too high", or "yes".

A friend who guesses 1, 2, 3, … might need 100 guesses. A friend who guesses 50 first throws away half the numbers with one guess, whichever way you answer. Guess the middle of what is left each time and no number from 1 to 100 survives more than 7 guesses. Try it on someone.

## The common wrong idea

"The computer is so fast that how I search doesn't matter."

It feels right because a list of twenty names is searched before you can blink either way. The difference shows when the data grows. One by one through a billion items is up to a billion looks. By halves, it is 30. No faster computer makes up for a billion against 30. Choosing the method is the part that is your job.

## The idea

**Linear search** checks each item in turn. It works on any list, in any order.

```python
def find(items, target):
    for i in range(len(items)):
        if items[i] == target:
            return i
    return -1

names = ["Mia", "Ana", "Zed", "Ben"]
print(find(names, "Zed"))
print(find(names, "Kim"))
print("Zed" in names)
```

It prints:

```text
2
-1
True
```

The function gives back the position, or -1 for "not here". Python's own `in` and `.index` do this same walk for you. With n items, the worst case is n looks: the target is last, or missing.

**Binary search** is the guessing game. It needs the list **sorted**. Keep two markers, `low` and `high`, around the part where the target could still be. Look at the middle. If the middle is too small, the target can only be to the right, so move `low` past the middle. If it is too big, move `high` below it.

```python
def find(items, target):
    low = 0
    high = len(items) - 1
    while low <= high:
        middle = (low + high) // 2
        if items[middle] == target:
            return middle
        if items[middle] < target:
            low = middle + 1
        else:
            high = middle - 1
    return -1

numbers = [3, 7, 11, 14, 19, 26, 34, 47, 58, 65]
print(find(numbers, 26))
print(find(numbers, 50))
```

It prints:

```text
5
-1
```

Follow the search for 26: `low` 0 and `high` 9 give middle 4, which holds 19, too small. `low` becomes 5 and the middle is 7, which holds 47, too big. `high` becomes 6 and the middle is 5, which holds 26. Three looks, where one by one would take six.

Each look halves what is left. So count how many times you can halve the list, dropping any remainder, before one item remains, then add one last look at that item:

| Items | One by one, at worst | By halves, at worst |
|---|---|---|
| 10 | 10 | 4 |
| 1,000 | 1,000 | 10 |
| 1,000,000 | 1,000,000 | 20 |
| 1,000,000,000 | 1,000,000,000 | 30 |

A list twice as long costs linear search twice the looks. It costs binary search one more look.

Why sorted? "Too small, so go right" is only true if everything to the left is smaller still. On an unsorted list, binary search walks straight past the answer.

A dictionary is faster again for "is this key here?": it goes almost straight to the key however many there are, because Python works out from the key itself where to look. Use a dictionary to look things up by name, and binary search when the data is sorted and you need "the first item at or above this value".

## Play with it

[![Code pad simulation, halving search](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=search)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=search)

Try this:
1. Run it. The second number on each line is how many looks `find` took among 1,000 numbers.
2. Rewrite `find` to search by halves. Keep `looks += 1` where it looks at an item.
3. Press **Step** on a small list and watch `low`, `middle`, and `high` close in. Then press **Check my work**.

## Worked example

How many guesses does halving need for a number from 1 to 100? Let the program play both sides and count.

```python
def guesses_for(secret, low, high):
    count = 0
    while low <= high:
        guess = (low + high) // 2
        count += 1
        if guess == secret:
            return count
        if guess < secret:
            low = guess + 1
        else:
            high = guess - 1
    return count

worst = 0
for secret in range(1, 101):
    tries = guesses_for(secret, 1, 100)
    if tries > worst:
        worst = tries
print(guesses_for(50, 1, 100), guesses_for(1, 1, 100), worst)
```

It prints:

```text
1 6 7
```

1. `guesses_for` is binary search on the numbers themselves. There is no list at all, only `low` and `high`.
2. The outer loop tries every secret and keeps the largest count, the best-so-far pattern.
3. 50 is found on the first guess, 1 takes six, and nothing takes more than seven.

## Your turn (faded example)

Finish `contains` so it answers `True` or `False` for a sorted list, by halves.

```text
def contains(items, target):
    low = 0
    high = len(items) - 1
    while ______:
        middle = (low + high) // 2
        if items[middle] == target:
            return True
        if items[middle] < target:
            low = ______
        else:
            high = ______
    return False

print(contains([1, 4, 9, 16, 25], 16), contains([1, 4, 9, 16, 25], 10))
```

<details><summary>Answer</summary>

```python
def contains(items, target):
    low = 0
    high = len(items) - 1
    while low <= high:
        middle = (low + high) // 2
        if items[middle] == target:
            return True
        if items[middle] < target:
            low = middle + 1
        else:
            high = middle - 1
    return False

print(contains([1, 4, 9, 16, 25], 16), contains([1, 4, 9, 16, 25], 10))
```

It prints:

```text
True False
```

`middle + 1` and `middle - 1` matter. The middle has just been checked, so it is left out of what remains. Without the 1, the loop can stay on the same two items forever.

</details>

## Say why

Why does halving need the list to be in order? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- One look at the middle rules out a half only if everything on that side is smaller, or bigger.
- In a jumbled list the item could be on either side.

</details>

## Practice

1. A list has 16 items. At worst, how many looks does linear search need? Binary search?
2. Trace binary search for 58 in `[3, 7, 11, 14, 19, 26, 34, 47, 58, 65]`. Write `low`, `high`, and `middle` for each look.
3. Binary search for 5 in `[5, 2, 9, 1]` answers -1. Trace it to see why.
4. A phone book has 1,000,000 names in order. You open it in the middle each time. About how many openings find any name? What if the book doubles in size?
5. Change the linear `find` so it returns a list of every position where the target appears. Try it on `[3, 7, 3, 1, 3]` and 3.

<details><summary>Answer</summary>

1. 16 and 5. Halving 16 gives 8, 4, 2, 1, and one last look checks the final item.
2. `low` 0, `high` 9, `middle` 4 (19, too small). `low` 5, `high` 9, `middle` 7 (47, too small). `low` 8, `high` 9, `middle` 8 (58, found). Three looks.
3. `low` 0, `high` 3, `middle` 1, which holds 2: too small, so `low` becomes 2 and the search goes right. It never looks at position 0 again, and it answers -1 for a value that is there. On an unsorted list the answer is sometimes right and sometimes wrong, which is worse than always wrong.
4. About 20. Doubling the book adds one opening.
5. Use the build pattern:

```python
def find_all(items, target):
    places = []
    for i in range(len(items)):
        if items[i] == target:
            places.append(i)
    return places

print(find_all([3, 7, 3, 1, 3], 3))
```

It prints:

```text
[0, 2, 4]
```

</details>

## Check yourself

1. What must be true of a list before binary search works on it?
2. A sorted list grows from 1,000 items to 2,000. How many more looks does binary search need at worst?
3. What does a search function usually give back when the target is not there?

<details><summary>Answer</summary>

1. It must be sorted.
2. One more.
3. A value that can't be a position, such as -1, or `False`.

</details>

## Try it outside the lesson

Today, ask a friend to think of a number from 1 to 100, guess the middle of what is left each time, and count your guesses.

**Worth keeping:** halving works only when the items are in order.

## Where this goes next

- [Sorting: putting things in order](./04-sorting.md)

## Sources and credits

The programs, the table, and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
