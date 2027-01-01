// terminal/tasks.js - What each lesson asks for in the practice terminal: the files it starts with, the steps, and how each step
// is known to be done. A step is checked against what the made-up computer holds and what was typed, never against exact wording.

(() => {
  const GUESS = `# Guess my number: the program picks a number and tells you higher or lower.

def hint(guess, secret):
    if guess < secret:
        return "higher"
    if guess > secret:
        return "lower"
    return "got it"


def rating(count):
    if count < 3:
        return "Sharp!"
    if count <= 6:
        return "Good."
    return "Got there."


def test_hint():
    assert hint(3, 10) == "higher"
    assert hint(15, 10) == "lower"
    assert hint(10, 10) == "got it"


def test_rating():
    assert rating(1) == "Sharp!"
    assert rating(3) == "Sharp!"
    assert rating(4) == "Good."
    assert rating(7) == "Got there."


def main():
    print("A guess of 3 when the number is 10:", hint(3, 10))
    print("Found in 3 guesses:", rating(3))


if __name__ == "__main__":
    main()
`;
  const typed = (s, re) => s.history.some((h) => re.test(h));
  const QUIZ = "~/projects/quiz", HOME = "/home/you", G = "~/projects/guess";

  globalThis.TERM_TASKS = {
    free: {
      title: "Practice terminal",
      task: "A made-up computer to try commands on. Type help to see what it knows.",
      files: { "~/notes.txt": "Buy string.\nFinish the quiz.\n", "~/projects/quiz/quiz.py": 'print("What is the capital of France?")\n', "~/pictures/": null },
      steps: [],
    },
    first: {
      title: "Practice terminal: find your way around",
      task: "Type each command and press Enter. The picture of the folders, beside the terminal or under it, shows where you are standing.",
      files: { "~/notes.txt": "Buy string.\nFinish the quiz.\n", "~/projects/quiz/quiz.py": 'print("What is the capital of France?")\n', "~/projects/quiz/README.txt": "A quiz about capital cities.\nRun it with: python3 quiz.py\n", "~/pictures/": null },
      steps: [
        { say: "Ask where you are: <code>pwd</code>", ok: (s) => typed(s, /^pwd$/) },
        { say: "List what is here: <code>ls</code>", ok: (s) => typed(s, /^(ls|dir)\b/) },
        { say: "Go into <code>projects</code>, then into <code>quiz</code>, with <code>cd</code>", ok: (s) => s.trail.includes(HOME + "/projects/quiz") },
        { say: "Read <code>README.txt</code> with <code>cat</code>", ok: (s) => typed(s, /^cat\s+\S*README\.txt$/) && s.trail.includes(HOME + "/projects/quiz") },
        { say: "Do what the file says: run the quiz", ok: (s) => s.ran.some((r) => r.path.endsWith("/quiz.py") && r.kind === "run") },
        { say: "Go back home: <code>cd ~</code>, or <code>cd ..</code> twice", ok: (s) => { const at = s.trail.indexOf(HOME + "/projects/quiz"); return at >= 0 && s.trail.slice(at).includes(HOME); } },
      ],
      done: "You asked where you were, looked around, moved, read a file, and ran a program. That is most of what a terminal is used for.",
    },
    files: {
      title: "Practice terminal: make, move, and delete",
      task: "A program is sitting in downloads. Give it a proper home.",
      files: { "~/downloads/my_program.py": 'print("Guess my number")\n', "~/downloads/holiday.txt": "Pack sunscreen.\n" },
      steps: [
        { say: "Make a folder called <code>projects</code>, and inside it one called <code>guess</code>", ok: (s) => s.isDir(G) },
        { say: "Move <code>my_program.py</code> from <code>downloads</code> into <code>projects/guess</code>", ok: (s) => s.read("~/downloads/my_program.py") === undefined && s.names(G).some((n) => n.endsWith(".py")) },
        { say: "Rename it <code>guess.py</code> (moving and renaming are both <code>mv</code>)", ok: (s) => s.read(G + "/guess.py") !== undefined && s.read(G + "/my_program.py") === undefined },
        { say: "In the same folder, make <code>notes.txt</code> holding a line of your own, with <code>echo</code> and <code>&gt;</code>", ok: (s) => (s.read(G + "/notes.txt") ?? "").trim().length > 0 },
        { say: "Delete <code>holiday.txt</code> from <code>downloads</code>", ok: (s) => s.isDir("~/downloads") && s.read("~/downloads/holiday.txt") === undefined },
      ],
      done: "The program has a folder of its own with a name that says what it is. On a real computer, rm is for good: there is no trash to fish a file out of.",
    },
    run: {
      title: "Practice terminal: run it and test it",
      task: "The guessing game's functions are in projects/guess. One test fails. Find it, fix it in the editor, and run the tests again.",
      files: { [G + "/guess.py"]: GUESS },
      steps: [
        { say: "Go to <code>projects/guess</code>", ok: (s) => s.trail.includes(HOME + "/projects/guess") },
        { say: "Run the program: <code>python3 guess.py</code>", ok: (s) => s.ran.some((r) => r.kind === "run" && r.path.endsWith("/guess.py")) },
        { say: "Run its tests: <code>python3 -m pytest guess.py</code>", ok: (s) => s.ran.some((r) => r.kind === "pytest") },
        { say: "Read which test failed and why. Open the file with <code>edit guess.py</code> and fix <code>rating</code>", ok: (s) => s.edited.some((p) => p.endsWith("/guess.py")) },
        { say: "Run the tests again until both pass", ok: (s) => s.ran.some((r) => r.kind === "pytest" && r.ok && r.passed === 2) && /assert rating\(3\) == ["']Sharp!["']/.test(s.read(G + "/guess.py") ?? "") },
      ],
      done: "Run, test, read the failure, fix, test again. On a computer the commands are these same ones.",
    },
    git: {
      title: "Practice terminal: keep a history with git",
      task: "Put the guessing game under version control, then make a change and record it.",
      start: G,
      files: { [G + "/guess.py"]: GUESS.replace("if count < 3:", "if count <= 3:"), [G + "/notes.txt"]: "Later: choose the range.\n" },
      steps: [
        { say: "Start a repository here: <code>git init</code>", ok: (s) => !!s.repo },
        { say: "See what git sees: <code>git status</code>", ok: (s) => !!s.repo && typed(s, /^git\s+status\b/) },
        { say: "Stage both files: <code>git add .</code>", ok: (s) => !!s.repo && (Object.keys(s.repo.index).length >= 2 || s.repo.commits.length > 0) },
        { say: "Record them: <code>git commit -m \"Add the guessing game\"</code>", ok: (s) => (s.repo?.commits.length ?? 0) >= 1 },
        { say: "Change something in <code>notes.txt</code> with <code>edit</code>, then look at <code>git diff</code>", ok: (s) => s.edited.length > 0 && typed(s, /^git\s+diff\b/) },
        { say: "Stage and commit the change with a message that says what changed", ok: (s) => (s.repo?.commits.length ?? 0) >= 2 },
        { say: "Read the history: <code>git log</code>", ok: (s) => (s.repo?.commits.length ?? 0) >= 2 && typed(s, /^git\s+log\b/) },
      ],
      done: "Two commits: two moments you can always get back to. Try breaking guess.py on purpose, then git restore guess.py.",
    },
  };
})();
