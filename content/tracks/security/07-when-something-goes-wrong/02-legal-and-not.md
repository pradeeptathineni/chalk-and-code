---
id: security.when-something-goes-wrong.legal-and-not
title: "What is legal and what isn't"
summary: "Tell practice from trespass: what you may do on your own things or with permission, what the law forbids even as a joke, and what to do when you find a weakness."
level: 2
tags: [security, law, ethics]
track: security
unit: when-something-goes-wrong
prerequisites: [security.how-attacks-work.guessing-and-reuse]
sims: []
sources:
  - { title: "18 U.S.C. 1030, Fraud and related activity in connection with computers (Legal Information Institute)", url: "https://www.law.cornell.edu/uscode/text/18/1030", license: "public domain (US law)", use: reference }
  - { title: "US Department of Justice, Computer Crime and Intellectual Property Section", url: "https://www.justice.gov/criminal/criminal-ccips", license: "public domain (US government work)", use: reference }
  - { title: "CISA, Coordinated Vulnerability Disclosure Process", url: "https://www.cisa.gov/coordinated-vulnerability-disclosure-process", license: "public domain (US government work)", use: reference }
  - { title: "Air & Space Forces Association, CyberPatriot", url: "https://www.uscyberpatriot.org/", license: "reference only", use: reference }
audience: ["grades 6\u201312", "adults", "small teams"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - say the one question that separates practice from a crime
> - sort everyday actions into allowed and not allowed, and explain why
> - report a weakness you come across without making things worse

## From earlier lessons

- From [Guessing and reuse: how passwords fall](../01-how-attacks-work/03-guessing-and-reuse.md), unit 1: a guessed or reused password can open an account that isn't yours to open.

Does being able to guess a password make the account yours?

<details><summary>Answer</summary>

No.

</details>

## Start here

First, one from daily life. A friend leaves a bike unlocked. May you ride off on it without asking?

<details><summary>Answer</summary>

No. You already know this one. Phones and accounts follow the same rule.

</details>

Your friend leaves their phone unlocked on the table and goes to get a drink. You know they wouldn't mind much. You pick it up and read their messages "as a joke".

Was anything broken? Was anything stolen? Was it allowed?

## The common wrong idea

"It only counts if I break something, steal something, or mean harm. Just looking is fine, and so is a prank."

It feels right because nothing is missing afterward. But think of a house. Walking in through an unlocked door and looking around is still walking into someone else's house. With computers and accounts the law works the same way: it asks whether you were allowed in. You don't have to break or steal anything for it to count, and it doesn't matter how easy it was. What you do inside can make it worse.

## The idea

**The question is always: is it mine, or do I have the owner's clear permission? If not, don't, however easy it is and whatever the reason.**

In the US the main law is the Computer Fraud and Abuse Act. It forbids getting into a computer or an account **without authorization**, or getting into parts you weren't allowed into. Most countries have a law much like it. Schools and workplaces add their own rules on top, and those can be stricter.

Three things people get wrong:

- **Easy doesn't mean allowed.** A guessed password, an unlocked phone, a door left open by mistake: none of them is permission.
- **A good reason doesn't make it allowed.** "I was only testing it", "I wanted to show them it was weak", and "it was a joke" are not permission either.
- **Knowing a password isn't permission.** If a friend once told you theirs, that covered that one time.

**Sorted:**

Not everything on the right is a federal crime. Some break state law, and some break a school's or a site's rules. None of them is allowed.

| Allowed | Not allowed |
|---|---|
| Practicing on your own devices and your own accounts | Signing in to anyone else's account, even with a password you guessed or were once told |
| Practice games and competitions built for it | Trying passwords, or looking for ways in, on the school's network or any site you don't run |
| Testing something for its owner, with permission in writing that says what you may touch | Reading someone's messages on a phone they left unlocked |
| Telling an owner about a weakness you came across | Knocking a game server or a person offline, or paying a service to do it |
| Learning how attacks work, as in this course | Sending a fake sign-in page "as a prank" |
| | Putting a tracking or spying app on someone else's phone |
| | Buying, selling, or using stolen accounts and passwords |

The consequences are real: suspension or expulsion, a police record, and seized devices have all happened to teenagers who "only looked".

**If you find a weakness by accident.** It happens: a web address that shows someone else's report card, a shared folder open to everyone.

1. **Stop.** Don't look further "to see how bad it is", and don't copy or keep anything. Looking further would be getting in on purpose, and copies spread someone's private information.
2. **Tell the owner privately:** a teacher or the school's IT staff, or the company through its contact page. Many sites list a security contact.
3. **Say what you saw and how you got there.** Then leave it with them.
4. **Don't post it** or show friends first. That gives others the way in before it is fixed.

Done this way, you have helped. Good organizations say thank you, and some pay rewards under published rules.

**If you want to do this for real.** Curiosity about how things break is how people get good at defending them, and the field needs people. There are legal places to practice: capture-the-flag games, practice labs built to be attacked, and school competitions such as CyberPatriot in the US. A professional tester never starts without a signed agreement saying exactly what may be tested and when. That piece of paper is the difference between a job and a crime.

## Play with it

Sort it. Write "mine", "permission", or "neither" beside each, with one other person, and argue any you disagree on.

Try this:
1. Resetting your own forgotten email password.
2. Using your sister's streaming account with the password she gave you last year, after she has said to stop.
3. Checking whether your own home Wi-Fi box still has the sign-in from its manual.
4. Checking whether the neighbor's does.
5. Entering a school-run security competition.
6. Typing a teacher's name and "password1" into the school portal to see whether it works.

Numbers 1, 3, and 5 are yours or have permission. Numbers 2, 4, and 6 are neither. Number 2 shows that permission can be taken back.

## Worked example

Noor (made up) is looking at her grades on the school portal. She opens an old link from her saved pages, and it shows another student's grades. The address ends in `student=2014`. Hers ends in `2041`: the saved link had two digits swapped.

1. She stops. She doesn't try other numbers to see whether it works for them too.
2. She doesn't take a screenshot of the other student's grades.
3. She tells her homeroom teacher that afternoon: "A wrong number at the end of the address shows someone else's grades. I saw one by accident and stopped."
4. The teacher passes it to the school's IT staff, who fix it that week.
5. Noor tells no one else until it is fixed.

Landing on the wrong page by accident and reporting it is what a careful person does. Trying even one more number on purpose, saving what she found, or posting about it would have crossed the line, and would have hurt her classmates.

## Your turn (faded example)

Eli finds that his friend's old gaming password still works. He wants to "teach him a lesson about reuse" by signing in and changing the profile picture.

1. Is the account Eli's? Does he have permission? ___
2. Does the good reason change that? ___
3. What could Eli do that helps? ___

<details><summary>Answer</summary>

1. No, and no.
2. No. A good reason is not permission.
3. Tell his friend, without signing in, that the old password is known and should be changed everywhere it was used.

</details>

## Say why

Why doesn't a good reason make it allowed? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- What decides is whether the owner gave permission.
- Not how easy it was, or why you did it.

</details>

## Practice

1. What is the one question to ask before touching an account or a device?

<details><summary>Answer</summary>

Is it mine, or do I have the owner's clear permission?

</details>

2. A classmate guesses a teacher's password and only looks around. Was a rule broken?

<details><summary>Answer</summary>

Yes. Getting in without permission is the offense. What was done afterward can only make it worse.

</details>

3. Why shouldn't you post about a weakness before it is fixed?

<details><summary>Answer</summary>

It shows everyone the way in while the door is still open.

</details>

4. What does a professional tester have before starting?

<details><summary>Answer</summary>

Written permission from the owner that says what may be tested and when.

</details>

5. Transfer: a volunteer at a food bank notices that the shared spreadsheet of donors' addresses opens for anyone with the link. What should she do, and not do?

<details><summary>Answer</summary>

Tell whoever runs the food bank's files, privately, and say how she found it. She shouldn't copy the sheet, share the link, or look through it further.

</details>

## Check yourself

1. Does "it was easy" make something allowed?
2. Name two things on the "not allowed" side that people think are harmless.
3. What are the first two steps when you find a weakness by accident?

<details><summary>Answer</summary>

1. No.
2. Any two: reading messages on an unlocked phone, signing in with a guessed or old password, a prank sign-in page, knocking someone offline in a game.
3. Stop, then tell the owner privately.

</details>

## Try it outside the lesson

**One thing to do today:** find your school's or workplace's rules for using its computers, and read the part about other people's accounts.

**Worth keeping:** mine, or with permission. Otherwise, don't.

## Where this goes next

- [When people are cruel online](./03-cruelty-online.md)

## Sources and credits

The rule about authorization follows the US Computer Fraud and Abuse Act, 18 U.S.C. 1030. The steps for reporting a weakness follow CISA's coordinated disclosure process (both checked December 31, 2026). Laws differ from place to place, and school and workplace rules add to them. The stories are made up. See [Credits](../../../credits.md).
