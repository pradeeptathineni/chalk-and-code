---
id: coding.objects-and-files.a-kind-of-a-kind
title: "A kind of a kind"
summary: "Build a new class on top of one you have, keep what fits, replace what doesn't, and add what is new."
level: 3
tags: [coding, python, classes, objects, inheritance]
track: coding
unit: objects-and-files
prerequisites: [coding.objects-and-files.many-objects, coding.objects-and-files.methods]
sims: [code-pad]
sources:
  - { title: "Python documentation, The Python Tutorial, Inheritance", url: "https://docs.python.org/3/tutorial/classes.html#inheritance", license: "PSF-2.0", use: reference }
  - { title: "Python documentation, Built-in Functions, super", url: "https://docs.python.org/3/library/functions.html#super", license: "PSF-2.0", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - write a class that builds on another, and say what it gets for free
> - replace a method in the child class, and call the parent's with `super()`
> - test what kind an object is with `isinstance`, and choose between "is a" and "has a"

## From earlier lessons

- From [Many objects](./03-many-objects.md), unit 15: `b = a` makes a second name, not a second object.
- From [Methods: what an object can do](./02-methods.md), unit 15: a method is something an object can do.

What arrives as `self` in rex.bark()?

<details><summary>Answer</summary>

rex.

</details>

## Start here

Is every dog an animal? You already know this one: yes. The other way around is not true, because a cat is an animal too.

The shelter takes in dogs. A dog is a pet: it has a name, an age, and a birthday. It also knows tricks, which a goldfish does not.

You could copy the whole `Pet` class, call the copy `Dog`, and add the tricks. Then the same `birthday` method would be written in two places. The day you fix a mistake in one, you will forget the other.

Python lets you say it directly: a `Dog` is a kind of `Pet`.

## The common wrong idea

"If I give the child its own `__init__`, the parent's still runs first."

It feels right because the child is "a pet plus more". Python doesn't add them up. A method in the child **replaces** the parent's method of the same name, and `__init__` is no exception. The parent's `__init__` runs only if you call it.

```python
class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

class Dog(Pet):
    def __init__(self, name, age, trick):
        self.trick = trick

rex = Dog("Rex", 3, "roll over")
print(rex.trick)
print(rex.name)
```

It prints `roll over`, and then Python stops with:

```text
AttributeError: 'Dog' object has no attribute 'name'
```

Nobody stored the name. The fix is one line, `super().__init__(name, age)`, below.

## The idea

Put the parent's name in brackets after the child's name. The child then has every method the parent has, without writing them again.

```python
class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    def birthday(self):
        self.age = self.age + 1

    def speak(self):
        return "..."

class Dog(Pet):
    def speak(self):
        return "Woof"

    def fetch(self):
        return f"{self.name} brings the ball back"

rex = Dog("Rex", 3)
rex.birthday()
print(rex.age)
print(rex.speak())
print(rex.fetch())
```

It prints:

```text
4
Woof
Rex brings the ball back
```

Three things happened in `Dog`.

- **Kept.** `Dog` has no `__init__` and no `birthday` of its own, so it uses the ones in `Pet`. This is called **inheriting** them.
- **Replaced.** `Dog` has its own `speak`. When you call `rex.speak()`, Python looks in `Dog` first, finds it, and stops looking.
- **Added.** `fetch` is new. A plain `Pet` doesn't have it.

`Pet` is called the **parent** class and `Dog` the **child** class.

**`super()` reaches the parent.** When the child needs its own `__init__`, call the parent's first, so the parent can set up its part.

```python
class Pet:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    def describe(self):
        return f"{self.name}, age {self.age}"

class Dog(Pet):
    def __init__(self, name, age, trick):
        super().__init__(name, age)
        self.trick = trick

    def describe(self):
        return super().describe() + f", can {self.trick}"

rex = Dog("Rex", 3, "roll over")
print(rex.describe())
```

It prints:

```text
Rex, age 3, can roll over
```

`super().__init__(name, age)` runs `Pet`'s `__init__` on this same object. `super().describe()` runs `Pet`'s `describe` and gives back its text, and the child adds to it. Nothing about names and ages is written twice.

**Asking what kind something is.** `isinstance(thing, Class)` is true if the thing was made from that class or from a child of it.

```python
class Pet:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return "..."

class Dog(Pet):
    def speak(self):
        return "Woof"

class Cat(Pet):
    def speak(self):
        return "Meow"

rex = Dog("Rex")
fin = Pet("Fin")
print(isinstance(rex, Dog), isinstance(rex, Pet))
print(isinstance(fin, Dog), isinstance(fin, Pet))

for pet in [rex, Cat("Tom"), fin]:
    print(pet.name, "says", pet.speak())
```

It prints:

```text
True True
False True
Rex says Woof
Tom says Meow
Fin says ...
```

Every dog is a pet. Not every pet is a dog. The loop is the payoff: it calls `speak` on each pet without asking what kind it is, and each object answers in its own way. You can add a `Bird` class next month and the loop won't need to change.

**"Is a" or "has a"?** Build one class on another only when the sentence "a dog **is a** pet" is true. The child gets every method of the parent, so each one has to make sense for the child. An owner **has a** pet. An owner is not a kind of pet, so `class Owner(Pet)` would be wrong even though it would save typing. Give the owner an attribute that holds a pet.

## Play with it

[![Code pad simulation, a kind of a kind](../../../sims/code-pad/preview.png)](../../../sims/code-pad/index.html?mode=class-kinds)

Open the sim: [Code pad](../../../sims/code-pad/index.html?mode=class-kinds)

Try this:
1. Press **Run**. The class `Ticket` works. A child's ticket is charged the full price, which is wrong, and a group ticket can't be made at all: the last line stops with a `TypeError`.
2. In `ChildTicket`, replace `cost` so it gives back half the price. Divide with `/`.
3. In `GroupTicket`, write `__init__` with `super()` so the ticket also keeps how many `people`, and replace `cost` so the group pays the price for each person. Then press **Check my work**.

## Worked example

A drawing program has shapes. Every shape has a name and can describe itself. Each kind works out its own area.

```python
class Shape:
    def __init__(self, name):
        self.name = name

    def area(self):
        return 0

    def __str__(self):
        return f"{self.name} with area {self.area()}"

class Rectangle(Shape):
    def __init__(self, wide, tall):
        super().__init__("Rectangle")
        self.wide = wide
        self.tall = tall

    def area(self):
        return self.wide * self.tall

class Square(Rectangle):
    def __init__(self, side):
        super().__init__(side, side)
        self.name = "Square"

shapes = [Rectangle(4, 3), Square(5), Shape("Dot")]
for shape in shapes:
    print(shape)

total = 0
for shape in shapes:
    total = total + shape.area()
print(total)
print(isinstance(shapes[1], Shape))
```

It prints:

```text
Rectangle with area 12
Square with area 25
Dot with area 0
37
True
```

1. `__str__` is written once, in `Shape`. It calls `self.area()`, and Python runs whichever `area` belongs to the object in hand.
2. `Square` is a child of a child. It hands its side to `Rectangle` twice and inherits `area` from it. A square is a rectangle, and a rectangle is a shape, so a square is a shape.
3. The loop that totals the areas works for any mix of shapes, including kinds that don't exist yet.

## Your turn (faded example)

Finish the child class so the program prints `Bus 12 with 40 seats`.

```text
class Vehicle:
    def __init__(self, name):
        self.name = name

    def describe(self):
        return self.name

class Bus(______):
    def __init__(self, name, seats):
        ______.__init__(name)
        self.seats = seats

    def describe(self):
        return super().describe() + f" with {self.seats} seats"

print(Bus("Bus 12", 40).describe())
```

<details><summary>Answer</summary>

```python
class Vehicle:
    def __init__(self, name):
        self.name = name

    def describe(self):
        return self.name

class Bus(Vehicle):
    def __init__(self, name, seats):
        super().__init__(name)
        self.seats = seats

    def describe(self):
        return super().describe() + f" with {self.seats} seats"

print(Bus("Bus 12", 40).describe())
```

It prints:

```text
Bus 12 with 40 seats
```

</details>

## Say why

Why build one class on another instead of copying it? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The child gets the parent's methods.
- It writes only what differs, so shared behavior is written once.

</details>

## Practice

1. What does this print?

```python
class Animal:
    def legs(self):
        return 4

    def sound(self):
        return "..."

class Bird(Animal):
    def legs(self):
        return 2

class Duck(Bird):
    def sound(self):
        return "Quack"

d = Duck()
print(d.legs(), d.sound(), Animal().legs())
```

2. For the classes in question 1, which of these are true? `isinstance(d, Bird)`, `isinstance(d, Animal)`, `isinstance(Bird(), Duck)`.
3. Write a class `Kitten` that is a child of this `Cat`. A kitten also keeps its age in `weeks`, and its `describe` adds text such as `, 9 weeks old`.

```text
class Cat:
    def __init__(self, name):
        self.name = name

    def describe(self):
        return f"{self.name} the cat"
```

4. Which of these should be a child class, and which should be an attribute? A truck and a vehicle. A car and its engine. A teacher and a school.
5. A game has `Player` objects with a `name` and a method `greeting` that gives back `Hi, ` and the name. Write a child class `Captain` whose greeting is the same with ` (captain)` on the end, without writing `Hi, ` again.

<details><summary>Answer</summary>

1. `Duck` takes `legs` from `Bird` and has its own `sound`. A plain `Animal` is unchanged.

```text
2 Quack 4
```

2. The first two are true. The third is false: a bird is not a duck.
3. One way:

```python
class Cat:
    def __init__(self, name):
        self.name = name

    def describe(self):
        return f"{self.name} the cat"

class Kitten(Cat):
    def __init__(self, name, weeks):
        super().__init__(name)
        self.weeks = weeks

    def describe(self):
        return super().describe() + f", {self.weeks} weeks old"

print(Kitten("Pip", 9).describe())
```

It prints:

```text
Pip the cat, 9 weeks old
```

4. A truck is a vehicle, so `Truck` is a child of `Vehicle`. A car has an engine, and a school has teachers, so those are attributes.
5. One way:

```python
class Player:
    def __init__(self, name):
        self.name = name

    def greeting(self):
        return "Hi, " + self.name

class Captain(Player):
    def greeting(self):
        return super().greeting() + " (captain)"

print(Captain("Ana").greeting())
```

It prints:

```text
Hi, Ana (captain)
```

</details>

## Check yourself

1. What does a child class get from its parent?
2. A child class has its own `__init__`. How does the parent's `__init__` get to run?
3. When is it right to build one class on another?

<details><summary>Answer</summary>

1. Every method the parent has, unless the child replaces it with one of the same name.
2. Only by calling it: `super().__init__(...)`.
3. When "a child **is a** parent" is a true sentence, such as "a dog is a pet".

</details>

## Try it outside the lesson

Today, write two "is a" sentences and two "has a" sentences about things in your home.

**Worth keeping:** build one class on another only when the child really is a kind of the parent.

## Where this goes next

- [Writing and reading a file](./05-writing-and-reading-a-file.md)

## Sources and credits

The programs and the exercises are original. Listed in the front matter and in [Credits](../../../credits.md).
