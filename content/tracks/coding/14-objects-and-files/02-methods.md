---
id: coding.objects-and-files.methods
title: "Methods: what an object can do"
summary: "Put functions inside a class so each object can act on its own data, and tell print how to show it."
level: 3
tags: [coding, python, classes, objects, methods]
track: coding
unit: objects-and-files
prerequisites: [coding.objects-and-files.a-class-of-your-own, coding.functions-and-tools.inputs-and-outputs, coding.lists-and-text.working-with-text]
sims: [code-pad]
sources:
  - { title: "Python documentation, The Python Tutorial, Classes", url: "https://docs.python.org/3/tutorial/classes.html", license: "PSF-2.0", use: reference }
  - { title: "Python documentation, Data model, object.__str__", url: "https://docs.python.org/3/reference/datamodel.html#object.__str__", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - write methods that read an object's attributes and methods that change them
> - call a method with a dot, and say where `self` comes from
> - write `__str__` so that `print` shows an object in words

## From earlier lessons

- From [A class: your own kind of thing](./01-a-class-of-your-own.md), unit 15: a class is the plan, and each object made from it holds its own values.
- From [Inputs and outputs](../06-functions-and-your-own-tools/02-inputs-and-outputs.md), unit 6: `return` hands a value back, and `print` only shows it.
- From [Working with text](../08-lists-and-text/03-working-with-text.md), unit 8: an f-string puts a value inside text.

Two Dog objects are made from one class. Can their names differ?

<details><summary>Answer</summary>

Yes.

</details>

## Start here

A jar holds 5 coins, and you drop in 2 more. How many are in it now? You already know this one: 7.

A pet has a birthday. With what you know, that is a function that takes a pet.

```python
class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

def birthday(pet):
    pet.age = pet.age + 1

rex = Pet("Rex", 3)
birthday(rex)
print(rex.age)
```

It prints:

```text
4
```

It works. But `birthday` only makes sense for a pet, and nothing ties the two together. In a long program the class is in one place and its functions are scattered in others. Move the function inside the class and it becomes a **method**: something every pet can do.

## The common wrong idea

"`print(rex)` shows what is in `rex`."

It feels right because `print` shows what is in a list or a dictionary. For an object of your own class, Python has no idea how you want it shown, so it prints the class name and where the object sits in memory:

```text
class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

rex = Pet("Rex", 3)
print(rex)
```

```text
<__main__.Pet object at 0x7f3a5c1d2e90>
```

The number at the end differs on every run and tells you nothing about Rex. You fix it with a method called `__str__`, below.

## The idea

A method is a function written inside a class. Its first input is `self`, the same as in `__init__`.

```python
class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    def birthday(self):
        self.age = self.age + 1

    def is_grown(self):
        return self.age >= 2

rex = Pet("Rex", 1)
print(rex.is_grown())
rex.birthday()
print(rex.age, rex.is_grown())
```

It prints:

```text
False
2 True
```

You call a method with the object, a dot, the method's name, and brackets: `rex.birthday()`. The object in front of the dot goes in as `self`. That is why the brackets are empty while the method lists one input.

The two methods show the two jobs a method can have. `birthday` **changes** the object and gives nothing back. `is_grown` **reads** the object and gives back an answer. Try to keep each method to one job, because a method with one job is easier to name, test, and use again. Now and then a method does both: it changes the object and gives back `True` or `False` to say whether the change went through.

A method can take more inputs after `self`, like any function.

```python
class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    def rename(self, new_name):
        self.name = new_name

    def older_than(self, other):
        return self.age > other.age

rex = Pet("Rex", 3)
tom = Pet("Tom", 5)
rex.rename("Max")
print(rex.name, rex.older_than(tom), tom.older_than(rex))
```

It prints:

```text
Max False True
```

In `rex.older_than(tom)`, `rex` goes in as `self` and `tom` goes in as `other`.

Leave `self` out of a method's inputs and Python complains in a way that puzzles everyone the first time:

```python
class Pet:
    def speak():
        print("Hello")

rex = Pet()
rex.speak()
```

Python stops with:

```text
TypeError: Pet.speak() takes 0 positional arguments but 1 was given
```

You gave nothing, and Python says 1 was given. The 1 is `rex`, which Python passed in front as always. The method had no place to put it.

**Showing an object.** Some method names with two underscores on each side are special: Python calls them for you at set moments. `__init__` is called when an object is made. `__str__` is called when an object has to become text, which is what `print` needs. It must **give back** a string. It does not print. That way the caller decides what to do with the text: print it, or join it to other text.

```python
class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    def __str__(self):
        return f"{self.name}, age {self.age}"

rex = Pet("Rex", 3)
print(rex)
print("My pet: " + str(rex))
```

It prints:

```text
Rex, age 3
My pet: Rex, age 3
```

## Play with it

[![Code pad simulation, methods](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=class-methods)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=class-methods)

Try this:
1. Press **Run**. The jar's methods do nothing yet, and the last line shows the jar the way Python shows an object with no `__str__`.
2. Write `add`, then `take`. `take` must refuse to take more coins than the jar holds, and give back `True` or `False` to say whether the coins came out.
3. Write `__str__` so the last line prints `Ana's jar: 7 coins`. Then press **Check my work**.

## Worked example

A lamp has a brightness from 0 to 10. It should never go past either end, whoever uses it.

```python
class Lamp:
    def __init__(self):
        self.level = 0

    def up(self):
        if self.level < 10:
            self.level = self.level + 1

    def down(self):
        if self.level > 0:
            self.level = self.level - 1

    def __str__(self):
        return "*" * self.level + "." * (10 - self.level)

lamp = Lamp()
lamp.down()
for press in range(12):
    lamp.up()
print(lamp)
lamp.down()
lamp.down()
print(lamp)
print(lamp.level)
```

It prints:

```text
**********
********..
8
```

1. `down` on a lamp at 0 does nothing, and twelve presses of `up` stop at 10. The rule lives in one place, inside the methods.
2. The rest of the program never touches `level` to change it. It asks the lamp to do things. That is the habit to build: change an object through its methods.
3. `__str__` builds a string from the lamp's own data, and `print(lamp)` uses it.

## Your turn (faded example)

Finish the class so the program prints `7`, then `Score: 7`.

```text
class Score:
    def __init__(self):
        self.points = 0

    def add(______, amount):
        self.points = self.points + amount

    def __str__(self):
        ______ f"Score: {self.points}"

score = Score()
score.add(4)
score.add(3)
print(score.points)
print(score)
```

<details><summary>Answer</summary>

```python
class Score:
    def __init__(self):
        self.points = 0

    def add(self, amount):
        self.points = self.points + amount

    def __str__(self):
        return f"Score: {self.points}"

score = Score()
score.add(4)
score.add(3)
print(score.points)
print(score)
```

It prints:

```text
7
Score: 7
```

</details>

## Say why

Why does a method take `self`? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- One method serves every object of the class.
- `self` is the object that was before the dot.

</details>

## Practice

1. What does this print?

```python
class Tank:
    def __init__(self, liters):
        self.liters = liters

    def pour(self, amount):
        if amount <= self.liters:
            self.liters = self.liters - amount
            return True
        return False

tank = Tank(20)
print(tank.pour(15), tank.pour(15), tank.liters)
```

2. In `tank.pour(15)`, which value goes in as `self` and which as `amount`?
3. Add a method `fill` to `Tank` that sets `liters` back to 20, and a `__str__` that gives text such as `5 of 20 liters`.
4. What is wrong with this `__str__`?

```text
def __str__(self):
    print(f"{self.liters} liters")
```

5. Write a class `Clock` that keeps `hour` (0 to 23). Its method `tick` moves it one hour on, and after 23 comes 0. Start at 22, tick three times, and print the hour.

<details><summary>Answer</summary>

1. The first pour works and leaves 5. The second asks for more than is left, so it changes nothing.

```text
True False 5
```

2. `tank` goes in as `self`. `15` goes in as `amount`.
3. One way:

```python
class Tank:
    def __init__(self, liters):
        self.liters = liters

    def pour(self, amount):
        if amount <= self.liters:
            self.liters = self.liters - amount
            return True
        return False

    def fill(self):
        self.liters = 20

    def __str__(self):
        return f"{self.liters} of 20 liters"

tank = Tank(20)
tank.pour(15)
print(tank)
tank.fill()
print(tank)
```

It prints:

```text
5 of 20 liters
20 of 20 liters
```

4. It prints instead of giving the text back, so it gives back `None`. `print(tank)` then stops with `TypeError: __str__ returned non-string (type NoneType)`. Use `return`.
5. One way:

```python
class Clock:
    def __init__(self, hour):
        self.hour = hour

    def tick(self):
        self.hour = (self.hour + 1) % 24

clock = Clock(22)
for i in range(3):
    clock.tick()
print(clock.hour)
```

It prints:

```text
1
```

</details>

## Check yourself

1. How is a method different from an ordinary function?
2. `lamp.up()` has empty brackets, but `up` lists one input. Where does that input come from?
3. What must `__str__` do?

<details><summary>Answer</summary>

1. It is written inside a class and is called on an object with a dot. The object arrives as `self`.
2. It is the object in front of the dot. Python passes it for you.
3. Give back a string that describes the object. `print` and `str` then use it.

</details>

## Try it outside the lesson

Today, pick a thing near you, then name one action that changes it and one question you could ask about it.

**Worth keeping:** a method is something an object can do, and the object arrives as `self`.

## Where this goes next

- [Many objects](./03-many-objects.md)

## Sources and credits

The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
