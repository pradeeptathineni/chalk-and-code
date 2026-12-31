# tools/py-lessons.py - Runs every Python example in the coding lessons in real Python 3 and records what it prints,
# so tools/py.test.mjs can hold the code pad to it. It also checks each "It prints:" block against real Python,
# and stops with a list if a lesson claims an output Python doesn't give.
#
#   python3 tools/py-lessons.py     after adding or changing a coding lesson
#
# A block that needs typing is given the lines in a comment just above it:  <!-- typed: Ana | 11 -->
# Blocks that draw (turtle) or wait (sleep) aren't run here; Python only checks that they are valid.
# Each example runs in an empty folder of its own, so an example that reads a file must write it first.

import ast, glob, json, os, re, subprocess, sys, tempfile

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
block = re.compile(r"(?:<!-- typed: (.*?) -->\s*)?```python\n(.*?)```(?:\s*It prints:\s*```text\n(.*?)```)?", re.S)
clean = lambda text: "\n".join(line.rstrip() for line in text.rstrip().split("\n"))
out, wrong = [], []
for path in sorted(glob.glob(os.path.join(root, "content/tracks/coding/*/*.md"))):
    name = os.path.relpath(path, root)
    for n, (typed, src, claim) in enumerate(block.findall(open(path, encoding="utf-8").read())):
        entry = {"file": name, "n": n, "src": src, "typed": [t.strip() for t in typed.split("|")] if typed else []}
        try:
            ast.parse(src)
        except SyntaxError as e:
            wrong.append(f"{name} block {n}: not valid Python: {e}")
            continue
        if "import turtle" in src or "sleep(" in src:
            entry["skip"] = True
        else:
            # An empty folder for each example, so one that writes a file finds only what it wrote, as in the pad
            with tempfile.TemporaryDirectory() as folder:
                r = subprocess.run([sys.executable, "-c", src], capture_output=True, text=True, input="\n".join(entry["typed"]) + "\n" if typed else "", timeout=20, cwd=folder)
            entry["out"] = r.stdout
            entry["err"] = r.stderr.strip().splitlines()[-1] if r.stderr else ""
            entry["random"] = "random" in src
            if claim and not entry["random"] and not typed and clean(r.stdout) != clean(claim):
                wrong.append(f"{name} block {n}: the lesson says it prints\n{clean(claim)}\nbut Python prints\n{clean(r.stdout)}\n{entry['err']}")
        out.append(entry)
json.dump(out, open(os.path.join(root, "tools/fixtures/py-lessons.json"), "w"), indent=1)
print(len(out), "examples recorded")
if wrong:
    print("\n\n".join(wrong))
    sys.exit(1)
