// tools/py.test.mjs - Holds the code pad's Python to real Python. Run: node --test tools/py.test.mjs
// fixtures/py-cases.json is recorded from Python 3 by tools/py-cases.py; every program must print the same here.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

for (const f of ["py-read", "py-run", "turtle", "starters"]) await import(new URL(`../content/sims/code-pad/${f}.js`, import.meta.url));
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
  for (const source of ["s = set([1, 2])", "class A:\n    pass", "with open('f') as f:\n    pass", "import json", "print('%d' % 3)", "'a b'.partition(' ')", "f = open('x.txt')", "def f(*args):\n    pass",
    "x = {1, 2}", "print(max([1, 2], key=abs))", "try:\n    s = set()\nexcept Exception:\n    print('hidden')", "x = [a for a in [1] for b in [2]]", "def g():\n    yield 1"]) {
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
    if (!s.broken) assert.ok(!r.error || r.error.type === "EOFError", `${mode}: ${r.error?.type}: ${r.error?.message} (line ${r.error?.line})`);
    if (r.machine && !s.broken) for (const name of r.machine.names().functions.filter((n) => n.startsWith("test_"))) if (!s.failing) assert.equal(Py.callIn(r.machine, name, []).error, null, `${mode}: ${name}`);
    if (python && !s.broken) assert.equal(spawnSync("python3", ["-c", "import ast, sys; ast.parse(sys.stdin.read())"], { input: s.code }).status, 0, `${mode} is not valid Python`);
  }
});
