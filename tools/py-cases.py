# tools/py-cases.py - Records what real Python 3 prints for each program below, so tools/py.test.mjs can hold the code pad to it.
# Run it with python3 after adding a case.
# Each case: a program run in real Python 3 and in the pad; outputs must match.
CASES = r'''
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
'''
import subprocess, json, sys
cases = [c.strip("\n") + "\n" for c in CASES.split("====")]
out = []
for c in cases:
    r = subprocess.run([sys.executable, "-c", c], capture_output=True, text=True)
    out.append({"src": c, "out": r.stdout, "err": r.stderr.strip().splitlines()[-1] if r.stderr else ""})
json.dump(out, open(__file__.replace("py-cases.py", "fixtures/py-cases.json"), "w"), indent=1)
print(len(out), [o["err"] for o in out if o["err"]])
