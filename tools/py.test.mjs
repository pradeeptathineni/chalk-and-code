// tools/py.test.mjs - Holds the code pad's Python to real Python. Run: node --test tools/py.test.mjs
// fixtures/py-cases.json is recorded from Python 3 by tools/py-cases.py; every program must print the same here.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { SOLUTIONS } from "./fixtures/pad-solutions.mjs";

for (const f of ["py-read", "py-run", "turtle", "starters", "checks"]) await import(new URL(`../content/sims/code-pad/${f}.js`, import.meta.url));
const { Py } = globalThis;
const cases = JSON.parse(readFileSync(new URL("./fixtures/py-cases.json", import.meta.url), "utf8"));
const error = (source, options) => { const e = Py.run(source, options).error; return e ? `${e.type}@${e.line}` : "none"; };

// The pad may add a plain-word hint after Python's message, and says its own thing where there is no keyboard or file
const OWN_WORDS = /^(EOFError|ImportError)/;
test("programs print what Python prints, and stop with the error Python stops with", () => {
  cases.forEach((c, n) => {
    const r = Py.run(c.src), mine = r.error ? `${r.error.type}: ${r.error.message}` : "";
    assert.equal(r.out, c.out, `case ${n} printed something else`);
    assert.equal(mine.split(":")[0], c.err.split(":")[0], `case ${n}: Python says "${c.err}", the pad says "${mine}" (line ${r.error?.line})`);
    if (c.err && !OWN_WORDS.test(c.err)) assert.ok(mine.startsWith(c.err.replace(/\. Did you mean.*$/, "")), `case ${n}: Python says "${c.err}", the pad says "${mine}"`);
  });
});

test("what the pad leaves out stops plainly, and no except can swallow it", () => {
  for (const source of ["s = set([1, 2])", "class A(list):\n    pass", "@property\ndef f():\n    pass", "import sys", "print('%d' % 3)", "'a b'.partition(' ')", "f = open('x.txt', 'rb')", "open('folder/x.txt', 'w')", "def f(*args):\n    pass",
    "class E(Exception):\n    def __init__(self):\n        pass", "f = open('x.txt', 'w')\nf.seek(0)", "class A:\n    def __enter__(self):\n        pass\nwith A() as a:\n    pass",
    "x = {1, 2}", "try:\n    s = set()\nexcept Exception:\n    print('hidden')", "x = [a for a in [1] for b in [2]]", "def g():\n    yield 1"]) {
    const r = Py.run(source);
    assert.ok(r.error && (r.error.type === "NotInCodePad" || r.error.type === "SyntaxError") && /code pad/.test(r.error.message), `${source}: ${r.error?.type}: ${r.error?.message}`);
    assert.equal(r.out, "");
  }
});

test("sizes that would freeze the page are refused", () => {
  for (const source of ["x = 'a' * 10 ** 9", "x = [0] * 10 ** 8", "x = 2 ** 100000", "x = list(range(10 ** 9))", "print(sum(range(10 ** 12)))", "s = 'ab'\nwhile True:\n    s = s + s", "n = 3\nwhile True:\n    n = n * n"]) {
    const r = Py.run(source, { maxSteps: 100000 });
    assert.ok(r.error && ["MemoryError", "OverflowError"].includes(r.error.type), `${source}: ${r.error?.type}`);
  }
});

test("mistakes get Python's error names, on the right line", () => {
  assert.equal(error("x = 1\nprint(y)"), "NameError@2");
  assert.equal(error("def f(a, b):\n    return a + b\nf(1)"), "TypeError@3");
  assert.equal(error("def f():\n    n = n + 1\nn = 0\nf()"), "UnboundLocalError@2");
  assert.equal(error("xs = [1]\nprint(xs[3])"), "IndexError@2");
  assert.equal(error("d = {}\nd['a']"), "KeyError@2");
  assert.equal(error("print('a' + 1)"), "TypeError@1");
  assert.equal(error("int('seven')"), "ValueError@1");
  assert.equal(error("import numpy"), "ModuleNotFoundError@1");
  assert.equal(error("if x = 3:\n    pass"), "SyntaxError@1");
  assert.equal(error("for i in range(3)\n    print(i)"), "SyntaxError@1");
  assert.equal(error("def f():\nprint(1)"), "IndentationError@2");
  assert.equal(error("s = 'abc"), "SyntaxError@1");
  assert.equal(error("assert 1 == 2, 'no'"), "AssertionError@1");
});

test("a loop that never ends, and a function that never stops calling itself, are stopped", () => {
  assert.equal(error("while True:\n    pass", { maxSteps: 1000 }), "StepLimit@1");
  assert.equal(error("def f(n):\n    return f(n + 1)\nf(0)"), "RecursionError@2");
  assert.equal(error("try:\n    while True:\n        pass\nexcept Exception:\n    pass", { maxSteps: 1000 }).split("@")[0], "StepLimit");
});

test("files live in the machine, a lesson can put some there first, and nothing is shared between runs", () => {
  const first = Py.run("with open('log.txt', 'a') as f:\n    f.write('run\\n')\nprint(open('log.txt').read(), end='')", { files: { "log.txt": "before\n" } });
  assert.equal(first.out, "before\nrun\n");
  assert.deepEqual([...first.machine.files.entries()], [["log.txt", "before\nrun\n"]]);
  assert.equal(error("print(open('log.txt').read())"), "FileNotFoundError@1");
  assert.deepEqual(first.machine.names().files, [{ name: "log.txt", text: "before\nrun\n" }]);
});

test("the names panel shows what an object holds without running the learner's own __repr__", () => {
  const r = Py.run("class Pet:\n    def __init__(self, name):\n        self.name = name\n    def __repr__(self):\n        return 1 / 0\nrex = Pet('Rex')\npets = [rex]");
  assert.equal(r.error, null);
  const n = r.machine.names();
  assert.deepEqual(n.globals, [{ name: "rex", value: "<Pet: name='Rex'>", type: "Pet" }, { name: "pets", value: "[<Pet: name='Rex'>]", type: "list" }]);
  assert.deepEqual(n.classes, ["Pet"]);
  assert.equal(error("class Pet:\n    def __str__(self):\n        return input()\nprint(Pet())"), "RuntimeError@3");
  assert.equal(error("class Pet:\n    def __str__(self):\n        while True:\n            pass\nprint(Pet())", { maxSteps: 1000 }), "StepLimit@4");
});

test("typing reaches input(), and a seed repeats the random numbers", () => {
  const r = Py.run("name = input('Name? ')\nage = int(input('Age? '))\nprint(f'{name} is {age + 1} next year')", { inputs: ["Ana", "11"] });
  assert.equal(r.out, "Name? Ana\nAge? 11\nAna is 12 next year\n");
  const roll = "import random\nprint([random.randint(1, 6) for i in range(8)])";
  assert.equal(Py.run(roll, { seed: 7 }).out, Py.run(roll, { seed: 7 }).out);
  assert.notEqual(Py.run(roll, { seed: 7 }).out, Py.run(roll, { seed: 8 }).out);
});

test("a function can be called after the program ran, for lesson checks", () => {
  const r = Py.run("def area(w, h):\n    return w * h\nscore = 3");
  assert.deepEqual(Py.callIn(r.machine, "area", [4, 3]), { value: 12, error: null });
  assert.deepEqual(r.machine.names().globals, [{ name: "score", value: "3", type: "int" }]);
});

test("turtle records what it draws, and a game runs on timers and keys", () => {
  const square = Py.run("import turtle\nfor i in range(4):\n    turtle.forward(100)\n    turtle.left(90)\nprint(turtle.pos(), turtle.heading())");
  assert.equal(square.out, "(0.0, 0.0) 0.0\n");
  assert.equal(square.machine.turtle.items.filter((i) => i.k === "line").length, 4);
  const game = Py.run(`import turtle
screen = turtle.Screen()
player = turtle.Turtle()
ticks = 0
def left():
    player.setx(player.xcor() - 20)
def frame():
    global ticks
    ticks += 1
    if ticks < 10:
        screen.ontimer(frame, 30)
screen.onkey(left, "Left")
screen.listen()
frame()
screen.mainloop()`);
  assert.equal(game.error, null);
  assert.deepEqual(Py.turtle.play(game.machine, { ms: 1000, keys: [{ at: 100, key: "Left" }] }), { error: null });
  assert.equal(game.machine.globals.vars.get("ticks"), 10);
  assert.equal(game.machine.turtle.turtles[1].x, -20);
  assert.equal(Py.turtle.alive(game.machine.turtle), true);
});

test("every lesson program runs here, passes its own tests, and is Python that real Python accepts", () => {
  const python = spawnSync("python3", ["--version"]).status === 0;
  for (const [mode, s] of Object.entries(globalThis.PAD_STARTERS)) {
    const r = Py.run(s.code, { inputs: s.inputs ?? [], seed: 1 });
    // An exercise may start with a program that stops on purpose; it names the error it stops with
    if (s.stops) assert.equal(r.error?.type, s.stops, `${mode} should stop with ${s.stops}`);
    else if (!s.broken) assert.ok(!r.error || r.error.type === "EOFError", `${mode}: ${r.error?.type}: ${r.error?.message} (line ${r.error?.line})`);
    if (r.machine && !s.broken) for (const name of r.machine.names().functions.filter((n) => n.startsWith("test_"))) if (!s.failing) assert.equal(Py.callIn(r.machine, name, []).error, null, `${mode}: ${name}`);
    if (python && !s.broken) assert.equal(spawnSync("python3", ["-c", "import ast, sys; ast.parse(sys.stdin.read())"], { input: s.code }).status, 0, `${mode} is not valid Python`);
  }
});

test("every exercise can be finished, and isn't finished before the learner starts", () => {
  const { check } = globalThis.PadChecks;
  for (const [mode, s] of Object.entries(globalThis.PAD_STARTERS)) {
    if (!s.checks || mode === "project") continue;
    assert.ok(SOLUTIONS[mode], `${mode} has checks but no solution in tools/fixtures/pad-solutions.mjs`);
    for (const c of s.checks) { const r = check(c, SOLUTIONS[mode], s); assert.ok(r.pass, `${mode}: the solution fails "${c.say}" ${r.note ?? ""}`); }
    assert.ok(s.checks.some((c) => !check(c, s.code, s).pass), `${mode}: the starting program already passes every check`);
  }
  const project = globalThis.PAD_STARTERS.project;
  assert.ok(project.checks.some((c) => !check(c, project.code, project).pass));
  for (const c of project.checks) for (const example of ["project-quiz", "project-catch"]) { const e = globalThis.PAD_STARTERS[example]; if (!c.lacks) assert.ok(check(c, e.code, e).pass, `${example} fails "${c.say}"`); }
});

test("every Python example in the coding lessons does in the pad what it does in real Python", () => {
  const lessons = JSON.parse(readFileSync(new URL("./fixtures/py-lessons.json", import.meta.url), "utf8"));
  assert.ok(lessons.length > 50);
  for (const c of lessons) {
    const r = Py.run(c.src, { inputs: c.typed, seed: 1 }), where = `${c.file} example ${c.n}`;
    // A drawing has no printed output to compare, so it must at least run here from start to end
    if (c.skip) { assert.ok(c.src.includes("import turtle") ? !r.error : r.error?.type !== "SyntaxError", `${where}: ${r.error?.type}: ${r.error?.message} (line ${r.error?.line})`); continue; }
    const mine = r.error ? r.error.type : "", theirs = c.err.split(":")[0];
    if (theirs === "ModuleNotFoundError" || theirs === "FileNotFoundError") continue;
    assert.equal(mine, theirs, `${where}: Python says "${c.err}", the pad says "${mine}: ${r.error?.message}" (line ${r.error?.line})`);
    // What a person types shows on the pad's screen but not in Python's own output
    if (!c.random && !c.typed.length) assert.equal(r.out, c.out, where);
  }
});

// The first lessons' checks: a second way of writing it passes, and a common mistake does not
const FIRST = {
  print: { right: 'label = "6 * 7"\nanswer = 7 * 6\nprint(label)\nprint(answer)\n', wrong: 'print("6 * 7")\nprint("6 * 7")\n' },
  variables: { right: 'stickers = 17\nfriends = 5\neach = int(stickers / friends)\nleft = stickers - each * friends\n', wrong: 'stickers = 17\neach = stickers / 5\nleft = stickers % 5\n' },
  if: { right: 't = int(input("Temperature? "))\nword = "mild"\nif t <= 9:\n    word = "Cold"\nif t > 24:\n    word = "Hot"\nprint("It is", word)\n', wrong: 't = int(input("Temperature? "))\nif t < 10:\n    print("cold")\nelif t > 25:\n    print("hot")\nelse:\n    print("mild")\n' },
  loops: { right: 'total = 0\nn = 1\nwhile n <= 20:\n    if n % 2 == 0:\n        total = total + n\n    n += 1\nweeks = saved = 0\nwhile True:\n    if saved >= 50: break\n    weeks = weeks + 1\n    saved = weeks * 8\n', wrong: 'total = 0\nfor n in range(2, 20, 2):\n    total += n\nsaved = 0\nweeks = 0\nwhile saved < 50:\n    saved += 8\n    weeks += 1\n' },
  naming: { right: "def dance():\n    print('Step\\nSpin')\nfor i in range(3):\n    dance()\n", wrong: 'def dance():\n    print("step")\n    print("spin")\ndance\ndance\ndance\n' },
  inputs: { right: 'def perimeter(w, h):\n    sides = w + h + w + h\n    return sides\n', wrong: 'def perimeter(width, height):\n    print(2 * (width + height))\n' },
  reuse: { right: 'from math import sqrt\ndef area(w, h): return w * h\ndef floor_cost(w, h, price):\n    size = area(w, h)\n\n    return size * price\ndef side_of_square(size): return size ** 0.5\n', wrong: 'def floor_cost(width, height, price):\n    return width * height * price\ndef side_of_square(size):\n    return size / 4\nprint(area(1, 1))\n' },
};

test("the first lessons' checks take other right answers and say no to common mistakes", () => {
  const { check } = globalThis.PadChecks;
  for (const [mode, { right, wrong }] of Object.entries(FIRST)) {
    const s = globalThis.PAD_STARTERS[mode], failed = (source) => s.checks.filter((c) => !check(c, source, s).pass).map((c) => c.say);
    assert.deepEqual(failed(right), [], mode);
    assert.ok(failed(wrong).length, `${mode}: the wrong answer passes`);
    assert.ok(failed(s.code).length, `${mode}: the starting program passes`);
  }
});

test("no check's pattern is slow on a long program that doesn't fit it", () => {
  // A test function with a long body and no assert once took a pattern over half a minute: the page froze on Check my work
  const body = Array.from({ length: 60 }, (_, i) => `    value_${i} = ${i} + 1   # a line with    several   gaps`).join("\n");
  const long = Array.from({ length: 6 }, (_, i) => `def test_${i}():\n${body}\n\n\ndef helper_${i}(a, b):\n${body}\n    pass\n`).join("\n") + "\n" + "x = 1\n".repeat(200)
    + "def floor_cost(w, h, p):\n" + "    for n in range(3):\n        x = n   ; y = n\n".repeat(300) + "dance = 1   \n\n".repeat(200) + "# each left total weeks stickers\n".repeat(200);
  for (const [mode, starter] of Object.entries(globalThis.PAD_STARTERS)) for (const c of starter.checks ?? []) for (const pattern of [c.has, c.lacks]) {
    if (!pattern) continue;
    const began = performance.now();
    new RegExp(pattern, "m").test(long);
    assert.ok(performance.now() - began < 200, `${mode}: "${c.say}" took ${Math.round(performance.now() - began)} ms`);
  }
});

test("the unit problem sets and later exercises take a second right answer, and each common mistake is caught", () => {
  const { check } = globalThis.PadChecks;
  const units = JSON.parse(readFileSync(new URL("./fixtures/pad-units.json", import.meta.url), "utf8"));
  for (const [mode, { right, wrong }] of Object.entries(units)) {
    const s = globalThis.PAD_STARTERS[mode], failed = (source) => s.checks.filter((c) => !check(c, source, s).pass).map((c) => c.say);
    assert.deepEqual(failed(right), [], mode);
    wrong.forEach((source, n) => assert.ok(failed(source).length, `${mode}: wrong answer ${n} passes every check`));
  }
});
