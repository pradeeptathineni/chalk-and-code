---
id: coding.a-programmers-tools.the-terminal
title: "The terminal: talk to the computer in words"
summary: "Find your way around folders and files by typing commands: where am I, what is here, go there, make, move, and delete."
level: 2
tags: [coding, tools, terminal, files]
track: coding
unit: a-programmers-tools
prerequisites: [coding.when-things-go-wrong.hunting-bugs, coding.when-things-go-wrong.reading-errors]
sims: [terminal]
sources:
  - { title: "The Open Group Base Specifications, Shell and Utilities", url: "https://pubs.opengroup.org/onlinepubs/9799919799/", license: "The Open Group, reference only", use: reference }
  - { title: "GNU Coreutils manual", url: "https://www.gnu.org/software/coreutils/manual/", license: "GFDL-1.3, reference only", use: reference }
audience: ["grades 6–8"]
defaultView: learn
---

> **After this lesson you can:**
> - say what a terminal is and why programmers use one
> - move between folders and look inside them with `pwd`, `ls`, and `cd`
> - make, read, move, rename, and delete files and folders by command

## From earlier lessons

- From [Hunting bugs](../10-when-things-go-wrong/03-hunting-bugs.md), unit 10: say what should happen, then look for the first place where it does not.
- From [Errors are messages, not verdicts](../10-when-things-go-wrong/01-reading-errors.md), unit 10: read an error from the last line up.

A command prints an error. Which line do you read first?

<details><summary>Answer</summary>

The last one.

</details>

## Start here

A coat is in a closet, and the closet is in the hall. You are standing in the hall. What do you open to reach the coat? You already know this one: the closet.

You know how to open a folder: you click it. To open the folder inside, you click again. Now imagine doing that for a thousand folders, or telling a friend over the phone how to do it, or asking a computer on the other side of the world, which has no screen, to do it.

Clicking can't be written down. Words can. A **terminal** is a window where you tell the computer what to do in words, one line at a time. A line you can type is a line you can save, repeat, send to a friend, or hand to a program to run a thousand times.

## The common wrong idea

"The terminal is the dangerous hacker screen. One wrong key and the computer breaks."

It feels right because films show it that way, in green letters. A terminal does what the line says and nothing else. Most commands only look: where am I, what is here, what is in this file. Only a few change things, and you will know exactly which they are. The practice terminal in this lesson can't touch your computer at all.

## The idea

The terminal is always **standing in one folder**, the way you are always standing in one room. Folders are also called **directories**. Three commands are about where you are:

| Command | Meaning | Short for |
|---|---|---|
| `pwd` | where am I? | print working directory |
| `ls` | what is here? | list |
| `cd projects` | go into the folder `projects` | change directory |

A **path** is the way to a file through the folders, with `/` between them: `projects/quiz/quiz.py`. Three short names save typing:

- `..` is the folder above this one. `cd ..` goes up one.
- `~` is your home folder, where your own files live. `cd ~` goes home from anywhere.
- `.` is the folder you are standing in.

The line you type on begins with a **prompt**, which shows where you are and ends in a dollar sign. You type after it. In this course, a line that starts with `$` is one you type, without the `$`.

```text
~ $ pwd
/home/you
~ $ ls
notes.txt
pictures/
projects/
~ $ cd projects
~/projects $ ls
quiz/
```

Commands that make and change things:

| Command | What it does |
|---|---|
| `mkdir games` | make a folder |
| `cat notes.txt` | show what is in a file |
| `echo hello > note.txt` | put the word in a file, replacing what was there. `>>` adds to the end instead |
| `cp a.txt b.txt` | copy |
| `mv a.txt b.txt` | move, or rename: to the computer they are the same thing |
| `rm a.txt` | delete. **There is no trash.** The file is gone |

Deleting by clicking usually moves a file to the trash first. `rm` skips that step and removes it. Before `rm`, run `ls` and check the name. A removed file comes back only from a copy made earlier. On Mac and Linux, `cp` and `mv` onto an existing name replace that file without asking.

A command is a word, then a space, then what it should act on. `cd projects` works. `cdprojects` is an unknown word, because the space is how the terminal tells where the command ends. Capital letters matter on Linux and in the practice terminal, where `Notes.txt` and `notes.txt` are different names. Windows and most Macs treat them as the same name, so type names as they are shown.

Two keys make typing far quicker. **Tab** finishes a name for you: type `cd pro`, press Tab, and it becomes `cd projects/`. The **up arrow** brings back the last command so you can run it again or fix a slip.

**On Windows**, the terminal is called PowerShell or Terminal. `pwd`, `ls`, `cd`, `mkdir`, `cat`, `cp`, `mv`, `rm`, and `echo` all work there, with one difference: to make several folders at once, PowerShell wants commas between the names (`mkdir a, b`). Paths can be written with `/` there. On a Mac it is the Terminal app. On Linux it is usually called Terminal too.

## Play with it

[![Practice terminal simulation, find your way around](../../../sims/terminal/preview.png)](../../../sims/terminal/index.html?mode=first)

Open the sim: [Practice terminal](../../../sims/terminal/index.html?mode=first)

Try this:
1. Do the steps in the list. Watch the picture of the folders: it shows where you are standing after every `cd`.
2. Type `cd pic` and press Tab, or the button that finishes the name. Press the up arrow, or the button for the last command, a few times.
3. Make a mistake on purpose: `cd nowhere`, then `sl`. Read what the terminal says each time. They are error messages, and you know how to read those.

## Worked example

A program has landed in the downloads folder. Give it a folder of its own, with a better name.

```text
~ $ ls downloads
holiday.txt
my_program.py
~ $ mkdir projects
~ $ mkdir projects/guess
~ $ mv downloads/my_program.py projects/guess
~ $ cd projects/guess
~/projects/guess $ mv my_program.py guess.py
~/projects/guess $ echo "Later: keep a best score" > notes.txt
~/projects/guess $ ls
guess.py
notes.txt
```

1. `ls downloads` looks into a folder without going there.
2. The first `mv` moves the file into a folder. The second, with a new name in the same folder, renames it.
3. `echo` with `>` makes a small text file in one line.
4. Most of these commands print nothing when they work. In a terminal, silence means it worked.

[![Practice terminal simulation, make, move, and delete](../../../sims/terminal/preview.png)](../../../sims/terminal/index.html?mode=files)

Open the sim: [Practice terminal](../../../sims/terminal/index.html?mode=files)

## Your turn (faded example)

You are in your home folder. Fill in the commands to make a folder `school`, go into it, make a file `todo.txt` holding the word `math`, and show the file.

```text
~ $ ______ school
~ $ ______ school
~/school $ echo math ______ todo.txt
~/school $ ______ todo.txt
math
```

<details><summary>Answer</summary>

```text
~ $ mkdir school
~ $ cd school
~/school $ echo math > todo.txt
~/school $ cat todo.txt
math
```

</details>

## Say why

Why does it matter which folder you are in? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Commands act from the folder you are standing in.
- The same words in another folder touch other files.

</details>

## Practice

1. You are in `/home/you/projects/quiz`. Where does `cd ..` take you? And `cd ../..`? And `cd ~`?
2. What is the difference between `echo hi > a.txt` and `echo hi >> a.txt` when `a.txt` already holds a line?
3. Which of these change something, and which only look? `ls`, `rm old.txt`, `pwd`, `cat a.txt`, `mv a.txt b.txt`, `mkdir x`, `cd x`.
4. In the practice terminal, make this without leaving your home folder: a folder `music` holding a folder `drums` holding a file `beat.txt`.
5. Why might a programmer prefer `mkdir a b c d e` to making five folders by clicking?

<details><summary>Answer</summary>

1. `/home/you/projects`, then `/home/you`, then `/home/you` again: `~` is home.
2. `>` replaces what was there, so the file holds only `hi`. `>>` adds `hi` as a new last line.
3. `rm`, `mv`, and `mkdir` change files or folders. `ls`, `pwd`, and `cat` only look. `cd` changes where you stand and nothing else.
4. `mkdir music`, `mkdir music/drums`, `echo boom > music/drums/beat.txt`.
5. It is one line instead of five sets of clicks, and the same line can be saved and run again, or made into five hundred by a program.

</details>

## Check yourself

1. Which command says where you are?
2. What does `..` mean?
3. Which command deletes a file, and what should you remember about it?

<details><summary>Answer</summary>

1. `pwd`
2. The folder above the one you are in.
3. `rm`. There is no trash: the file is gone for good.

</details>

## Try it outside the lesson

Today, type `pwd` and then `ls` in a terminal, the practice one or your own, and say what each one told you.

**Worth keeping:** a terminal does what the line says, and `rm` has no trash.

## Where this goes next

- [An editor, and running your tests](./02-editor-and-tests.md)

## Sources and credits

The practice terminal, its made-up files, and the exercises are original. The commands are the standard ones every Unix-like system has had since the 1970s. Listed in the front matter and in [Credits](../../../credits.md).
