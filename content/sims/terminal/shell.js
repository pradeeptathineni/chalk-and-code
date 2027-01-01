// terminal/shell.js - A small made-up computer for practicing terminal commands: folders and files held in memory, the everyday
// commands (pwd, ls, cd, mkdir, cat, echo, cp, mv, rm), running a Python file with the code pad's Python, and the first steps of
// git (init, status, add, commit, log, diff, restore). Nothing here reaches a real file or a real program.

(() => {
  const HOME = "/home/you";
  const line = (t, c) => ({ t, c });
  const bad = (t) => line(t, "bad");

  // "echo 'a b' > f" becomes ["echo", "a b", ">", "f"]
  function words(text) {
    const out = [];
    let word = "", quote = "", open = false, arrow = false;
    const end = () => { if (word || open) out.push(word); word = ""; open = false; };
    for (const ch of text) {
      const after = arrow;
      arrow = false;
      if (quote) { if (ch === quote) quote = ""; else word += ch; }
      else if (ch === '"' || ch === "'") { quote = ch; open = true; }
      else if (ch === " " || ch === "\t") end();
      // > and >> send output to a file, with or without spaces around them
      else if (ch === ">") { end(); if (after) out[out.length - 1] = ">>"; else out.push(">"); arrow = true; }
      else word += ch;
    }
    end();
    return out;
  }

  // Lines that differ between two texts, the way git shows them: kept lines plain, removed with -, added with +
  function changes(before, after) {
    const a = before.split("\n"), b = after.split("\n"), n = a.length, m = b.length;
    const same = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) same[i][j] = a[i] === b[j] ? same[i + 1][j + 1] + 1 : Math.max(same[i + 1][j], same[i][j + 1]);
    const out = [];
    let i = 0, j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && a[i] === b[j]) { out.push(line(" " + a[i])); i++; j++; }
      else if (j < m && (i === n || same[i][j + 1] > same[i + 1][j])) out.push(line("+" + b[j++], "add"));
      else out.push(bad("-" + a[i++]));
    }
    return out;
  }
  const short = (text) => { let h = 5381; for (const ch of text) h = (h * 33 + ch.codePointAt(0)) >>> 0; return h.toString(16).padStart(8, "0").slice(0, 7); };

  class Shell {
    // files: { "~/projects/quiz/quiz.py": "text", "~/pictures/": null } — a name ending in / is an empty folder
    constructor(files = {}) {
      this.root = { kids: new Map() };
      this.cwd = this.parts(HOME);
      this.make(this.cwd);
      for (const [path, text] of Object.entries(files)) {
        const parts = this.parts(path);
        if (path.endsWith("/")) this.make(parts); else { this.make(parts.slice(0, -1)); this.at(parts.slice(0, -1)).kids.set(parts.at(-1), { text }); }
      }
      this.history = []; this.trail = [this.where()]; this.ran = []; this.repo = null; this.edited = [];
    }

    // ---- Folders and files
    parts(path) {
      const from = path.startsWith("/") ? [] : path === "~" || path.startsWith("~/") ? HOME.split("/").filter(Boolean) : [...this.cwd];
      for (const p of path.replace(/^~/, "").split("/")) { if (p === "..") from.pop(); else if (p && p !== ".") from.push(p); }
      return from;
    }
    at(parts) { let node = this.root; for (const p of parts) { node = node.kids?.get(p); if (!node) return undefined; } return node; }
    make(parts) { let node = this.root; for (const p of parts) { if (!node.kids.has(p)) node.kids.set(p, { kids: new Map() }); node = node.kids.get(p); } return node; }
    where() { return "/" + this.cwd.join("/"); }
    shown(parts = this.cwd) { const full = "/" + parts.join("/"); return full === HOME ? "~" : full.startsWith(HOME + "/") ? "~" + full.slice(HOME.length) : full; }
    read(path) { return this.at(this.parts(path))?.text; }
    isDir(path) { return !!this.at(this.parts(path))?.kids; }
    names(path = ".") { const node = this.at(this.parts(path)); return node?.kids ? [...node.kids.keys()].sort() : []; }
    write(path, text) { const parts = this.parts(path), dir = this.at(parts.slice(0, -1)); if (!dir?.kids || dir.kids.get(parts.at(-1))?.kids) return false; dir.kids.set(parts.at(-1), { text }); return true; }

    // ---- One command line in, the lines it prints out. { clear } wipes the screen, { edit } opens the editor on a file
    run(text) {
      const typed = text.trim();
      if (!typed) return { lines: [] };
      this.history.push(typed);
      const all = words(typed), at = all.findIndex((w) => w === ">" || w === ">>"), args = at < 0 ? all : all.slice(0, at), to = at < 0 ? null : { path: all[at + 1], add: all[at] === ">>" };
      const name = { dir: "ls", cls: "clear", python: "python3", py: "python3", nano: "edit", notepad: "edit", code: "edit" }[args[0]] ?? args[0];
      const known = { help: 1, pwd: 1, ls: 1, cd: 1, mkdir: 1, touch: 1, cat: 1, echo: 1, cp: 1, mv: 1, rm: 1, rmdir: 1, clear: 1, history: 1, edit: 1, python3: 1, git: 1 };
      if (!known[name]) return { lines: [bad(`command not found: ${args[0]}`), line("Type help to see the commands this practice terminal knows.")] };
      if (name === "clear") return { lines: [], clear: true };
      // "history" is the list itself, so the command that prints it has another name here
      const result = this[name === "history" ? "past" : name](args.slice(1)) ?? [];
      if (!Array.isArray(result)) return result;
      if (to && name === "echo") {
        if (!to.path) return { lines: [bad("Say which file after >")] };
        const old = to.add ? this.read(to.path) ?? "" : "", said = result.map((l) => l.t).join("\n") + "\n";
        return { lines: this.write(to.path, old + said) ? [] : [bad(`cannot write to ${to.path}`)] };
      }
      return { lines: result };
    }

    help() {
      return ["pwd                 where am I?", "ls                  what is here? (ls -a also shows names that start with a dot)", "cd folder           go into a folder (cd .. goes up one, cd ~ goes home)", "mkdir name          make a folder",
        "cat file            show what is in a file", "echo words > file   put words in a file (>> adds to the end)", "touch file          make an empty file", "cp from to          copy a file", "mv from to          move or rename",
        "rm file             delete a file. There is no trash to get it back from", "edit file           open a file in a small editor", "python3 file.py     run a Python program", "python3 -m pytest file.py   run its tests",
        "git init | status | add | commit -m \"...\" | log | diff | restore", "history             the commands so far", "clear               wipe the screen"].map((t) => line(t));
    }
    pwd() { return [line(this.where())]; }
    past() { return this.history.map((h, i) => line(`${String(i + 1).padStart(3)}  ${h}`)); }
    ls(args) {
      const all = args.some((a) => /^-\w*a/.test(a)), path = args.find((a) => !a.startsWith("-")) ?? ".", node = this.at(this.parts(path));
      if (!node) return [bad(`ls: ${path}: No such file or directory`)];
      if (!node.kids) return [line(path)];
      const names = [...node.kids.keys()].filter((n) => all || !n.startsWith(".")).sort();
      return names.map((n) => node.kids.get(n).kids ? line(n + "/", "dir") : line(n));
    }
    cd(args) {
      const path = args[0] ?? "~", parts = this.parts(path), node = this.at(parts);
      if (!node) return [bad(`cd: no such file or directory: ${path}`)];
      if (!node.kids) return [bad(`cd: not a directory: ${path}`)];
      this.cwd = parts; this.trail.push(this.where());
      return [];
    }
    mkdir(args) {
      if (!args.length) return [bad("mkdir: say the name of the folder to make")];
      return args.filter((a) => !a.startsWith("-")).flatMap((path) => {
        const parts = this.parts(path), parent = this.at(parts.slice(0, -1));
        if (this.at(parts)) return [bad(`mkdir: ${path}: File exists`)];
        if (!parent?.kids) return [bad(`mkdir: ${path}: No such file or directory`)];
        parent.kids.set(parts.at(-1), { kids: new Map() });
        return [];
      });
    }
    touch(args) { return args.flatMap((path) => this.at(this.parts(path)) || this.write(path, "") ? [] : [bad(`touch: ${path}: No such file or directory`)]); }
    cat(args) {
      if (!args.length) return [bad("cat: say which file to show")];
      return args.flatMap((path) => {
        const node = this.at(this.parts(path));
        if (!node) return [bad(`cat: ${path}: No such file or directory`)];
        if (node.kids) return [bad(`cat: ${path}: Is a directory`)];
        return node.text.replace(/\n$/, "").split("\n").map((t) => line(t));
      });
    }
    echo(args) { return [line(args.join(" "))]; }
    // Where a copy or a move lands: inside the target when it is a folder, otherwise as the target's name
    landing(from, to) { const parts = this.parts(to), node = this.at(parts); return node?.kids ? [...parts, this.parts(from).at(-1)] : parts; }
    cp(args, move = false) {
      const [from, to] = args.filter((a) => !a.startsWith("-")), what = move ? "mv" : "cp";
      if (!from || !to) return [bad(`${what}: say what to ${move ? "move" : "copy"} and where to`)];
      const src = this.parts(from), node = this.at(src);
      if (!node) return [bad(`${what}: ${from}: No such file or directory`)];
      if (node.kids && !move) return [bad(`cp: ${from} is a directory (not copied)`)];
      const dest = this.landing(from, to), parent = this.at(dest.slice(0, -1));
      if (!parent?.kids) return [bad(`${what}: ${to}: No such file or directory`)];
      if (dest.join("/") === src.join("/")) return [];
      parent.kids.set(dest.at(-1), move ? node : { text: node.text });
      if (move) this.at(src.slice(0, -1)).kids.delete(src.at(-1));
      return [];
    }
    mv(args) { return this.cp(args, true); }
    rm(args) {
      const deep = args.some((a) => /^-\w*r/i.test(a)), paths = args.filter((a) => !a.startsWith("-"));
      if (!paths.length) return [bad("rm: say which file to delete")];
      return paths.flatMap((path) => {
        const parts = this.parts(path), node = this.at(parts);
        if (!node) return [bad(`rm: ${path}: No such file or directory`)];
        if (node.kids && !deep) return [bad(`rm: ${path}: is a directory`)];
        if (!parts.length || this.where().startsWith("/" + parts.join("/"))) return [bad(`rm: ${path}: you are standing in it`)];
        this.at(parts.slice(0, -1)).kids.delete(parts.at(-1));
        return [];
      });
    }
    rmdir(args) {
      return args.flatMap((path) => {
        const parts = this.parts(path), node = this.at(parts);
        if (!node?.kids) return [bad(`rmdir: ${path}: No such file or directory`)];
        if (node.kids.size) return [bad(`rmdir: ${path}: Directory not empty`)];
        this.at(parts.slice(0, -1)).kids.delete(parts.at(-1));
        return [];
      });
    }
    edit(args) {
      const path = args[0];
      if (!path) return [bad("edit: say which file to open")];
      if (this.isDir(path)) return [bad(`edit: ${path} is a folder`)];
      if (!this.at(this.parts(path).slice(0, -1))?.kids) return [bad(`edit: ${path}: No such file or directory`)];
      return { lines: [], edit: path };
    }
    save(path, text) { this.write(path, text.endsWith("\n") || !text ? text : text + "\n"); this.edited.push("/" + this.parts(path).join("/")); }

    // ---- Python, with the code pad's own small Python
    python3(args) {
      const { Py, PadChecks } = globalThis;
      if (!args.length) return [line("Python would wait here for you to type Python, one line at a time. This practice terminal runs files: python3 name.py")];
      if (args[0] === "--version" || args[0] === "-V") return [line("Python 3 (the practice terminal's own small Python)")];
      const testing = args[0] === "-m" && args[1] === "pytest", path = testing ? args[2] : args[0];
      if (args[0] === "-m" && !testing) return [bad(`No module named ${args[1] ?? ""}`)];
      if (!path) return [bad("Say which file: python3 -m pytest name.py")];
      const text = this.read(path);
      if (text === undefined) return [bad(`python3: can't open file '${path}': No such file or directory`)];
      const full = "/" + this.parts(path).join("/");
      if (testing) {
        const t = PadChecks.tests(text);
        if (!t.ok) { this.ran.push({ path: full, kind: "pytest", ok: false }); return [bad(`${path}: ${t.error.type}: ${t.error.message} (line ${t.error.line})`)]; }
        if (!t.rows.length) { this.ran.push({ path: full, kind: "pytest", ok: false }); return [line("no tests ran: no function in this file has a name that starts with test_")]; }
        const failed = t.rows.filter((r) => !r.pass), passed = t.rows.length - failed.length;
        this.ran.push({ path: full, kind: "pytest", ok: !failed.length, passed, failed: failed.length });
        return [line(t.rows.map((r) => r.pass ? "." : "F").join("")), ...failed.flatMap((r) => [bad(`FAILED ${r.name}`), bad(`    ${r.note}`)]),
          failed.length ? bad(`${failed.length} failed, ${passed} passed`) : line(`${passed} passed`, "add")];
      }
      const r = Py.run(text, { inputs: [], seed: this.ran.length + 1, maxSteps: 400000 }), out = r.out ? r.out.replace(/\n$/, "").split("\n").map((t) => line(t)) : [];
      this.ran.push({ path: full, kind: "run", ok: !r.error });
      if (!r.error) return out;
      if (r.error.type === "EOFError") return [...out, line("This program is waiting for someone to type. The practice terminal can't do that part. Run it in the code pad, or on a computer.")];
      return [...out, bad("Traceback (most recent call last):"), bad(`  File "${path}", line ${r.error.line}`), bad(`${r.error.type}: ${r.error.message}`)];
    }

    // ---- git, the first steps: one repository, one branch
    tracked() {
      const out = {}, walk = (node, prefix) => { for (const [name, kid] of node.kids) { if (name === ".git") continue; if (kid.kids) walk(kid, prefix + name + "/"); else out[prefix + name] = kid.text; } };
      walk(this.at(this.repo.root), "");
      return out;
    }
    git(args) {
      const sub = args[0], here = this.where();
      if (sub === "init") {
        if (this.repo) return [line(`Reinitialized existing Git repository in ${"/" + this.repo.root.join("/")}/.git/`)];
        this.repo = { root: [...this.cwd], index: {}, commits: [] };
        this.at(this.cwd).kids.set(".git", { kids: new Map() });
        return [line(`Initialized empty Git repository in ${here}/.git/`)];
      }
      if (!sub) return [line("git needs to be told what to do: git status, git add, git commit, git log, git diff")];
      const root = this.repo && "/" + this.repo.root.join("/");
      if (!this.repo || !(here === root || here.startsWith(root + "/"))) return [bad("fatal: not a git repository (or any of the parent directories): .git")];
      const repo = this.repo, work = this.tracked(), head = repo.commits.at(-1)?.files ?? {}, rel = (path) => ("/" + this.parts(path).join("/")).slice(root.length + 1);
      const differ = (now, then) => [...new Set([...Object.keys(now), ...Object.keys(then)])].sort().filter((f) => now[f] !== then[f]).map((f) => ({ f, kind: !(f in then) ? "new file" : !(f in now) ? "deleted" : "modified" }));
      if (sub === "status") {
        const staged = differ(repo.index, head), loose = differ(work, repo.index).filter((d) => d.f in repo.index), fresh = Object.keys(work).filter((f) => !(f in repo.index)).sort();
        const out = [line("On branch main")];
        if (!repo.commits.length) out.push(line(""), line("No commits yet"));
        if (staged.length) out.push(line(""), line("Changes to be committed:"), ...staged.map((d) => line(`        ${(d.kind + ":").padEnd(12)}${d.f}`, "add")));
        if (loose.length) out.push(line(""), line("Changes not staged for commit:"), ...loose.map((d) => bad(`        ${(d.kind + ":").padEnd(12)}${d.f}`)));
        if (fresh.length) out.push(line(""), line("Untracked files:"), ...fresh.map((f) => bad(`        ${f}`)));
        if (!staged.length && !loose.length && !fresh.length) out.push(line("nothing to commit, working tree clean"));
        else if (!staged.length) out.push(line(""), line(fresh.length && !loose.length ? "nothing added to commit but untracked files present (use \"git add\" to track)" : "no changes added to commit (use \"git add\")"));
        return out;
      }
      if (sub === "add") {
        const paths = args.slice(1);
        if (!paths.length) return [line("Nothing specified, nothing added. Say which file, or git add . for everything here.")];
        for (const path of paths) {
          if (path === "." || path === "-A" || path === "--all") { for (const f of Object.keys(repo.index)) if (!(f in work)) delete repo.index[f]; Object.assign(repo.index, work); continue; }
          const f = rel(path), under = Object.keys(work).filter((w) => w.startsWith(f + "/"));
          if (f in work) repo.index[f] = work[f]; else if (under.length) for (const w of under) repo.index[w] = work[w]; else if (f in repo.index) delete repo.index[f];
          else return [bad(`fatal: pathspec '${path}' did not match any files`)];
        }
        return [];
      }
      if (sub === "commit") {
        const at = args.indexOf("-m"), message = at < 0 ? "" : args[at + 1] ?? "";
        const staged = differ(repo.index, head);
        // As git does: with nothing staged it says so, before it asks for a message
        if (!staged.length) {
          const loose = differ(work, repo.index), fresh = loose.length && loose.every((d) => !(d.f in repo.index));
          return [line("On branch main"), line(fresh ? "nothing added to commit but untracked files present (use \"git add\" to track)" : loose.length ? "no changes added to commit (use \"git add\")" : "nothing to commit, working tree clean")];
        }
        if (!message.trim()) return [bad("Give the commit a message that says what changed: git commit -m \"Add the guessing game\"")];
        const id = short(message + JSON.stringify(repo.index) + repo.commits.length);
        repo.commits.push({ id, message, files: { ...repo.index } });
        return [line(`[main ${repo.commits.length === 1 ? "(root-commit) " : ""}${id}] ${message}`), line(` ${staged.length} file${staged.length === 1 ? "" : "s"} changed`)];
      }
      if (sub === "log") {
        if (!repo.commits.length) return [bad("fatal: your current branch 'main' does not have any commits yet")];
        const one = args.includes("--oneline");
        return [...repo.commits].reverse().flatMap((c, i) => one ? [line(`${c.id} ${c.message}`)] : [line(`commit ${c.id}${i === 0 ? " (HEAD -> main)" : ""}`, "dir"), line(""), line(`    ${c.message}`), line("")]);
      }
      if (sub === "diff") {
        const staged = args.includes("--staged") || args.includes("--cached"), now = staged ? repo.index : work, then = staged ? head : repo.index;
        return differ(now, then).filter((d) => staged || d.f in repo.index).flatMap((d) => [line(`diff --git a/${d.f} b/${d.f}`, "dir"), line(`--- a/${d.f}`), line(`+++ b/${d.f}`), ...changes(then[d.f] ?? "", now[d.f] ?? "").filter((l, i, all) => l.c || all.slice(Math.max(0, i - 2), i + 3).some((x) => x.c))]);
      }
      if (sub === "restore") {
        const paths = args.slice(1).filter((a) => !a.startsWith("-"));
        if (!paths.length) return [bad("fatal: you must specify path(s) to restore")];
        for (const path of paths) { const f = rel(path); if (!(f in repo.index)) return [bad(`error: pathspec '${path}' did not match any file(s) known to git`)]; this.write(root + "/" + f, repo.index[f]); }
        return [];
      }
      return [bad(`git: '${sub}' is not one of the git commands this practice terminal knows. It knows init, status, add, commit, log, diff, and restore.`)];
    }

    // ---- The folders as a picture, for the panel beside the terminal
    tree() {
      const out = [], walk = (node, depth, parts) => {
        for (const name of [...node.kids.keys()].sort()) {
          if (name.startsWith(".")) continue;
          const kid = node.kids.get(name), path = [...parts, name];
          out.push({ text: "  ".repeat(depth) + name + (kid.kids ? "/" : ""), here: !!kid.kids && path.join("/") === this.cwd.join("/") });
          if (kid.kids) walk(kid, depth + 1, path);
        }
      };
      const home = this.parts(HOME);
      out.push({ text: "~ (your home folder)", here: this.where() === HOME });
      walk(this.at(home), 1, home);
      return out;
    }
  }

  globalThis.Term = { Shell, HOME, words };
})();
