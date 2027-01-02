---
id: security.accounts-and-passwords.passkeys
title: "Passkeys and getting back in"
summary: "Explain what a passkey is, why a fake site can't use it, and how to plan for a lost device."
level: 2
tags: [security, passkeys]
track: security
unit: accounts-and-passwords
prerequisites: [security.accounts-and-passwords.two-factor, security.how-attacks-work.reading-a-link-and-a-sender]
sims: [sign-in-attacks]
sources:
  - { title: "NIST SP 800-63B-4, Authentication and Authenticator Management (Sec. 3, authenticators and passwords)", url: "https://pages.nist.gov/800-63-4/sp800-63b/authenticators/", license: "public domain (US government work)", use: reference }
  - { title: "NIST SP 800-63B-4, Appendix B, Syncable Authenticators", url: "https://pages.nist.gov/800-63-4/sp800-63b/syncable/", license: "public domain (US government work)", use: reference }
  - { title: "CISA, Cybersecurity Awareness Month (four core steps)", url: "https://www.cisa.gov/cybersecurity-awareness-month", license: "public domain (US government work)", use: reference }
audience: ["grades 5\u20138 and up"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - describe a passkey as a matched pair of keys
> - explain why it doesn't work on a look-alike site
> - make a recovery plan before you need it

## From earlier lessons

- From [Two-factor sign-in](./02-two-factor.md), unit 2: keep recovery codes somewhere safe, for the day the second step is lost.
- From [Reading a link and a sender](../01-how-attacks-work/02-reading-a-link-and-a-sender.md), unit 1: first single slash, go left, name and ending.

What are recovery codes for?

<details><summary>Answer</summary>

Getting back in when you can't use your usual second step.

</details>

## Start here

First, one from daily life. A friend watches you unlock your front door. To get it open, do you have to give your friend the key?

<details><summary>Answer</summary>

No. You already know this one. A passkey also proves something without handing the secret over.

</details>

Suppose you could sign in by unlocking your own phone, and there was no password to type, forget or give away. What would a phishing page ask you for?

## The common wrong idea

"A passkey sends my fingerprint to the website."

It feels right because you touch the sensor at the moment you sign in.

Your fingerprint or face only unlocks the key **on your device**. The website gets a proof made with the key, not your fingerprint and not the private key itself.

## The idea

A **passkey** is a pair of matched keys made for one site.

- The **private** key stays in your device or password manager.
- The **public** key is given to the site. It can check proofs but can't make them.

To sign in, the site sends a fresh puzzle. Your device asks you to unlock, then answers the puzzle with the private key. Your browser ties the answer to the site's real name, so a passkey made for one site is not offered to a look-alike. That is what **phishing-resistant** means: it doesn't depend on you noticing the fake.

Many passkeys **sync** (copy themselves) between your devices through an account, so a lost phone doesn't lose them. That makes the sync account very important: protect it well. Don't add your passkey to someone else's device, and don't use one on a shared computer in a way that saves it there.

**Getting back in.** Before anything goes wrong:

1. Have two ways in, such as a passkey on two devices, or a passkey and a spare security key.
2. Save recovery codes.
3. Check that the recovery email and phone number are yours and current.

Passkeys don't stop every attack. Someone who can unlock your device can use what is on it, so keep a screen lock, and watch for scams that ask you to add **their** device to your account.

**If you already added a stranger's device or typed your password on a fake page:** it happens to anyone. Open the real site yourself, change the password, remove devices and passkeys you don't know, and check the recovery email and phone. A child tells a grown-up right away.

## Play with it

[![Who gets in?](../../../sims/sign-in-attacks/preview.png)](../../../sims/sign-in-attacks/index.html)

Open the sim: [Who gets in?](../../../sims/sign-in-attacks/index.html)

Try this:
1. Send the fake sign-in page at a password with an app code. What does the fake page get?
2. Change to a passkey and send it again. Why is there nothing to hand over?
3. In Everything, find a protection that stops all four attacks.

### Without a screen

[![Who gets in?](../../../sims/sign-in-attacks/preview.png)](../../../sims/sign-in-attacks/index.html)

Open the sim: [Who gets in?](../../../sims/sign-in-attacks/index.html)

Try this:
1. Send the fake sign-in page at a password with an app code. What does the fake page get?
2. Change to a passkey and send it again. Why is there nothing to hand over?
3. In Everything, find a protection that stops all four attacks.

### Without a screen

Make two cards for a site: a "lock card" with a shape cut out of it (public) and the cut-out shape (private). Keep the shape hidden in your hand.

Try this:
1. The "site" shows its lock card. Fit your shape without handing it over.
2. A "fake site" shows a different lock card. Does your shape fit?
3. The paper model has a flaw: someone who studies the lock card could cut a copy. Real keys use math that makes this impractical. Why does that matter?

## Worked example

Leo adds a passkey to an email account.

1. In the account's security settings, choose **add a passkey**.
2. Unlock the phone to confirm. The phone creates the pair and keeps the private key.
3. Leo signs out and signs in again to test it.
4. Leo saves recovery codes on paper in a drawer at home, and checks that the recovery phone number is current. These give a way back in if the phone is lost.
5. Later, a link opens a sign-in page with a name that only looks like the email site's. No passkey is offered, because Leo's passkey was made for the real name. Leo closes the page and opens the real site from a bookmark.

## Your turn (faded example)

A passkey for `books.example` is on your tablet. A link takes you to `books-example-login.example`.

1. Will the passkey be offered there? ___
2. Why? ___
3. The page then asks for a password instead. What does that tell you? ___

<details><summary>Answer</summary>

No. The passkey is tied to the real site's name, and this is a different name. A page asking for a password because your passkey "isn't working" is a warning sign: close it and open the real site yourself.

</details>

## Say why

Why does a look-alike site get nothing from a passkey? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The secret never leaves your device.
- It is only used for the site it was made for.

</details>

## Practice

1. Which key does the website hold?

<details><summary>Answer</summary>

The public key. It can check your proof but can't sign in as you.

</details>

2. A website's account database is stolen. Why is a public key less useful to a thief than a password?

<details><summary>Answer</summary>

A public key can't be used to sign in, and it was made for that one site. A stolen password can be guessed from its hash and tried elsewhere if reused.

</details>

3. You have one passkey, on one phone, and it doesn't sync. What is the risk and the fix?

<details><summary>Answer</summary>

If the phone is lost or broken you may be locked out. Add a second passkey or security key and save recovery codes.

</details>

4. Transfer: a friend says, "Passkeys mean I can stop locking my phone." Answer them.

<details><summary>Answer</summary>

The screen lock guards the passkey. Without it, whoever holds the phone can sign in as you. Keep the lock.

</details>

## Check yourself

1. Where does the private key stay?
2. Why can't a look-alike site use your passkey?
3. Name one thing to set up before you lose a device.

<details><summary>Answer</summary>

1. On your device or in your password manager.
2. The browser only uses it for the site name it was made for.
3. A second way in, or saved recovery codes.

</details>

## Try it outside the lesson

**One thing to do today:** check that the recovery email and phone number on your main email account are yours and current. A child does this with a grown-up.

**Worth keeping:** set up a second way in before you need it.

## Where this goes next

- [Devices and updates](../03-devices-and-updates/index.md)
- [Padlocks and two keys](../06-underneath/02-public-keys.md)

## Sources and credits

The paper-shape model is original. Passkey properties follow NIST SP 800-63B-4, which calls them syncable authenticators when they sync. See [Credits](../../../credits.md).
