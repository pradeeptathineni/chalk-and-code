---
id: security.how-attacks-work.guessing-and-reuse
title: "Guessing and reuse: how passwords fall"
summary: "Explain why common, short and reused passwords fail, and why length helps."
level: 1
tags: [security, passwords]
track: security
unit: how-attacks-work
prerequisites: []
sims: [guess-time]
sources:
  - { title: "NIST SP 800-63B-4, Authentication and Authenticator Management (Sec. 3, authenticators and passwords)", url: "https://pages.nist.gov/800-63-4/sp800-63b/authenticators/", license: "public domain (US government work)", use: reference }
  - { title: "CISA Secure Our World, Use Strong Passwords (archived page)", url: "https://www.cisa.gov/secure-our-world/use-strong-passwords", license: "public domain (US government work)", use: reference }
audience: ["grades 5\u20138 and up"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - explain why popular passwords are guessed first
> - count how many choices a PIN or password has
> - explain why reusing a password spreads one break-in to other accounts

## Start here

First, one from daily life. A friend has to guess your favorite color. Will they try red and blue first, or a color they have to stop and think of?

<details><summary>Answer</summary>

Red and blue, the common ones. You already know this one. Password guessers start the same way.

</details>

Two locks have number wheels. One has 3 wheels, the other 4. How many more settings would you have to try on the second one? Guess before you count.

## The common wrong idea

"Nobody is going to sit there typing guesses at **my** account."

It feels right if you picture one person guessing by hand.

Nobody has to. Programs do the guessing, and they try many accounts, not only yours. They don't start at `aaaa` either. They start with the passwords people use most.

## The idea

There are three common ways in, and you can block each one.

| How it happens | What blocks it |
|---|---|
| Guessing popular choices (`123456`, a pet's name, a birthday) | a password that isn't on anyone's list |
| Trying every possibility | length |
| Reusing a password stolen from another site | a different password for every account |

**Counting choices.** A wheel with 10 digits has 10 settings. Each extra wheel multiplies by 10:

$$10 \times 10 \times 10 \times 10 = 10^4 = 10{,}000$$

With 26 lowercase letters and length 8, there are $26^8 = 208{,}827{,}064{,}576$ choices. That sounds huge, but suppose a thief has a stolen file and can test 10 billion guesses each second. All of them take about 21 seconds. (Speed varies a lot with how the site stored the passwords.) A random 15-letter string has $26^{15}$ choices, billions of times more again.

This counting only works for **random** choices. `iloveyou` is 8 letters, but it is on every guesser's list.

**Sites help too.** A well-run site slows or blocks repeated wrong guesses, rejects passwords known to be stolen or common, and stores passwords scrambled. You can't see how well a site does this, so don't count on it.

**Reuse** is the quiet danger. If a small forum leaks your email and password, a program can try the same pair on your email, games and shops. One leak becomes many.

**If a password of yours has already leaked:** it happens to anyone. Change it on your email first, then everywhere else you used it. If money is involved, call the bank on the number on your card. A child asks a grown-up to help.

## Play with it

[![How long to guess it?](../../../sims/guess-time/preview.png)](../../../sims/guess-time/index.html)

Open the sim: [How long to guess it?](../../../sims/guess-time/index.html)

Try this:
1. Pick one of the phrases people choose. Where does the marker land?
2. Change how fast the guesser can guess.
3. In Everything, share one passphrase across five accounts. What does one leak open?

### Without a screen

[![How long to guess it?](../../../sims/guess-time/preview.png)](../../../sims/guess-time/index.html)

Open the sim: [How long to guess it?](../../../sims/guess-time/index.html)

Try this:
1. Pick one of the phrases people choose. Where does the marker land?
2. Change how fast the guesser can guess.
3. In Everything, share one passphrase across five accounts. What does one leak open?

### Without a screen

Make a "lock" from 2 paper strips with the digits 0–9. A partner secretly picks a setting.

Try this:
1. Count the settings for 2 wheels. Then for 3.
2. Partner picks a "favorite", such as a repeated digit. Guess favorites first. How many guesses did it take?
3. Partner picks by rolling dice or drawing numbered slips. Do your favorite guesses still help?

## Worked example

How many 6-digit PINs are there, and how does that compare with 4 digits?

1. Each place has 10 choices.
2. Six places: $10^6 = 1{,}000{,}000$.
3. Four places: $10^4 = 10{,}000$.
4. $1{,}000{,}000 \div 10{,}000 = 100$. Two more digits make 100 times as many PINs.

A phone also locks or delays after wrong tries, which is why a short PIN can protect a phone but should never be a website password.

## Your turn (faded example)

A code uses 4 lowercase letters, chosen at random.

1. Choices for one place: ___
2. Total choices: ___
3. If one more letter is added, the total is multiplied by ___

<details><summary>Answer</summary>

There are 26 choices per place. Four places give $26^4 = 456{,}976$. A fifth letter multiplies the total by 26.

</details>

## Practice

1. How many settings does a 3-wheel digit lock have?

<details><summary>Answer</summary>

$10^3 = 1{,}000$, from 000 to 999.

</details>

2. Why is `Fluffy2015` weak even though it has a capital and numbers?

<details><summary>Answer</summary>

It is a pet name and a year, both easy to find or guess, and guessing programs try that pattern early. Adding a capital and digits in the usual places adds little.

</details>

3. Sam uses one long password on five sites. One site leaks it. What is at risk, and what should Sam do?

<details><summary>Answer</summary>

All five accounts. Sam should give each a different password, starting with email, because email can reset the others, and turn on a second sign-in step.

</details>

4. Transfer: a site allows only 5 wrong guesses an hour. Does that protect a reused password that was stolen elsewhere?

<details><summary>Answer</summary>

No. The thief already knows it and needs only one try. Limits slow guessing. A unique password is what stops reuse.

</details>

## Check yourself

1. Why are popular passwords dangerous even if a site limits guesses?
2. What does each extra random character do to the number of choices?
3. How do you stop one leak from opening other accounts?

<details><summary>Answer</summary>

1. They can be right within the first few tries.
2. Multiplies it by the number of possible characters.
3. Use a different password for every account.

</details>

## Try it outside the lesson

**One thing to do today:** think of your email password, and if you use it anywhere else, change it on the email account to one used nowhere else.

**Worth keeping:** a different password for each account stops one leak from opening the rest.

## Where this goes next

- [Scams and social engineering](./04-scams-and-social-engineering.md)
- [Long, unique passwords](../02-accounts-and-passwords/01-strong-passwords.md)

## Sources and credits

The counting examples and paper lock are original. The guessing rate is an assumption chosen to make the sizes visible. See [Credits](../../../credits.md).
