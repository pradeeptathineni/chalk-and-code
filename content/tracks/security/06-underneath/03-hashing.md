---
id: security.underneath.hashing
title: "Hashing: fingerprints for data"
summary: "Explain what a hash does, how it differs from encryption, and why sites store salted password hashes."
level: 3
tags: [security, hashing, passwords]
track: security
unit: underneath
prerequisites: [security.how-attacks-work.guessing-and-reuse]
sims: [hash-bench]
sources:
  - { title: "NIST FIPS 180-4, Secure Hash Standard", url: "https://csrc.nist.gov/pubs/fips/180-4/upd1/final", license: "public domain (US government work)", use: reference }
  - { title: "Python documentation, hashlib", url: "https://docs.python.org/3/library/hashlib.html", license: "PSF-2.0", use: reference }
  - { title: "NIST SP 800-63B-4, Authentication and Authenticator Management (Sec. 3, authenticators and passwords)", url: "https://pages.nist.gov/800-63-4/sp800-63b/authenticators/", license: "public domain (US government work)", use: reference }
audience: ["grades 6\u20138 and up"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - compute a toy hash and find a collision
> - explain why a hash isn't encryption
> - say what a salt is for

## From earlier lessons

- From [Guessing and reuse: how passwords fall](../01-how-attacks-work/03-guessing-and-reuse.md), unit 1: common passwords are tried first.

Which is tried first, a common password or a random one?

<details><summary>Answer</summary>

A common one.

</details>

## Start here

First, one from daily life. You count 12 coins into a jar. Later you count 11. Has something changed?

<details><summary>Answer</summary>

Yes. You already know this one. A hash is a check like that count, though far harder to fool.

</details>

You download a large file. How could you check that not a single letter changed, without comparing the whole thing?

## The common wrong idea

"A hash is encryption you can reverse if you have the key."

It feels right because both turn readable text into scrambled characters.

A hash has no key and no way back. It is made to check, not to hide and recover.

## The idea

A **hash function** turns any input into a short output of fixed length. The same input always gives the same output.

A toy one: give a=1, b=2 and so on, add the letters, keep the last digit. `cat` is $3+1+20 = 24$, so its hash is 4. But `act` also gives 4. That is a **collision**, and here you can find one by hand.

A real one such as **SHA-256** gives 256 bits, written as 64 characters. A tiny change gives a completely different result, and nobody has a practical way to find two inputs that match.

```text
cat  -> 77af778b51abd4a3...
Cat  -> 48735c4fae42d150...
cat. -> 248a128397d8e9c5...
```

(Only the first 16 characters are shown.)

**Passwords.** A good site stores a hash, not your password. When you sign in it hashes what you typed and compares. NIST requires:

- a **salt**: random data added for each account, so two people with one password get different hashes
- a **deliberately slow** password-hashing method, so each guess costs a thief more

Plain SHA-256 is fast, so it is not enough on its own for passwords. A hash also can't rescue a common password: a thief can hash popular ones and compare.

There are only so many outputs, so with one more input than outputs, two must match. A matching hash shows two copies are the same, not that a file is safe.

## Play with it

[![Fingerprints for words](../../../sims/hash-bench/preview.png)](../../../sims/hash-bench/index.html)

Open the sim: [Fingerprints for words](../../../sims/hash-bench/index.html)

Try this:
1. Find a word with the same toy hash as `dog`.
2. Change one letter and count how many of SHA-256's bits move.
3. Give two people the same password, then add salt.

### Without a screen

[![Fingerprints for words](../../../sims/hash-bench/preview.png)](../../../sims/hash-bench/index.html)

Open the sim: [Fingerprints for words](../../../sims/hash-bench/index.html)

Try this:
1. Find a word with the same toy hash as `dog`.
2. Change one letter and count how many of SHA-256's bits move.
3. Give two people the same password, then add salt.

### Without a screen

Use the toy hash on your own made-up words.

Try this:
1. Find another word with the same hash as `dog`.
2. Change one letter of a word. Does the toy hash change much?
3. Optional Python. Compare the outputs for your two words.

```python
import hashlib
for word in ["cat", "Cat"]:
    print(word, hashlib.sha256(word.encode()).hexdigest()[:16])
```

## Worked example

Find the toy hash of `bee`.

1. Turn each letter into its number: b=2, e=5, e=5.
2. Add them, so every letter counts: 12.
3. Keep only the last digit, so the hash is always one digit long: 2.

## Your turn (faded example)

Find the toy hash of `sun`.

1. s=19, u=21, n=14.
2. Sum: ___
3. Hash: ___

<details><summary>Answer</summary>

$19 + 21 + 14 = 54$, so the hash is 4, colliding with `cat`.

</details>

## Say why

Why can a site check your password without storing it? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The same input always gives the same hash.
- So it compares hashes, and the hash can't be read backward.

</details>

## Practice

1. How many possible outputs does the toy hash have?

<details><summary>Answer</summary>

Ten, 0 to 9.

</details>

2. With 11 different words, must there be a collision?

<details><summary>Answer</summary>

Yes. Eleven words and ten outputs means two share one. Every fixed-length hash has collisions; a good one makes them impractical to find.

</details>

3. Two users both choose `sunshine`. Why should their stored hashes differ?

<details><summary>Answer</summary>

So a thief can't tell they match or crack both with one piece of work. Different salts do that. The better fix for the users is not to use a common password.

</details>

4. Transfer: a club posts a file and its SHA-256 value on its website. What does matching prove, and what doesn't it prove?

<details><summary>Answer</summary>

It shows your copy is the same as the file that value was made from. It doesn't show the file is safe, and if an attacker could change both the file and the posted value, the match means nothing.

</details>

## Check yourself

1. Can you turn a hash back into the input by using a key?
2. What is a salt?
3. What is a collision?

<details><summary>Answer</summary>

1. No. A hash uses no key and has no way back.
2. Random data stored with each account and mixed into the password hash.
3. Two different inputs with the same output.

</details>

## Try it outside the lesson

**One thing to do today:** work out the toy hash of a short word you like.

**Worth keeping:** a hash is for checking a match, and it has no way back.

## Where this goes next

- [Certificates and the padlock in your browser](./04-certificates.md)

## Sources and credits

The toy hash and activities are original. SHA-256 is defined in FIPS 180-4, and password storage rules follow NIST SP 800-63B-4. See [Credits](../../../credits.md).
