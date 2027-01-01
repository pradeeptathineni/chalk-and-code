// tools/term.test.mjs - The practice terminal: its commands behave as the real ones do, and every lesson's steps can be finished.
// Run: node --test tools/term.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";

for (const f of ["code-pad/py-read", "code-pad/py-run", "code-pad/checks", "terminal/shell", "terminal/tasks"]) await import(new URL(`../content/sims/${f}.js`, import.meta.url));
const { Shell } = globalThis.Term, TASKS = globalThis.TERM_TASKS;
const said = (shell, command) => shell.run(command).lines.map((l) => l.t).join("\n");

// What a learner would type for each lesson. ["edit", file, change] opens the file, changes its text, and saves
const FIXED = (text) => text.replace("if count < 3:", "if count <= 3:");
const WAYS = {
  first: ["pwd", "ls", "cd projects", "cd quiz", "cat README.txt", "python3 quiz.py", "cd ..", "cd .."],
  files: ["mkdir projects", "mkdir projects/guess", "mv downloads/my_program.py projects/guess", "cd projects/guess", "mv my_program.py guess.py", 'echo "Later: keep a best score" > notes.txt', "rm ~/downloads/holiday.txt"],
  run: ["cd projects/guess", "python3 guess.py", "python3 -m pytest guess.py", ["edit", "guess.py", FIXED], "python3 -m pytest guess.py"],
  git: ["git init", "git status", "git add .", 'git commit -m "Add the guessing game"', ["edit", "notes.txt", (t) => t + "Later: keep a best score.\n"], "git diff", "git add notes.txt", 'git commit -m "Note the best score idea"', "git log"],
};
function begin(task) { const shell = new Shell(task.files); if (task.start) { shell.run(`cd ${task.start}`); shell.history.length = 0; shell.trail.length = 0; } return shell; }

test("every lesson's steps start undone and can be finished, in order", () => {
  for (const [mode, task] of Object.entries(TASKS)) {
    if (!task.steps.length) continue;
    assert.ok(WAYS[mode], `${mode} has steps but no way through them here`);
    const shell = begin(task);
    assert.ok(task.steps.every((s) => !s.ok(shell)), `${mode}: a step is done before anything is typed`);
    for (const move of WAYS[mode]) {
      if (Array.isArray(move)) { const r = shell.run(`edit ${move[1]}`); assert.equal(r.edit, move[1]); shell.save(move[1], move[2](shell.read(move[1]))); }
      else assert.ok(!shell.run(move).lines.some((l) => l.c === "bad" && !/FAILED|failed|^\s{4}/.test(l.t) && !/^-/.test(l.t) && !/^\s{8}/.test(l.t)), `${mode}: "${move}" printed an error: ${said(begin(task), move)}`);
    }
    for (const s of task.steps) assert.ok(s.ok(shell), `${mode}: not done after the whole way through: ${s.say}`);
  }
});

test("moving around and looking", () => {
  const s = new Shell({ "~/a/b/c.txt": "one\ntwo\n", "~/.hidden": "x", "~/empty/": null });
  assert.equal(said(s, "pwd"), "/home/you");
  assert.equal(said(s, "ls"), "a/\nempty/");
  assert.equal(said(s, "ls -a"), ".hidden\na/\nempty/");
  assert.equal(said(s, "cd a/b"), ""); assert.equal(said(s, "pwd"), "/home/you/a/b");
  assert.equal(said(s, "cat c.txt"), "one\ntwo");
  assert.equal(said(s, "cd ../.."), ""); assert.equal(s.shown(), "~");
  assert.equal(said(s, "cd nowhere"), "cd: no such file or directory: nowhere");
  assert.equal(said(s, "cd a/b/c.txt"), "cd: not a directory: a/b/c.txt");
  assert.equal(said(s, "cat a"), "cat: a: Is a directory");
  assert.match(said(s, "sl"), /command not found: sl/);
  assert.equal(said(s, "cd /"), ""); assert.equal(said(s, "ls"), "home/");
  assert.equal(said(s, "cd"), ""); assert.equal(said(s, "pwd"), "/home/you");
});

test("making, copying, moving, and deleting", () => {
  const s = new Shell({ "~/a.txt": "hello\n" });
  s.run("mkdir box"); s.run("cp a.txt box"); s.run("mv a.txt b.txt"); s.run('echo "more words" >> b.txt'); s.run("echo new > c.txt"); s.run("touch d.txt");
  assert.equal(said(s, "ls"), "b.txt\nbox/\nc.txt\nd.txt");
  assert.equal(said(s, "cat b.txt"), "hello\nmore words");
  assert.equal(said(s, "cat box/a.txt"), "hello");
  assert.equal(said(s, "rm box"), "rm: box: is a directory");
  assert.equal(said(s, "rmdir box"), "rmdir: box: Directory not empty");
  s.run("rm box/a.txt"); s.run("rmdir box"); s.run("rm c.txt d.txt");
  assert.equal(said(s, "ls"), "b.txt");
  assert.equal(said(s, "mkdir b.txt"), "mkdir: b.txt: File exists");
  assert.equal(said(s, "rm gone"), "rm: gone: No such file or directory");
  assert.equal(said(s, "history").split("\n").length, 18);
});

test("running Python and its tests", () => {
  const s = new Shell({ "~/ok.py": 'def double(n):\n    return n * 2\n\ndef test_double():\n    assert double(2) == 4\n\nprint(double(21))\n', "~/bad.py": "print(1)\nprint(nope)\n", "~/ask.py": 'name = input("Name? ")\n' });
  assert.equal(said(s, "python3 ok.py"), "42");
  assert.equal(said(s, "py ok.py"), "42");
  assert.equal(said(s, "python3 -m pytest ok.py"), ".\n1 passed");
  assert.match(said(s, "python3 bad.py"), /^1\nTraceback \(most recent call last\):\n {2}File "bad.py", line 2\nNameError: name 'nope' is not defined$/);
  assert.match(said(s, "python3 ask.py"), /waiting for someone to type/);
  assert.match(said(s, "python3 gone.py"), /can't open file 'gone.py'/);
  assert.match(said(s, "python3 -m pytest bad.py"), /NameError/);
});

test("git: status, add, commit, diff, log, restore", () => {
  const s = new Shell({ "~/p/a.py": "one\ntwo\n", "~/p/b.txt": "b\n" });
  assert.match(said(s, "git status"), /not a git repository/);
  s.run("cd p");
  assert.equal(said(s, "git init"), "Initialized empty Git repository in /home/you/p/.git/");
  assert.equal(said(s, "ls"), "a.py\nb.txt"); assert.equal(said(s, "ls -a"), ".git/\na.py\nb.txt");
  assert.match(said(s, "git status"), /No commits yet[\s\S]*Untracked files:\n {8}a\.py\n {8}b\.txt/);
  assert.match(said(s, 'git commit -m "x"'), /nothing added to commit but untracked files present/);
  s.run("git add a.py");
  assert.match(said(s, "git status"), /Changes to be committed:\n {8}new file: {3}a\.py[\s\S]*Untracked files:\n {8}b\.txt/);
  assert.match(said(s, "git commit"), /Give the commit a message/);
  assert.match(said(s, 'git commit -m "Add a"'), /^\[main \(root-commit\) [0-9a-f]{7}\] Add a\n 1 file changed$/);
  s.save("a.py", "one\n2\nthree\n");
  assert.match(said(s, "git status"), /Changes not staged for commit:\n {8}modified: {3}a\.py/);
  assert.equal(said(s, "git diff"), "diff --git a/a.py b/a.py\n--- a/a.py\n+++ b/a.py\n one\n-two\n+2\n+three\n ");
  s.run("git add ."); assert.equal(said(s, "git diff"), "");
  assert.match(said(s, "git diff --staged"), /-two/);
  s.run('git commit -m "Change a, add b"');
  assert.match(said(s, "git log --oneline"), /^[0-9a-f]{7} Change a, add b\n[0-9a-f]{7} Add a$/);
  assert.match(said(s, "git status"), /nothing to commit, working tree clean/);
  s.save("a.py", "ruined\n"); s.run("git restore a.py");
  assert.equal(said(s, "cat a.py"), "one\n2\nthree");
  s.run("rm b.txt"); assert.match(said(s, "git status"), /deleted: {4}b\.txt/);
  assert.match(said(s, "git add nothing"), /pathspec 'nothing' did not match/);
  assert.match(said(s, "git push"), /not one of the git commands/);
});
