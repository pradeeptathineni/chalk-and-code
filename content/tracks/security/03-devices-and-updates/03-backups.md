---
id: security.devices-and-updates.backups
title: "Backups you can get back"
summary: "Plan copies that survive a lost device, a mistake or a harmful program, and test that they restore."
level: 2
tags: [security, backups]
track: security
unit: devices-and-updates
prerequisites: [security.devices-and-updates.harmful-software]
sims: [restore-test]
sources:
  - { title: "US-CERT, Data Backup Options (Carnegie Mellon University)", url: "https://www.cisa.gov/sites/default/files/publications/data_backup_options.pdf", license: "(c) 2012 Carnegie Mellon University; see the document", use: reference }
  - { title: "CISA, Cybersecurity Awareness Month (four core steps)", url: "https://www.cisa.gov/cybersecurity-awareness-month", license: "public domain (US government work)", use: reference }
audience: ["grades 5\u20138 and up"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - explain the 3-2-1 rule
> - tell a backup from syncing
> - test that a file can be restored

## From earlier lessons

- From [Harmful software and how it gets in](./02-harmful-software.md), unit 3: ransomware scrambles your files and demands money to unscramble them.

What can ransomware do to a photo you have only one copy of?

<details><summary>Answer</summary>

Scramble it, so you can't open it.

</details>

## Start here

Your school project is on one laptop. List three different things that could make it disappear. Would one copy on a USB stick beside the laptop survive all three?

## The common wrong idea

"My files sync to the cloud, so they're backed up."

It feels right because you can see the files on a second device.

Syncing keeps copies **the same**. Delete or damage a file on one device and the change may copy everywhere. A backup keeps an **older** copy you can go back to. Some cloud services keep old versions for a while; check what yours does.

## The idea

A **backup** is a spare copy you can restore. A good starting rule is **3-2-1**:

- **3** copies of anything important: the one you use and two backups
- on **2** different kinds of storage, such as the laptop and an external drive
- with **1** kept somewhere else, such as a cloud service or a relative's house

The extra copies cover one that fails. Two kinds of storage make it less likely that one fault takes both. A copy somewhere else survives a fire or a theft at home.

It helps against spills, theft, fire, mistakes, and **ransomware**, a harmful program that scrambles files and demands payment. A drive that stays plugged in can be scrambled too, so unplug it when the backup finishes. If ransomware strikes, disconnect the computer from the internet, so the program can't send or receive anything, and keep the backup drive away from it until the computer has been wiped and reinstalled. This happens to careful people too. A child tells an adult. An adult calls whoever looks after the computer, and in the US can report it to the FBI at [ic3.gov](https://www.ic3.gov/).

Protect backups like the originals, because they hold the same files: a lock or encryption (scrambling that only your password undoes) on the drive, a strong sign-in on the cloud account.

**Keep older copies too.** Some automatic backups make the drive match the laptop. A backup like that, holding only its newest copy, will copy yesterday's mistake over the good copy tonight. A backup that keeps **versions**, meaning earlier copies of each file, lets you go back to before the mistake.

**Test it.** Until you've restored a file, you only hope you have a backup. Backups stop quietly: a drive fills up, or a folder was never included. A test restore is the only thing that finds out.

## Play with it

[![Restore test simulation](../../../sims/restore-test/preview.png)](../../../sims/restore-test/index.html)

Open the sim: [Restore test](../../../sims/restore-test/index.html)

Try this:
1. Leave the plan as it opens: a synced folder and a drive left plugged in. Press **3. Bad days** and try each day. Which day loses the most? Which two lose one thing each, and why?
2. Go back to **1. Copies**. Set the synced folder and the plugged-in drive to "Not used". Set the drive in a drawer to "Every week" and the cloud backup to "Every day". Watch the 3-2-1 lines: all three say yes.
3. Press **3. Bad days** again. In "The bag is stolen", how old are the photos that come back? What happens to them in "A fire at home"? The rule was met, so what went wrong?
4. Press **2. Test** and restore one file from each place. Each has a surprise. Fix both.
5. Look at the stolen bag and the fire again. The test changed nothing about the plan, only what was true about it.
6. Last, set every place to "Not used" except the plugged-in drive, on "Every day", and try "Deleted by mistake". Then switch it to "Every week". Why does the slower backup do better here?

On paper: draw one box for each place your own files live. Cross out every box a house fire would destroy, then every box that changes when you delete a file. What's left?

## Worked example

Noor has photos on a phone, synced to a cloud account.

1. Copies: the phone and the cloud. That is two.
2. Noor deletes an album by accident, and the sync deletes it in the cloud.
3. Fix: every month, copy photos to an external drive, then unplug it.
4. Now there are three copies on two kinds of storage, with one away from home. The cloud copy follows deletions, so it only counts as a backup if it keeps old versions; check that it does.
5. Test: open one old photo from the drive.

## Your turn (faded example)

Kai's essay is on a laptop and on a USB stick kept in the same bag.

1. Copies: ___
2. What single event destroys both? ___
3. One change that fixes it: ___

<details><summary>Answer</summary>

Two copies. Losing the bag destroys both. Add a copy somewhere else, such as a school cloud drive with version history, which also makes a third copy.

</details>

## Say why

Why is a synced folder alone not a backup? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Syncing keeps the copies the same, so a deletion or damage can copy everywhere.
- A backup keeps an older copy that you can go back to.

</details>

## Practice

1. What do the 3, 2 and 1 mean?

<details><summary>Answer</summary>

Three copies, two kinds of storage, one somewhere else.

</details>

2. Why unplug the backup drive?

<details><summary>Answer</summary>

Anything that damages or scrambles the computer can reach a connected drive.

</details>

3. A backup runs weekly on Sunday. A laptop dies on Saturday. What is lost?

<details><summary>Answer</summary>

Changes made since the last Sunday backup, up to six days of work. Back up important work more often.

</details>

4. Transfer: plan 3-2-1 backups for a family recipe collection that exists only on paper cards.

<details><summary>Answer</summary>

Keep the cards (1), photograph them into a computer or phone (2), and put a copy of the photos in a cloud account or at a relative's house (3). Paper and digital are two kinds, and one copy is away. Open a photo to check it's readable.

</details>

## Check yourself

1. How is a backup different from sync?
2. How do you know a backup works?
3. What is ransomware?

<details><summary>Answer</summary>

1. A backup lets you return to an earlier copy; sync repeats the latest change.
2. Restore a file and open it.
3. A harmful program that scrambles files and demands payment.

</details>

## Try it outside the lesson

**One thing to do today:** pick one file that matters to you, restore it from your backup and open it. If you have no backup yet, make one copy somewhere else.

**Worth keeping:** a backup you have not restored from is only a hope.

## Where this goes next

- [Screen locks and lost devices](./04-locks-and-lost-devices.md)

## Sources and credits

The box drawing is original. The 3-2-1 rule is described in the US-CERT document listed. See [Credits](../../../credits.md).
