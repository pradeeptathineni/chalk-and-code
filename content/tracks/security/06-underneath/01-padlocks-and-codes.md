---
id: security.underneath.padlocks-and-codes
title: "Padlocks and secret codes"
summary: "Encrypt with a shift code, explain the job of a key, and say why real ciphers need far more keys."
level: 2
tags: [security, encryption]
track: security
unit: underneath
prerequisites: [security.how-attacks-work.guessing-and-reuse, math.powers-and-roots.exponents]
sims: [code-wheel]
sources:
  - { title: "Wikipedia, Caesar cipher", url: "https://en.wikipedia.org/wiki/Caesar_cipher", license: "CC-BY-SA-4.0", use: reference }
  - { title: "NIST FIPS 197, Advanced Encryption Standard", url: "https://csrc.nist.gov/pubs/fips/197/final", license: "public domain (US government work)", use: reference }
audience: ["grades 6\u20138 and up"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - use the words plaintext, ciphertext and key
> - encrypt and decrypt with a shift code
> - explain why a small number of keys is weak

## From earlier lessons

- From [Guessing and reuse: how passwords fall](../01-how-attacks-work/03-guessing-and-reuse.md), unit 1: a guesser tries choices one after another, likely ones first.
- From [Exponents: multiplying again and again](../../math/11-powers-and-roots/01-exponents.md), unit 10 of Math: an exponent counts how many copies of the base are multiplied together.

How many two digit codes are there, 00 to 99?

<details><summary>Answer</summary>

100.

</details>

## Start here

First, one from daily life. You lock a box and send it to a friend. What does your friend need to open it?

<details><summary>Answer</summary>

The key. You already know this one.

</details>

You want to send a friend a note through five classmates. How could it arrive so only your friend can read it?

## The common wrong idea

"The safest code is one with a secret method nobody else knows."

It feels right because a trick that nobody knows seems impossible to beat.

Methods get discovered. Good encryption can be published for anyone to study and stays safe because the **key** is secret.

## The idea

Put the note in a box with a padlock. The box travels; only someone with the key opens it.

**Encryption** does this with math. The readable message is **plaintext**. The scrambled one is **ciphertext**. A **key** controls how to scramble and unscramble.

A **shift code** (Caesar cipher) moves each letter along the alphabet. With key 3, A becomes D, B becomes E, and Z wraps round to C.

```text
ABCDEFGHIJKLMNOPQRSTUVWXYZ
DEFGHIJKLMNOPQRSTUVWXYZABC
```

It can be broken by hand: there are only 25 useful keys, so you can try them all.

**The real idea** is the same shape with far better machinery. A standard cipher called **AES** works on bits (the 0s and 1s a computer stores), mixes them over many rounds and has keys of 128 bits or more. A 128-bit key allows $2^{128}$ choices, a number with 39 digits. Using one shared key to lock and unlock is called **symmetric** encryption.

Its puzzle: how do two people agree on the key if others are listening? The next lesson answers that.

If every pair of friends needs its own key, $n$ friends need $n \times (n - 1) \div 2$ keys: 3 friends need 3, and 4 need 6. Two shifts in a row add up, so 3 then 5 is the same as one shift of 8.

## Play with it

[![Code wheel](../../../sims/code-wheel/preview.png)](../../../sims/code-wheel/index.html)

Open the sim: [Code wheel](../../../sims/code-wheel/index.html)

Try this:
1. Turn the wheel and read your locked note.
2. Open the note you were not given the key for. How many tries did it take?
3. Lock a note twice. Is it any harder to open?

### Without a screen

Cut two paper strips with the alphabet, and tape one into a loop around the other to make a code wheel.

Try this:
1. Set a key and swap short messages with a partner.
2. Receive one without the key. How long does trying every shift take?
3. Optional Python. Run it, then change the key.

```python
def shift(text, key):
    out = ""
    for ch in text.upper():
        if "A" <= ch <= "Z":
            out += chr((ord(ch) - ord("A") + key) % 26 + ord("A"))
        else:
            out += ch
    return out

secret = shift("meet at noon", 3)
print(secret)             # PHHW DW QRRQ
print(shift(secret, -3))  # MEET AT NOON
```

## Worked example

Decrypt `KHOOR` with key 3.

1. Decrypting goes backwards 3 letters.
2. K→H, H→E, O→L, O→L, R→O.
3. The message is `HELLO`.

## Your turn (faded example)

Decrypt `GEJI` with key 4.

1. Decrypting goes ___ 4 letters.
2. G → ___
3. E → ___
4. Whole message: ___

<details><summary>Answer</summary>

Backwards. G becomes C and E becomes A. J becomes F and I becomes E, so the message is `CAFE`.

</details>

## Say why

Why can the method of a code be public? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- Safety rests on the key, which stays secret.
- With too few keys, someone can simply try them all.

</details>

## Practice

1. Encrypt `ZOO` with key 3.

<details><summary>Answer</summary>

`CRR`. Z wraps round: A, B, C.

</details>

2. Crack `DPEF` without being told the key.

<details><summary>Answer</summary>

Try shifts in turn. Going back 1 gives `CODE`, a real word, so the key was 1. With only 25 keys this is quick.

</details>

3. A message is shifted by 3 and then by 5. Is that safer than one shift?

<details><summary>Answer</summary>

No. It is the same as one shift of 8, so there are still only 25 useful keys.

</details>

4. Transfer: 4 friends each want a different secret key with each other friend. How many keys? What about 30 friends?

<details><summary>Answer</summary>

Each pair needs one: $4 \times 3 \div 2 = 6$, and $30 \times 29 \div 2 = 435$. Sharing keys gets hard quickly, which motivates public keys.

</details>

## Check yourself

1. What is ciphertext?
2. What should be secret, the method or the key?
3. Why is a shift code weak?

<details><summary>Answer</summary>

1. The scrambled form of a message.
2. The key.
3. There are so few keys that all can be tried by hand.

</details>

## Try it outside the lesson

**One thing to do today:** write your first name with a shift of 3, then turn it back.

**Worth keeping:** the method can be public; the key is what stays secret.

## Where this goes next

- [Two keys: public-key encryption](./02-public-keys.md)

## Sources and credits

The activities and code are original. The shift cipher is described on Wikipedia, and AES is defined in FIPS 197. See [Credits](../../../credits.md).
