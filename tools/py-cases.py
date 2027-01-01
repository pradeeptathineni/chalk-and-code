# tools/py-cases.py - Records what real Python 3 prints for each program below, so tools/py.test.mjs can hold the code pad to it.
# Run it with python3 after adding a case.
# Each case: a program run in real Python 3 and in the pad; outputs must match.
CASES = r'''
def main():
    print("ran as", __name__)

if __name__ == "__main__":
    main()
====
print(7 / 2, 7 // 2, 7 % 2, -7 // 2, -7 % 2, 2 ** 10, 2 ** -1, 4 / 2, 2 ** 100)
print(0.1 + 0.2, 1e16, 1.5e-7, 3.0, 10 / 3, round(2.5), round(3.5), round(2.675, 2), 1_000)
print("a" + "b", "ab" * 3, [1, 2] + [3], [0] * 3, (1,), (1, 2), {"a": 1, 2: [3]}, None, True)
====
x = [3, 1, 2]
x.append(5); x.sort(); print(x, len(x), x[-1], x[1:3], x[::-1], x[::2])
x[0] = 9; x[1:2] = [7, 7]; print(x, sum(x), min(x), max(x), sorted(x, reverse=True))
del x[0]; print(x, x.pop(), x.index(7), 7 in x, 4 not in x)
====
s = "Hello, World"
print(s.upper(), s.lower(), s.split(", "), s[0], s[-1], s[2:5], len(s), s.replace("l", "L"), s.find("W"), s.count("o"))
print("  hi ".strip() + "!", ",".join(["a", "b"]), "a b  c".split(), "abc".isalpha(), "12".isdigit(), s.startswith("He"), "x".center(5, "*"), "7".zfill(3))
for ch in "abc":
    print(ch, end="-")
print()
print(repr("it's"), repr('say "hi"'), repr("a\nb"), str(3.0), repr(1.0), "Title case here".title())
====
d = {"apple": 3, "pear": 5}
d["fig"] = 1
for k in d:
    print(k, d[k])
for k, v in d.items():
    print(f"{k:>6}|{v:03d}|{v / 3:.2f}|{v:<4}|{k!r}|{1234567:,}|{0.256:.1%}")
print(d.get("kiwi"), d.get("kiwi", 0), "apple" in d, len(d), list(d.keys()), sorted(d.values()), d.pop("fig"), d)
====
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)
print([fib(i) for i in range(12)], [x * x for x in range(6) if x % 2 == 0])
def greet(name, greeting="Hello", punct="!"):
    return f"{greeting}, {name}{punct}"
print(greet("Ana"), greet("Bo", "Hi"), greet("Cy", punct="?"), greet(name="Di"))
====
total = 0
for i in range(1, 11):
    if i % 2 == 0:
        continue
    if i > 7:
        break
    total += i
else:
    print("no break")
print(total)
n = 3
while n > 0:
    print(n, end=" ")
    n -= 1
print("go")
for i in range(10, 0, -3):
    print(i)
print(list(range(5)), list(range(2, 8, 2)), range(3), len(range(0, 10, 3)))
====
count = 0
def bump():
    global count
    count += 1
bump(); bump()
print(count)
def outer():
    x = 1
    def inner():
        return x + 1
    return inner()
print(outer())
a, b = 1, 2
a, b = b, a
print(a, b)
for i, (p, q) in enumerate([(1, 2), (3, 4)]):
    print(i, p, q)
print(list(zip("ab", [1, 2])), list(enumerate("xy", 1)))
====
try:
    print(int("12") + 1)
    print(int("x"))
except ValueError as e:
    print("bad:", e)
try:
    print(1 / 0)
except ZeroDivisionError as e:
    print(e)
try:
    [1][5]
except IndexError as e:
    print(e)
try:
    {}["k"]
except KeyError as e:
    print(e)
try:
    "a" + 1
except TypeError as e:
    print(e)
try:
    1 + "a"
except TypeError as e:
    print(e)
try:
    raise ValueError("my message")
except Exception as e:
    print(type(e).__name__ if False else "caught", e)
finally:
    print("done")
def f():
    try:
        return 1
    finally:
        print("cleanup")
print(f())
====
print(1 < 2 < 3, 1 < 3 < 2, "a" < "b", [1, 2] < [1, 3], 1 == 1.0, True + 1, not 0, 0 or "x", 1 and 2, None is None, "" or [] or 0)
print(int(3.9), int(-3.9), float("2.5"), str(12) + "3", bool(""), bool("0"), abs(-3), abs(-2.5), divmod(17, 5), max("apple", "pear"), min([3, 1]))
print(type(1), type("a"), type(1.0), type([]), type(None), isinstance(3, int), isinstance("a", (int, str)))
print(10 if 3 > 2 else 20, chr(65), ord("a"), any([0, 1]), all([1, 0]), list(map(str, [1, 2])), list(reversed([1, 2, 3])))
====
import math
print(math.sqrt(16), math.floor(2.7), math.ceil(2.1), round(math.pi, 4), math.hypot(3, 4), math.gcd(12, 18), math.factorial(20), math.factorial(25))
words = ["pear", "Apple", "fig"]
print(sorted(words), sorted(words, key=len), sorted(words, key=lambda w: w.lower()), sorted([3, 1, 2], reverse=True))
words.sort(key=len, reverse=True)
print(words)
grid = [[0] * 3 for _ in range(2)]
grid[1][2] = 5
for row in grid:
    print(" ".join(str(c) for c in row))
print("{} and {}".format(1, "two"), "{0}{1}{0}".format("a", "b"), "{n:.1f}".format(n=2.25), "%" , f"{{x}} {3 + 4} {'q'}")
====
def test_add():
    assert 1 + 1 == 2
    assert 2 * 2 == 5, "math is broken"
try:
    test_add()
except AssertionError as e:
    print("failed:", e)
x = 5
x += 2; x *= 3; x //= 2; x **= 2; x %= 7; x -= 1
print(x, -x, +x, - -x, -2 ** 2, (-2) ** 2, 2 ** 3 ** 2, 7 - 2 - 1, 2 * 3 + 4 * 5, 10 / 4 * 2)
text = """line one
line two"""
print(text.splitlines(), len(text), 'a' 'b', "tab\there", r"raw\n")
nums = [5, 3, 8]
nums += [1]
big = nums
big.append(0)
print(nums, nums == big, nums is big, nums[:] is nums, tuple(nums), list("hey"), dict(a=1), [1, [2, 3]][1][0])
====
CARDS = {
    "a": 1,
    "b": [
        2,
        3,
    ],
}
def total(
    cards,
    extra=0,
):
    return sum(v if isinstance(v, int) else sum(v) for v in cards.values()) + extra
print(total(CARDS), total(
    CARDS,
    extra=4,
))
====
# division, whole numbers, and big numbers
print(7 / 7, 1 / 3, 9 // 2, -9 // 2, 9 // -2, 9 % 4, -9 % 4, 9 % -4, 7.5 // 2, 7.5 % 2, -7.5 // 2, 2 ** 0.5, 10 ** 20, 10 ** 15 + 1, 3 * 10 ** 15)
print(2 ** 64, 2 ** 64 - 1, (2 ** 64) // 3, (2 ** 64) % 7, -(2 ** 70), 12345678901234567890 * 98765432109876543210, 99999999999 * 99999999999, 2 ** 200 // 2 ** 190)
print(1e3, 1e15, 1e16, 1e17, 123456789.123456789, 1.0e-4, 1.0e-5, 0.00001234, 5e-324, 1.7976931348623157e308, float("inf"), -float("inf"), 3.14e2, 2.0 * 3, 6 / 3, 1 / 4 + 1 / 4)
print(int("  42 "), int("-7"), int(7.99), int(-7.99), int(True), float("1e3"), float(" 2.5 "), float(3), str(1e3), int("1_000"), int("ff", 16), int("101", 2))
====
# rounding
print(round(0.5), round(1.5), round(2.5), round(-0.5), round(-1.5), round(2.4), round(2.6), round(-2.6), round(1234.5678, 2), round(1234.5678, -2), round(1255, -1), round(0.125, 2), round(0.375, 2), round(2.675, 2), round(1.005, 2), round(7), round(7.0), round(3.14159, 3))
print(f"{0.5:.0f} {1.5:.0f} {2.5:.0f} {0.125:.2f} {2.675:.2f} {1.005:.2f} {3:.2f} {1234.5:,.1f} {-3.14159:+.3f} {42:5d}| {42:<5d}| {42:^6d}| {42:05d} {255:x} {5:b} {0.5:%} {1/3:.3%} {1e6:,} {12:>6.1f} {'ab':>5}| {'ab':^6}| {'abcdef':.3} {True} {None} {3.0} {1e20} {2**70:,}")
print(f"{'x'!r} {3!r} {'it''s'!s} {1+1=} {[1, 'a']} {(1, 2)} {{}} {{'k': 1}} {'nested ' + f'{2 * 3}'}")
====
# slicing
s = "abcdefgh"
print(s[2:5], s[:3], s[5:], s[-3:], s[:-3], s[::2], s[1::2], s[::-1], s[5:2:-1], s[10:], s[2:100], s[-100:2], s[3:3], s[4:2], s[::3], s[-1], s[-8], s[7:0:-2], s[:], s[::-2])
x = list(range(10))
print(x[2:5], x[:3], x[-3:], x[::3], x[::-1], x[8:2:-2], x[20:], x[-20:3], x[5:5], x[3:-3])
x[2:5] = ["a", "b"]; print(x)
x[1:1] = [7, 8]; print(x)
x[:2] = []; print(x)
x[::2] = [0, 0, 0, 0, 0]; print(x)
del x[1:3]; print(x)
del x[-1]; print(x)
t = (1, 2, 3, 4)
print(t[1:3], t[::-1], t[0], t[-1], len(t), t + (5,), t * 2, 3 in t, t.index(3), t.count(1))
====
# string methods
s = "  Hello, World!  "
print([s.strip(), s.lstrip(), s.rstrip(), s.upper(), s.lower(), s.title(), s.strip().capitalize(), s.replace("l", "L"), s.strip("! ").split(", "), s.find("o"), s.find("z"), s.count("l"), s.strip().startswith("Hell"), s.endswith("  "), s.index("W")])
print(["a,b,,c".split(","), "a b  c ".split(), "a b  c".split(" "), "one two three".split(" ", 1), "".split(), "".split(","), "line1\nline2\n".splitlines(), "-".join("abc"), "".join([]), ", ".join(["x"])])
print(["abc".isalpha(), "ab1".isalpha(), "123".isdigit(), "12.3".isdigit(), "".isdigit(), "ab1".isalnum(), " ".isspace(), "ABC".isupper(), "Abc".isupper(), "abc".islower(), "a1".islower(), "1".islower()])
print(["42".zfill(5), "-42".zfill(5), "ab".ljust(5, "."), "ab".rjust(5), "ab".center(6, "*"), "ab".center(5, "*"), "abc".center(6, "*"), "hello world".title(), "they're here".title(), "HELLO".capitalize(), "x" * 0, "ab" * -1, "a" in "cat", "" in "cat", "ca" not in "cat"])
print(len("héllo"), "héllo".upper(), "ß".upper(), "a" < "b", "B" < "a", "apple" < "apples", "10" < "9", "abc" == "abc", "abc" != "ABC", min("b", "a", "c"), max("hello"), sorted("hello"), list("hi"), str(12) * 2, "a" + str(1) + "b")
print("tab\tsep", "new\\nline", 'q"q', "q'q", "back\\slash", """triple "quoted" 'text'""", len("\n"), "a\nb".split("\n"), repr("tab\t"), repr(""), repr("\\"), "end")
====
# lists
a = [3, 1, 4, 1, 5, 9, 2, 6]
b = a
c = a[:]
d = a.copy()
a.append(7); a.insert(0, 0); a.insert(100, 100); a.insert(-1, -1); a.extend([8, 8]); a.remove(1)
print(a, b is a, c, d, c == d, c is d, a.count(8), a.index(8), a.pop(), a.pop(0), a.pop(-2), len(a))
a.sort(); print(a); a.sort(reverse=True); print(a); a.reverse(); print(a); a.clear(); print(a, len(a), not a, bool(a))
n = [[1, 2], [3, 4]]
m = n[:]
m[0].append(99); m.append([5])
print(n, m, n[0] is m[0], [1, 2] == [1, 2], [1, 2] is [1, 2], [1, [2, 3]] == [1, [2, 3]], [] == [], [1] < [1, 0], [2] > [1, 9], [1, 2] + [3] * 2, [0] * 3 == [0, 0, 0])
row = [0] * 3
grid = [row] * 2
grid[0][0] = 1
print(grid)
grid = [[0] * 3 for _ in range(2)]
grid[0][0] = 1
print(grid, sum([1, 2, 3]), sum([0.1] * 3), sum([]), min([4, 2, 8]), max(4, 2, 8), sorted([3, 1, 2]), sorted(["b", "A", "c"]), sorted([(2, "b"), (1, "z"), (2, "a")]), list(reversed([1, 2, 3])), any([]), all([]))
words = ["banana", "Apple", "cherry", "fig"]
print(sorted(words, key=len), sorted(words, key=str.lower) if False else sorted(words, key=lambda w: w.lower()), sorted(words, key=len, reverse=True), sorted(words, reverse=True), [w[0] for w in words], [len(w) for w in words if "a" in w], [(i, w) for i, w in enumerate(words) if i % 2])
====
# dictionaries
d = {"b": 2, "a": 1}
d["c"] = 3; d["b"] = 20; del d["a"]; d["a"] = 100
print(d, len(d), list(d), list(d.values()), list(d.items()), d.keys(), d.values(), d.items(), "a" in d, 100 in d, d.get("z"), d.get("z", 0), d.pop("c"), d.pop("zz", "none"), d.setdefault("k", []), d)
d.update({"a": 1, "z": 26}); print(d, sorted(d), sorted(d.items()), len(d.values()), {} == {}, {"a": 1, "b": 2} == {"b": 2, "a": 1}, {1: "int", 1.0: "float", True: "bool"}, {(1, 2): "pair"}[(1, 2)])
counts = {}
for ch in "mississippi":
    counts[ch] = counts.get(ch, 0) + 1
print(counts, sorted(counts.items(), key=lambda kv: (-kv[1], kv[0])), max(counts, key=counts.get) if False else "m")
for k, v in {"x": 1, "y": 2}.items():
    print(k, v, end="; ")
print()
nested = {"ana": {"age": 11, "pets": ["cat"]}, "bo": {"age": 12, "pets": []}}
nested["ana"]["pets"].append("dog")
print(nested, nested["ana"]["pets"][-1], [name for name in nested if nested[name]["pets"]], dict([("a", 1), ("b", 2)]), dict(x=1), dict({"q": 1}), bool({}), bool({"a": 0}))
====
# functions: defaults, scope, and what gets shared
def add_item(item, bag=[]):
    bag.append(item)
    return bag
print(add_item(1), add_item(2), add_item(3, []), add_item(4))
def grow(items):
    items.append("x")
    items = ["new"]
    return items
mine = ["a"]
print(grow(mine), mine)
def change(n):
    n = n + 1
    return n
v = 5
print(change(v), v)
total = 10
def read_it():
    return total + 1
def shadow():
    total = 99
    return total
def use_global():
    global total
    total += 5
    return total
print(read_it(), shadow(), total, use_global(), total)
def counter():
    count = 0
    def step():
        nonlocal count
        count += 1
        return count
    return step
c1 = counter(); c2 = counter()
print(c1(), c1(), c2(), c1())
def no_return():
    x = 1
def early(n):
    if n > 0:
        return "positive"
    print("checked")
print(no_return(), early(1), early(-1), no_return() is None)
def kw(a, b=2, c=3):
    return (a, b, c)
print(kw(1), kw(1, 5), kw(1, c=9), kw(c=1, a=2), kw(*[7, 8]), kw(*"ab", c=0), (lambda x, y=2: x * y)(4), (lambda: 7)())
def fact(n):
    return 1 if n <= 1 else n * fact(n - 1)
print(fact(5), fact(25), [fact(i) for i in range(6)])
fs = [lambda x, i=i: x + i for i in range(3)]
print([f(10) for f in fs], callable(fact), callable(3))
====
# truth, comparison, and the order things happen in
print(bool(0), bool(0.0), bool(""), bool(" "), bool([]), bool([0]), bool(None), bool("False"), not None, not [], 1 == True, 0 == False, "" == False, None == False, None == None, 1 < 2 == True, 3 > 2 > 1, 1 < 2 > 0, 5 == 5.0, "5" == 5)
print(0 or 5, 3 or 5, "" or "default", [] or [1], 0 and 5, 3 and 5, None and 1, 1 and None, not 1 == 2, not (1 == 2), 1 if [] else 2, True + True, True * 3, sum([True, False, True]), 1 or 1 / 0, 0 and 1 / 0)
print(2 + 3 * 4, (2 + 3) * 4, 2 ** 3 ** 2, -3 ** 2, (-3) ** 2, 10 - 4 - 3, 100 / 10 / 2, 7 // 2 * 2, 7 % 3 * 2, 1 + 2 == 3, not True or True, not (True or True), 1 < 2 and 2 < 3 or False, 3 * "ab", "ab" * 2 + "c", 5 - -3, - - 2, +-+3, 2 * -3)
x = y = 5
x += 1
a, b, c = "xyz"
p, (q, r) = 1, (2, 3)
print(x, y, a, b, c, p, q, r, type(1) == int, type(1.0) == float, type("") == str, type(True) == bool, type([]) == list, type({}) == dict, type(()) == tuple, type(None), isinstance(True, int), isinstance(1, float), isinstance(1.0, (int, float)))
====
# loops
out = []
for i in range(3):
    for j in range(3):
        if j == i:
            continue
        if j > i + 1:
            break
        out.append((i, j))
print(out)
n = 0
while True:
    n += 1
    if n % 7 == 0 and n % 5 == 0:
        break
print(n, list(range(0)), list(range(5, 0)), list(range(5, 0, -1)), list(range(-3, 3)), list(range(0, 10, 4)), len(range(100)), range(5)[2], range(10)[-1], 3 in range(5), 5 in range(5), list(range(10))[::-3])
for i in range(3):
    pass
print(i)
items = [1, 2, 3, 4]
for item in items:
    if item == 2:
        items.remove(item)
print(items)
for n in range(2, 8):
    for d in range(2, n):
        if n % d == 0:
            break
    else:
        print(n, "is prime", end="; ")
print()
for a, b in zip([1, 2, 3], "ab"):
    print(a, b, end=" ")
for i, ch in enumerate("ab", start=1):
    print(i, ch, end=" ")
print(list(zip([1, 2], [3, 4], [5, 6])), list(map(len, ["a", "bb"])), list(filter(lambda n: n % 2, range(6))), sum(n * n for n in range(4)), max(len(w) for w in ["a", "bbb"]), ",".join(str(n) for n in range(3)), list(enumerate("ab")))
====
class Pet:
    count = 0
    def __init__(self, name, sound="..."):
        self.name = name
        self.sound = sound
        self.tricks = []
        Pet.count += 1
    def speak(self):
        return f"{self.name} says {self.sound}"
    def learn(self, trick):
        self.tricks.append(trick)
        self.tricks += ["sit"]
    def __str__(self):
        return f"Pet {self.name}"
    def __repr__(self):
        return f"Pet({self.name!r})"
    def __eq__(self, other):
        return isinstance(other, Pet) and self.name == other.name
    def __lt__(self, other):
        return self.name < other.name
    def __len__(self):
        return len(self.tricks)
a = Pet("Rex", "woof")
b = Pet("Ada")
a.learn("roll")
print(a, [a, b], a.speak(), b.speak(), Pet.count, a.count, len(a), len(b), bool(b), a == Pet("Rex"), a != b, a is a)
print(sorted([a, b]), max([a, b]), f"{a} and {a!r}", str(a), repr(b), a.tricks, type(a).__name__, isinstance(a, Pet), isinstance(3, Pet))
a.age = 4
a.age += 1
print(a.age, a.__dict__, hasattr(a, "age"), hasattr(b, "age"), getattr(b, "age", 0), Pet.speak(a), a in [Pet("Rex")], [a, b].index(b))
m = a.speak
print(m(), callable(m), callable(Pet), type(a) == Pet, type(a) is Pet, Pet.__name__)
====
class Animal:
    legs = 4
    def __init__(self, name):
        self.name = name
    def describe(self):
        return f"{self.name} has {self.legs} legs and says {self.sound()}"
    def sound(self):
        return "nothing"
class Bird(Animal):
    legs = 2
    def __init__(self, name, wingspan):
        super().__init__(name)
        self.wingspan = wingspan
    def sound(self):
        return "tweet"
    def describe(self):
        return super().describe() + f", wings {self.wingspan} cm"
class Dog(Animal):
    def sound(self):
        return "woof"
class Puppy(Dog):
    pass
for x in [Animal("Thing"), Bird("Pip", 20), Dog("Rex"), Puppy("Bit")]:
    print(x.describe(), isinstance(x, Animal), isinstance(x, Dog), type(x).__name__)
print(isinstance(Puppy("a"), (Bird, Dog)), Bird.legs, Animal.legs)
====
class Dog:
    def __init__(self, name):
        self.name = name
d = Dog("Rex")
print(d.nam)
====
class Dog:
    def __init__(self, name):
        self.name = name
d = Dog()
====
class Dog:
    def speak():
        return "woof"
Dog().speak()
====
class Dog:
    pass
Dog("Rex")
====
class Dog:
    def __init__(self, name):
        self.name = name
print(Dog("a") == Dog("a"), Dog("a") < Dog("b"))
====
class Dog:
    pass
d = Dog()
d.name = "Rex"
e = d
e.name = "Max"
print(d.name, d is e, d == e, d == Dog(), {d: 1}[e])
print(Dog.bark)
====
class TooShort(Exception):
    pass
class Tiny(TooShort):
    """even shorter"""
def check(word):
    if len(word) < 2:
        raise Tiny("one letter")
    if len(word) < 4:
        raise TooShort(f"{word} is too short")
    return word
for w in ["a", "abc", "abcd"]:
    try:
        print(check(w))
    except Tiny as e:
        print("tiny:", e)
    except TooShort as e:
        print("short:", e)
raise TooShort("bye")
====
class Stack:
    def __init__(self):
        self.items = []
    def push(self, x):
        self.items.append(x)
        return self
    def __contains__(self, x):
        return x in self.items
    def __getitem__(self, i):
        return self.items[i]
    def __add__(self, other):
        s = Stack()
        s.items = self.items + other.items
        return s
s = Stack().push(1).push(2)
t = s + Stack().push(9)
print(2 in s, 5 in s, t[0], t[-1], t.items, len(t.items))
def make():
    n = 10
    class Box:
        def get(self):
            return n
    return Box()
print(make().get())
====
with open("notes.txt", "w") as f:
    print(f.write("first line\n"), f.write("second\n"), f.closed, f.name, f.mode)
print(f.closed)
with open("notes.txt") as f:
    text = f.read()
print(repr(text), repr(f.read() if not f.closed else "closed"))
with open("notes.txt", "a") as f:
    f.write("third")
with open("notes.txt", encoding="utf-8") as f:
    for line in f:
        print(repr(line), line.strip().upper())
f = open("notes.txt")
print(repr(f.readline()), repr(f.readline()), f.readlines(), repr(f.readline()), repr(f.read()))
f.close()
f = open("notes.txt", "r")
print(repr(f.read(5)), repr(f.read(3)), list(f))
f.close()
with open("notes.txt") as a, open("copy.txt", "w") as b:
    b.writelines(line.upper() for line in a)
print(open("copy.txt").read().splitlines())
====
with open("missing.txt") as f:
    print(f.read())
====
try:
    f = open("missing.txt")
except FileNotFoundError as e:
    print("no file yet:", e)
except OSError:
    print("other")
try:
    open("missing.txt")
except OSError as e:
    print(type(e).__name__)
====
f = open("a.txt", "w")
f.write("x")
f.close()
f.write("y")
====
f = open("a.txt", "w")
f.write(42)
====
f = open("a.txt", "w")
f.read()
====
with open("a.txt", "w") as f:
    f.write("1\n")
f = open("a.txt")
f.write("no")
====
open("a.txt", "w").close()
open("a.txt", "x")
====
open("a.txt", "q")
====
with 5 as x:
    pass
====
import json
data = {"name": "Ana", "scores": [9, 7.5, 10], "ok": True, "pet": None, "nested": {"a": [], "b": {}}, 3: "three", "text": "say \"hi\"\n\tcafé"}
s = json.dumps(data)
print(s)
print(json.dumps(data, indent=2))
back = json.loads(s)
print(back, back == data, back["scores"][1] * 2, type(back["scores"][0]).__name__, json.loads("[1, 2.0, -3e2, \"x\", null, true]"), json.dumps([(1, 2), "a", 1.0, 10 ** 20]))
with open("save.json", "w") as f:
    json.dump({"level": 3, "items": ["key", "map"]}, f)
with open("save.json") as f:
    print(f.read())
with open("save.json") as f:
    state = json.load(f)
print(state["level"] + 1, state["items"])
import os
print(os.path.exists("save.json"), os.path.exists("nope.json"), os.listdir())
os.remove("save.json")
print(os.path.exists("save.json"))
os.remove("save.json")
====
import json
class Dog:
    pass
json.dumps({"d": Dog()})
====
import json
try:
    json.loads("{'a': 1}")
except json.JSONDecodeError as e:
    print("bad json")
try:
    json.loads("")
except ValueError:
    print("also a ValueError")
json.loads("[1, 2")
====
class Counter:
    def __init__(self):
        self.n = 0
    def bump(self, by=1):
        self.n += by
        return self.n
c = Counter()
c.bump(); c.bump(by=5)
print(c.n, Counter().n)
c.bump(1, 2)
====
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y
    def __repr__(self):
        return f"Point({self.x}, {self.y})"
    def __eq__(self, other):
        return self.x == other.x and self.y == other.y
p = Point(1, 2)
print({"p": p}, [p, Point(3, 4)], (p,), p == Point(1, 2), Point(1, 2) in [p], str(p))
d = {p: 1}
====
def f(a, b=2):
    return a + b
print(f(1), f(1, 5))
f(1, 2, 3)
====
score = 0
lives = 3
def add():
    global score
    score += 1
def lose():
    return lives - 1
def grow(items):
    items.append(score)
add(); add()
log = []
grow(log)
print(score, lose(), lives, log)
game = {"score": 0}
def point():
    game["score"] += 1
point()
print(game["score"])
def plus(score):
    return score + 1
score = plus(score)
print(score)
====
x = 10
ys = [x * 2 for x in range(3)]
print(x, ys)
pin = (4, 7)
east, north = pin
print(pin, pin[1], east + north, len(pin), (7,), ())
pairs = [("a", 1), ("b", 2)]
print([name for name, n in pairs if n > 1])
for name, n in pairs:
    print(name, n)
print([a for a in range(20) if a % 2 == 0 if a % 3 == 0], ["even" if n % 2 == 0 else "odd" for n in range(3)])
def both(x):
    return x - 1, x + 1
low, high = both(5)
print(low, high, both(0), sum(n * n for n in range(4)))
g = [[0] * 2 for _ in range(3)]
g[0][0] = 1
print(g, sorted([(2, "b"), (1, "z"), (2, "a")]))
'''

# Common beginner mistakes. Each stops with an error; the pad must stop with the same kind, and for most the same words.
ERRORS = r"""
t = (3, 4)
t[0] = 9
----
t = (3, 4)
t.append(5)
----
a, b, c = (1, 2)
----
a, b = (1, 2, 3)
----
score = 0
def add():
    score = score + 1
add()
----
score = 0
def add():
    score += 1
add()
----
n = 5
def f():
    print(n)
    n = 1
f()
----
def f():
    print(x)
    global x
f()
----
def f():
    x = 1
    global x
f()
----
def f(x):
    global x
f(1)
----
print(scor)
----
print("Total: " + 5)
----
print(5 + "5")
----
age = "12"
print(age + 1)
----
print(int("twelve"))
----
print(int("3.5"))
----
print(float("abc"))
----
xs = [1, 2, 3]
print(xs[3])
----
print("abc"[5])
----
d = {"a": 1}
print(d["b"])
----
print(10 / 0)
----
print(10 // 0)
----
print(10 % 0)
----
xs = [1, 2]
xs.add(3)
----
"abc".append("d")
----
x = 5
x.append(1)
----
x = None
x.upper()
----
len(5)
----
for i in 10:
    print(i)
----
x = 5
x()
----
"abc"[0] = "z"
----
(1, 2)[0] = 5
----
def f(a, b):
    return a + b
f(1)
----
def f(a):
    return a
f(1, 2)
----
def f(a):
    return a
f(b=1)
----
def bump():
    count += 1
count = 0
bump()
----
a, b = 1, 2, 3
----
a, b, c = [1, 2]
----
[1, 2].remove(3)
----
[1, 2].index(3)
----
[].pop()
----
"abc".index("z")
----
print(1 < "2")
----
print(sorted([1, "a"]))
----
print(max([]))
----
import random
random.choice([])
----
import math
math.sqrt(-1)
----
print(abs("x"))
----
xs = [1, 2, 3]
print(xs["0"])
----
print({[1, 2]: "x"})
----
assert 1 + 1 == 3, "sums are off"
----
assert False
----
raise ValueError("no good")
----
raise RuntimeError
----
x = int(input("n? "))
----
print("a" * "b")
----
print([1, 2] + 3)
----
print(-"a")
----
range(1.5)
----
print(round("x"))
----
import nothing_like_this
----
from math import nothing
----
import math
math.nothing
----
x = 1
del x
print(x)
----
d = {"a": 1}
for k in d:
    d[k + "x"] = 1
----
print(sum(["a", "b"]))
----
print(",".join([1, 2]))
----
print(chr("a"))
----
print("x".zfill())
----
print(len())
----
print(1.5 // 0)
----
print(2.0 % 0)
----
print(1 / 0.0)
----
xs = [1, 2, 3]
print(*xs, sep="-")
print(xs.length)
----
d = {"a": 1}
print(d.keys()[0])
----
z = zip([1], [2])
print(list(z), list(z))
print(len(z))
----
class P:
    def __init__(self, n, a):
        self.n = n
        self.a = a
def a_of(p):
    return p.a
ps = [P("x", 3), P("y", 7), P("z", 7), P("w", 1)]
print(max(ps, key=a_of).n, min(ps, key=a_of).n, max([-5, 2, 4], key=abs), min("pear", "fig", "kiwi", key=len), max([], key=abs, default=0))
print(max({"a": 2, "b": 9}, key={"a": 2, "b": 9}.get))
print(max([], key=abs))
"""
import subprocess, json, sys, tempfile
cases = [c.strip("\n") + "\n" for c in CASES.split("====")]
out = []
for c in cases + [e + "\n" for e in ERRORS.strip("\n").split("\n----\n")]:
    # Each program gets an empty folder of its own, so one that writes a file finds only what it wrote
    with tempfile.TemporaryDirectory() as folder:
        r = subprocess.run([sys.executable, "-c", c], capture_output=True, text=True, input="", cwd=folder)
    out.append({"src": c, "out": r.stdout, "err": r.stderr.strip().splitlines()[-1] if r.stderr else ""})
json.dump(out, open(__file__.replace("py-cases.py", "fixtures/py-cases.json"), "w"), indent=1)
print(len(out), [o["err"] for o in out if o["err"]])
