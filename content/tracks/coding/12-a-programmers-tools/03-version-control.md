---
id: coding.a-programmers-tools.version-control
title: "Version control: never lose working code"
summary: "Record snapshots of a project with git: see what changed, save it with a message, read the history, and go back when a change goes wrong."
level: 3
tags: [coding, tools, git, version-control]
track: coding
unit: a-programmers-tools
prerequisites: [coding.a-programmers-tools.editor-and-tests, coding.a-programmers-tools.the-terminal]
sims: [terminal]
sources:
  - { title: "Git reference manual", url: "https://git-scm.com/docs", license: "reference only", use: reference }
  - { title: "Pro Git, by Scott Chacon and Ben Straub", url: "https://git-scm.com/book/en/v2", license: "CC BY-NC-SA 3.0, reference only", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - explain what a commit is
> - record changes with `git add` and `git commit`, and write a message that helps later
> - read what changed with `git status`, `git diff`, and `git log`
> - throw away a change that went wrong

## From earlier lessons

- From [An editor, and running your tests](./02-editor-and-tests.md), unit 12: edit, save, run, read, and fix.
- From [The terminal: talk to the computer in words](./01-the-terminal.md), unit 12: a terminal does what the line says, and `rm` has no trash.

Do your edits reach the file on disk before you save?

<details><summary>Answer</summary>

No.

</details>

## Start here

On Monday you take a photo of a drawing. On Tuesday you change the drawing. Which one still shows how it looked on Monday? You already know this one: the photo.

You have a program that works. You have an idea to make it better. An hour later it is in pieces, and you can't remember what it looked like when it worked.

One answer is to keep copies: `game.py`, `game_new.py`, `game_new2.py`, `game_final.py`, `game_final_REAL.py`. Everyone tries this once. Within a week nobody, including you, knows which is which.

Programmers solved this long ago with a tool that takes a labeled snapshot of the whole project whenever you ask, keeps every snapshot, and can show you exactly what changed between any two. It is called **version control**, and the one nearly everyone uses is **git**.

## The common wrong idea

"Git is for big teams. I'm one person with one file."

It feels right because the famous use of git is thousands of people working on one project. The first person it helps is you, next Tuesday, when you want yesterday's version back. A history of small, labeled snapshots is what lets you try a risky change without fear. Teams are built on top of that.

## The idea

A **repository** is a project folder that git is watching. A **commit** is one snapshot of the project's files as you have added them, with a message saying what changed. The history is the list of commits, newest first.

Making a commit takes two steps, and the gap between them is on purpose:

1. **`git add`** chooses which changes go into the next snapshot. This is called **staging**. You might have changed three files and want to record only two.
2. **`git commit -m "message"`** takes the snapshot.

| Command | What it does |
|---|---|
| `git init` | start watching this folder. Once per project |
| `git status` | what has changed since the last commit? Changes nothing. Run it constantly |
| `git add file` | stage one file. `git add .` stages everything in this folder |
| `git commit -m "message"` | record what is staged |
| `git log` | the history. `git log --oneline` is the short form |
| `git diff` | the exact lines changed since they were last staged: `-` lines were removed, `+` lines added |
| `git restore file` | throw away changes to a file that are not staged. **They are gone** |
| `git restore --source=HEAD~1 file` | bring back the file as it was one commit earlier |

```text
~/projects/guess $ git init
Initialized empty Git repository in /home/you/projects/guess/.git/
~/projects/guess $ git status
On branch main

No commits yet

Untracked files:
        guess.py
        notes.txt

nothing added to commit but untracked files present (use "git add" to track)
~/projects/guess $ git add .
~/projects/guess $ git commit -m "Add the guessing game"
[main (root-commit) 3f9a2c1] Add the guessing game
 2 files changed
```

**Untracked** means git sees the file and has never been asked to record it. The odd-looking `3f9a2c1` is the commit's name. Git makes it from the contents, and no two commits share one.

Git keeps its records in a hidden folder called `.git` inside the project. `ls -a` shows it (in PowerShell, `ls -Force`). Leave it alone and it looks after itself.

**A good message** says what changed, as a short instruction: "Add the guessing game", "Fix rating for exactly 3 guesses", "Count only valid guesses". In six months "stuff" and "fixed it" tell you nothing. Commit small and often: after each step that works, the same rhythm you will use later, in [Your own program](../15-your-own-program/index.md).

**Sharing.** A repository can be copied to a website such as GitHub or GitLab and kept in step with `git push` and `git pull`. That is how projects are backed up and how people work on one together. It needs an account, and for younger learners a parent's say-so. Everything in this lesson works without it, on your own computer.

**On your own computer.** The practice terminal has git ready. A real computer needs two things done once.

1. Install git from [git-scm.com](https://git-scm.com/). Macs and most Linux computers already have it, or offer to install it the first time you type `git`.
2. Tell git who is making the commits, or the first commit stops with "Please tell me who you are":

```text
git config --global user.name "Sky"
git config --global user.email "sky@example.com"
```

Both are written into every commit and travel with the project if it is ever shared. Pick a name and an email address you don't mind others seeing. If you are under 18, use a nickname and ask a parent which address.

Your git may say `master` where this lesson's output says `main`. It is only the name of the first line of history, and everything works the same.

The output shown in this lesson is shortened. Real git also prints counts of lines added and removed, and `git diff` prints lines starting with `@@` that say where in the file each change is.

## Play with it

[![Practice terminal simulation, keep a history with git](../../../sims/terminal/preview.png)](../../../sims/terminal/index.html?mode=git)

Open the sim: [Practice terminal](../../../sims/terminal/index.html?mode=git)

Try this:
1. Do the steps in the list. Run `git status` between every pair of steps and read how its answer changes.
2. After your second commit, break `guess.py` on purpose with `edit`. Run `git diff` to see the damage, then `git restore guess.py`, then `cat guess.py`.
3. Try `git commit` with nothing staged. What does git say?

## Worked example

A change, looked at and recorded.

```text
~/projects/guess $ edit notes.txt
Saved notes.txt.
~/projects/guess $ git status
On branch main

Changes not staged for commit:
        modified:   notes.txt

no changes added to commit (use "git add")
~/projects/guess $ git diff
diff --git a/notes.txt b/notes.txt
--- a/notes.txt
+++ b/notes.txt
 Later: choose the range.
+Later: keep a best score.
~/projects/guess $ git add notes.txt
~/projects/guess $ git commit -m "Note the best score idea"
[main 8b1e0d4] Note the best score idea
 1 file changed
~/projects/guess $ git log --oneline
8b1e0d4 Note the best score idea
3f9a2c1 Add the guessing game
```

1. `git status` says which files changed. `git diff` says which lines: one line added, marked `+`. The line without a mark is unchanged and shown for context.
2. Read the diff **before** staging. It is the last look at what you are about to record, and it is where stray test lines and leftover prints get caught.
3. The log reads like a diary of the project, newest first.

## Your turn (faded example)

You fixed a bug in `quiz.py`. Fill in the commands to check, look, stage, and record.

```text
$ git ______
$ git ______
$ git ______ quiz.py
$ git commit ______ "Accept answers with capital letters"
```

<details><summary>Answer</summary>

```text
$ git status
$ git diff
$ git add quiz.py
$ git commit -m "Accept answers with capital letters"
```

</details>

## Say why

Why commit small and often? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- You can go back only to states you committed.
- Small ones lose little and are easy to read.

</details>

## Practice

1. In your own words: what is a commit?
2. Which of these messages will help you in six months? "update", "Fix score when no questions are asked", "asdf", "Add a play-again prompt", "changes".
3. You changed `a.py` and `b.py` and ran `git add a.py`, then `git commit -m "..."`. What does `git status` say about `b.py` afterward?
4. What is the difference between `git status` and `git diff`?
5. You ran `git restore game.py` and then wished you hadn't. Can you get the thrown-away changes back? What habit makes this matter less?

<details><summary>Answer</summary>

1. A saved snapshot of the whole project at one moment, with a message saying what changed.
2. "Fix score when no questions are asked" and "Add a play-again prompt". They say what changed.
3. It is still listed as modified and not staged. Only `a.py` went into the commit.
4. `status` lists which files changed. `diff` shows the lines that changed inside them.
5. No. Changes that were never committed are gone. Committing small and often means there is never much to lose.

</details>

## Check yourself

1. What are the two steps of recording a change?
2. Which command changes nothing and tells you where things stand?
3. What makes a commit message good?

<details><summary>Answer</summary>

1. `git add` to stage it, then `git commit -m "..."` to record it.
2. `git status`
3. It says what changed, briefly, so the history can be read later.

</details>

## Try it outside the lesson

Today, think of three small changes you made to anything this week, and write one short message for each that says what changed.

**Worth keeping:** commit small and often, because what you never committed may be gone for good.

## Where this goes next

- [The browser's inspector](./04-the-browser-inspector.md)

## Sources and credits

The practice terminal and the exercises are original. Git was written by Linus Torvalds in 2005 to manage the Linux kernel. Listed in the front matter and in [Credits](../../../credits.md).
