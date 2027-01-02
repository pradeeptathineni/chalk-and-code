---
id: security.accounts-and-passwords.strong-passwords
title: "Long, unique passwords and password managers"
summary: "Make a long random passphrase and explain how a password manager keeps every account different."
level: 1
tags: [security, passwords]
track: security
unit: accounts-and-passwords
prerequisites: [security.how-attacks-work.guessing-and-reuse]
sims: [guess-time]
sources:
  - { title: "NIST SP 800-63B-4, Authentication and Authenticator Management (Sec. 3, authenticators and passwords)", url: "https://pages.nist.gov/800-63-4/sp800-63b/authenticators/", license: "public domain (US government work)", use: reference }
  - { title: "CISA Secure Our World, Use Strong Passwords (archived page)", url: "https://www.cisa.gov/secure-our-world/use-strong-passwords", license: "public domain (US government work)", use: reference }
  - { title: "CISA, Cybersecurity Awareness Month (four core steps)", url: "https://www.cisa.gov/cybersecurity-awareness-month", license: "public domain (US government work)", use: reference }
audience: ["grades 5\u20138 and up"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - make a long passphrase by chance, not by choice
> - say what a password manager does
> - judge password advice against current guidance

## From earlier lessons

- From [Guessing and reuse: how passwords fall](../01-how-attacks-work/03-guessing-and-reuse.md), unit 1: common passwords are guessed first, and a different password for each account stops one leak from opening the rest.

One site leaks a password you used in three places. How many accounts are at risk?

<details><summary>Answer</summary>

All three.

</details>

## Start here

First, one from daily life. One key opens your home, your bike lock and your locker. You lose it. How many of the three are at risk?

<details><summary>Answer</summary>

All three. You already know this one. A reused password works the same way.

</details>

Which is stronger: `P@ssw0rd!` or four unrelated words drawn from a big list? Which could you remember tomorrow?

## The common wrong idea

"A strong password needs a capital, a number and a symbol, and I should change it every month."

That was common advice. It led people to make small, predictable changes, such as `Summer1!` then `Summer2!`. Current rules from NIST, a US standards agency, tell services **not** to require mixtures of character types and **not** to force regular changes. Change a password when there is reason to think someone else has it.

## The idea

Three words cover it: **long**, **random**, **unique**.

- **Long.** NIST tells services to require at least 15 characters when a password is the only sign-in step, at least 8 when it is one of two steps, and to allow at least 64. CISA, the US cyber safety agency, has advised 16 or more. Aim for 16.
- **Random.** Let chance or a program choose. A phrase of unrelated words works well. Song lyrics, quotes and family facts don't.
- **Unique.** One account, one password.

**Don't use the examples from any lesson, this one included.** Printed examples end up on guessers' lists.

A **password manager** is a program that makes, stores and fills in passwords. You remember one long passphrase (a password made of several words) for the manager and protect it with a second sign-in step. It remembers the rest, and it usually won't fill a password into a look-alike site, which helps against phishing. Phones and browsers have one built in, and there are separate apps.

If you can't use one yet, a paper list kept somewhere private at home is better than reusing one password. Don't carry it in a school bag or a wallet.

**Email first.** Your email can reset your other passwords, so give it the strongest protection.

**If someone may already have a password of yours:** it happens to anyone. Open the real app or site yourself and change it, starting with email. If money is involved, call the bank on the number on your card. A child asks a grown-up to help.

## Play with it

[![How long to guess it?](../../../sims/guess-time/preview.png)](../../../sims/guess-time/index.html)

Open the sim: [How long to guess it?](../../../sims/guess-time/index.html)

Try this:
1. Roll four words from the 36-word list, then from the 7,776-word list. Compare the times.
2. Which helps more here: one more word, or a bigger list?
3. Never use a phrase the sim printed. Say why.

### Without a screen

[![How long to guess it?](../../../sims/guess-time/preview.png)](../../../sims/guess-time/index.html)

Open the sim: [How long to guess it?](../../../sims/guess-time/index.html)

Try this:
1. Roll four words from the 36-word list, then from the 7,776-word list. Compare the times.
2. Which helps more here: one more word, or a bigger list?
3. Never use a phrase the sim printed. Say why.

### Without a screen

Roll a die to build a practice word list. Write 36 words in a 6 by 6 grid. Roll twice (row, column) to pick each word.

Try this:
1. Roll four words. Make a silly picture in your head that joins them.
2. Count the possible four-word results from your 36-word grid.
3. Why would choosing your favorite words from the grid be weaker than rolling?

## Worked example

A dice word list has $6^5 = 7{,}776$ words, one for each result of five dice. How many four-word passphrases does it give?

1. Each word has 7,776 choices.
2. Four words: $7{,}776^4$, about 3,700 million million. Multiply, because every first word can be followed by any second word, and so on.
3. Five words: 7,776 times more again, about 28 million million million.
4. The strength comes from the rolls. A sentence you invent is far easier to guess than its length suggests.

## Your turn (faded example)

From your 6 by 6 grid:

1. Choices per word: ___
2. Choices for 3 words: ___
3. One more word multiplies the total by ___

<details><summary>Answer</summary>

36 choices per word. Three words give $36^3 = 46{,}656$. A fourth word multiplies by 36. That is still small, which is why real lists have thousands of words.

</details>

## Say why

Why does a password picked by chance resist guessing? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- It comes from a huge number of possibilities.
- No habit of yours narrows them down.

</details>

## Practice

1. Your password manager offers `vR7qLm2xTe9bKw4Z`. You can't remember it. Is that a problem?

<details><summary>Answer</summary>

No. The manager remembers it. It is long and random and used once, which is what matters.

</details>

2. Rank from weakest to strongest and explain: a birthday; a favorite team plus 123; five dice-rolled words.

<details><summary>Answer</summary>

Birthday, then team plus 123, then five rolled words. The first two are facts and patterns that guessers try early. The rolled words are random and long.

</details>

3. A site makes you change your password every 30 days. What can you do to stay safe without weak patterns?

<details><summary>Answer</summary>

Let the manager generate a fresh random one each time. Don't add 1 to the old one.

</details>

4. Transfer: your family shares one video account. Write a safe way to handle its password.

<details><summary>Answer</summary>

Use a long unique password, share it through a manager's family sharing feature where one exists, turn on a second step on the owner's account, and change it if a device is lost or someone should no longer have access.

</details>

## Check yourself

1. What three words describe a good password?
2. When should you change a password?
3. Why protect email first?

<details><summary>Answer</summary>

1. Long, random, unique.
2. When there is a sign it has leaked or someone else knows it, or when you have reused it.
3. It can reset the passwords on other accounts.

</details>

## Try it outside the lesson

**One thing to do today:** give your email account a long password that you use nowhere else.

**Worth keeping:** long, random, and different for every account.

## Where this goes next

- [Two-factor sign-in](./02-two-factor.md)

## Sources and credits

The dice grid is an original activity. Length and change rules follow NIST SP 800-63B-4, and the 16-character advice is CISA's. See [Credits](../../../credits.md).
