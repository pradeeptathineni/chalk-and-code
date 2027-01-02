---
id: security.underneath.certificates
title: "Certificates and the padlock in your browser"
summary: "Say what a certificate proves, what HTTPS protects, and what neither one promises."
level: 3
tags: [security, certificates, https]
track: security
unit: underneath
prerequisites: [security.underneath.public-keys, security.underneath.hashing, security.how-attacks-work.reading-a-link-and-a-sender]
sims: [cert-chain]
sources:
  - { title: "FTC, What To Do if You Were Scammed", url: "https://consumer.ftc.gov/articles/what-do-if-you-were-scammed", license: "public domain (US government work)", use: reference }
  - { title: "MDN, Transport Layer Security", url: "https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Transport_Layer_Security", license: "CC-BY-SA-2.5", use: reference }
  - { title: "Let's Encrypt, How It Works", url: "https://letsencrypt.org/how-it-works/", license: "free to read; see its terms", use: reference }
  - { title: "FTC, How To Recognize and Avoid Phishing Scams", url: "https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams", license: "public domain (US government work)", use: reference }
audience: ["grades 6\u20138 and up"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - explain what a certificate authority does
> - trace a chain of trust
> - judge a site by its address, not only its padlock

## From earlier lessons

- From [Two keys: public-key encryption](./02-public-keys.md), unit 6: the public key locks and only the private key opens, and a digital signature made with the private key can be checked with the public one.
- From [Hashing: fingerprints for data](./03-hashing.md), unit 6: a hash changes completely when one letter changes.
- From [Reading a link and a sender](../01-how-attacks-work/02-reading-a-link-and-a-sender.md), unit 1: first single slash, go left, name and ending.

Which key does only the owner hold?

<details><summary>Answer</summary>

The private key.

</details>

## Start here

First, one from daily life. A stranger at the door says they are from your bank. Do you believe them only because they say so?

<details><summary>Answer</summary>

No. You already know this one.

</details>

A stranger hands you an open padlock and says, "It's your bank's. Lock your note with it." Why should you believe them?

## The common wrong idea

"The padlock icon means the site is safe and honest."

It feels right because a padlock usually means something is protected.

It means the connection is encrypted to the site named in the address. A scam site can have a valid certificate for its own look-alike name.

## The idea

A public key alone doesn't say whose it is. A **certificate** ties a public key to a site name. It has the name, the key, start and end dates, and a **digital signature** from a **certificate authority** (CA).

To get one, the site's operator proves control of the name. Let's Encrypt, a free CA, checks this automatically. It checks control of the name, not good intentions.

Your browser trusts a built-in list of root authorities. A **chain of trust** links the site to one of them:

```text
root authority  (already trusted by your browser)
  signs -> intermediate authority
             signs -> certificate for school.example
```

The browser checks each signature, the dates and that the name matches the address. The site must also prove it holds the private key, because a certificate is public and anyone could copy it. The signature is made over a **hash** of the certificate, so changing one letter breaks it.

**HTTPS** then gives you three things: others on the way can't read the traffic, they can't change it unnoticed, and you reached the holder of that name.

**Warnings.** If your browser says a connection isn't private, stop. It could not confirm who is at the other end. Don't click through, especially before signing in or paying. Check the device's clock (a wrong date can make a good certificate look expired), try a different network, or ask for help: a child asks a grown-up, and an adult asks whoever looks after the device.

**If you already typed a password** on a page you now doubt, go to the real site yourself, change that password and turn on a second sign-in step. If you gave card or bank details, call the number on your card. It happens to anyone.

Browsers change their icons, so some show a settings symbol instead of a padlock. Read the **address**.

HTTPS hides what you send, but others on the network may still see which site you connect to. Your device also trusts any root certificate you install, and whoever holds it can make certificates your device accepts. Install one only if the person responsible for the device asks.

## Play with it

[![Certificate check](../../../sims/cert-chain/preview.png)](../../../sims/cert-chain/index.html)

Open the sim: [Certificate check](../../../sims/cert-chain/index.html)

Try this:
1. Check the real site one step at a time.
2. Find which slip fails at which check.
3. Visit the look-alike site. Why is there no warning?

### Without a screen

Act the chain with three people: Root, Intermediate and Site. Each writes a slip vouching for the next and signs it with a mark only they use.

Try this:
1. The "browser" knows only Root's mark. Check the slips in order.
2. A pretender makes their own slip for `school.example`. Where does the check fail?
3. With permission, open your browser's certificate details for one site. Find the name, issuer and end date.

## Worked example

You visit `shop.example-deals.example` and there is no warning.

1. The certificate matches that name, so the connection is encrypted to it.
2. Read the address from the right: the registered name is `example-deals.example`.
3. Nothing here says it is the shop you meant, or that it will send goods.
4. Reach the real shop from a saved bookmark or a source you trust.

## Your turn (faded example)

You visit `bank.example.account-help.example` and there is no warning.

1. What does "no warning" tell you? ___
2. What is the registered name? ___
3. How should you reach your bank? ___

<details><summary>Answer</summary>

Only that the connection is encrypted to the name in the address. The registered name is `account-help.example`, not your bank's. Use a saved bookmark, the bank's app or the number on your card.

</details>

## Say why

Why doesn't a padlock show that a site is honest? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A certificate vouches that a key belongs to a name.
- It says nothing about what that name's owner does.

</details>

## Practice

1. Name two things the browser checks.

<details><summary>Answer</summary>

Any two: the signature chain, the name, the dates, that the site holds the private key.

</details>

2. Can someone on the same Wi-Fi read your password on an HTTPS page?

<details><summary>Answer</summary>

Not from the traffic. They can still see some things, such as which site you're connecting to, and HTTPS doesn't protect you if the page itself is a fake.

</details>

3. A school filter or a strange network asks you to install a certificate. Why ask first?

<details><summary>Answer</summary>

A new trusted root lets whoever holds it make certificates your device accepts, so they could read protected traffic. Install one only on the word of whoever is responsible for the device.

</details>

4. Transfer: explain to a younger child, in three sentences, what the padlock does and doesn't do.

<details><summary>Answer</summary>

For example: "It puts your messages in a locked box on the way to a website. It doesn't tell you the website is nice. Check the name, and ask me if you're not sure."

</details>

## Check yourself

1. What does a certificate bind together?
2. Who signs it?
3. What should you read besides the padlock?

<details><summary>Answer</summary>

1. A site name and a public key.
2. A certificate authority.
3. The address.

</details>

## Try it outside the lesson

**One thing to do today:** read the address of one site you sign in to, letter by letter, and save a bookmark to it.

**Worth keeping:** the padlock covers the connection; the address tells you who is on the other end.

## Where this goes next

- [Break a code by counting letters](./05-breaking-a-code-by-counting.md)
- [When something goes wrong](../07-when-something-goes-wrong/index.md)
- [Phishing](../01-how-attacks-work/01-phishing.md), to read it again knowing what the padlock does and does not promise
- [Security track](../index.md)

## Sources and credits

The role-play is original. TLS behavior is summarized from MDN and certificate issuance from Let's Encrypt. See [Credits](../../../credits.md).
