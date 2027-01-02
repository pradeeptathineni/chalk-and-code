---
id: security.underneath.public-keys
title: "Two keys: public-key encryption"
summary: "Explain how a public key locks and a private key unlocks, and try it with very small numbers."
level: 3
tags: [security, encryption, public-key]
track: security
unit: underneath
prerequisites: [security.underneath.padlocks-and-codes, math.division-and-factors.remainders, math.powers-and-roots.exponents]
sims: [key-pair]
sources:
  - { title: "Wikipedia, Public-key cryptography", url: "https://en.wikipedia.org/wiki/Public-key_cryptography", license: "CC-BY-SA-4.0", use: reference }
  - { title: "MDN, Transport Layer Security", url: "https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Transport_Layer_Security", license: "CC-BY-SA-2.5", use: reference }
audience: ["grades 6\u20138 and up"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - explain the open-padlock idea
> - calculate a remainder
> - say what public and private keys each do

## From earlier lessons

- From [Padlocks and secret codes](./01-padlocks-and-codes.md), unit 6: the method can be public; the key is what stays secret.
- From [Remainders: when it doesn't come out even](../../math/10-division-and-factors/02-remainders.md), unit 2 of Math: the remainder is always smaller than the number you divide by.
- From [Exponents: multiplying again and again](../../math/11-powers-and-roots/01-exponents.md), unit 10 of Math: an exponent counts how many copies of the base are multiplied together.

What is the remainder when 17 is divided by 5?

<details><summary>Answer</summary>

2.

</details>

## Start here

First, one from daily life. An open padlock is lying on a table. Do you need its key to snap it shut?

<details><summary>Answer</summary>

No. You already know this one.

</details>

Ben wants anyone to be able to send him a locked box that only he can open. He has never met the senders. What could he hand out?

## The common wrong idea

"If the key for locking is public, anyone can unlock too."

It feels right because a door key both locks and unlocks. Picture open padlocks that Ben hands out: anyone can snap one shut, but only Ben's key opens it. In public-key encryption the two keys are different. Knowing the locking key doesn't give you a practical way to work out the unlocking key.

## The idea

Ben hands out **open padlocks** and keeps the only key. Anyone can snap one shut on a box. Only Ben can open it. No secret key ever has to travel.

- **Public key:** the open padlock. Share it freely.
- **Private key:** Ben's key. It never leaves him.

**The real idea uses remainders.** $13 \bmod 5$ means the remainder when 13 is divided by 5, which is 3. It works like a clock face: after the last number you start again.

A tiny version of a method called **RSA**: the public key is the pair (3, 33), and the private number is 7.

- Lock: cube the number, take the remainder after dividing by 33.
- Unlock: raise the result to the power 7, take the remainder by 33.

With numbers this small, anyone can factor 33 as $3 \times 11$ and work out the 7. Real keys use numbers hundreds of digits long, where no practical way to do that is known.

**In practice,** public-key methods are slow for big messages. A secure web connection uses them to check who it is talking to and to agree on a shared key, then uses fast symmetric encryption for the data. Both ideas together are the heart of **TLS**, the protection behind HTTPS.

The keys can also prove who sent something. Ben marks a notice with his private key, and anyone can check the mark with his public key. This is a **digital signature**. So whoever holds a private key can pass as its owner.

## Play with it

[![Two keys](../../../sims/key-pair/preview.png)](../../../sims/key-pair/index.html)

Open the sim: [Two keys](../../../sims/key-pair/index.html)

Try this:
1. Lock a number and send it. Try to open it with the public key.
2. Break the tiny key by trying numbers, then pick a bigger one.
3. Let Eve swap the padlock. Does Ben notice anything?

### Without a screen

Use a box and a paper "padlock" (a clip). Hand several open clips to classmates.

Try this:
1. Each sends you a clipped note. Can they open each other's?
2. What goes wrong if someone swaps your clips for theirs before handing them out?
3. Keep that question for the certificates lesson.

## Worked example

Send the number 4 with public key (3, 33).

1. $4^3 = 64$.
2. $64 \bmod 33 = 31$. So 31 is sent.
3. Unlock: $31^7 \bmod 33 = 4$.
4. To do step 3 by hand, note that 31 leaves the same remainder as $-2$. $(-2)^7 = -128$, and $-128 + 4 \times 33 = 4$.
5. With a calculator, find any remainder this way: divide by 33, drop the decimals, multiply that by 33 and subtract. For $64$: $64 - 1 \times 33 = 31$.

## Your turn (faded example)

Send the number 2 with the same keys.

1. Lock: $2^3 = \square$, and the remainder by 33 is $\square$.
2. Unlock: $\square^7 \bmod 33 = \square$.

<details><summary>Answer</summary>

$2^3 = 8$, and 8 is already less than 33, so 8 is sent. $8^7 = 2{,}097{,}152$. Dividing by 33 leaves 2, the original number.

</details>

## Say why

Why does no secret have to travel with public keys? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Anyone can lock with the public key.
- Only the private key opens, and it never leaves its owner.

</details>

## Practice

1. What is $17 \bmod 5$?

<details><summary>Answer</summary>

2, because $17 = 3 \times 5 + 2$.

</details>

2. Lock the number 5 with (3, 33).

<details><summary>Answer</summary>

$5^3 = 125$, and $125 - 3 \times 33 = 26$.

</details>

3. Why does a website publish its public key but guard its private key?

<details><summary>Answer</summary>

Anyone needs the public one to connect safely. Whoever holds the private one can pretend to be the site.

</details>

4. Transfer: how could Ben use his private key to show a notice really came from him?

<details><summary>Answer</summary>

He can make a signature with his private key that anyone can check with his public key. Changing the notice breaks the check. This is a digital signature, and certificates rely on it.

</details>

## Check yourself

1. Which key locks a message for Ben?
2. Which key opens it?
3. Why use both public-key and symmetric methods?

<details><summary>Answer</summary>

1. Ben's public key.
2. Ben's private key.
3. Public-key solves sharing and identity; symmetric is fast for data.

</details>

## Try it outside the lesson

**One thing to do today:** tell someone the open-padlock story: who can snap it shut, and who can open it.

**Worth keeping:** the public key locks, and only the private key opens.

## Where this goes next

- [Hashing: fingerprints for data](./03-hashing.md)

## Sources and credits

The padlock story and small-number example are original. See the listed Wikipedia and MDN pages for the full methods. See [Credits](../../../credits.md).
