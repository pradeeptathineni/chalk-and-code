---
id: security.accounts-and-passwords.using-a-password-manager
title: "Using a password manager"
summary: "Let a password manager make, save, and fill a different long password for every account, and treat its refusal to fill as a warning."
level: 2
tags: [security, passwords, password-manager]
track: security
unit: accounts-and-passwords
prerequisites: [security.accounts-and-passwords.strong-passwords, security.accounts-and-passwords.two-factor, security.how-attacks-work.reading-a-link-and-a-sender]
sims: [vault]
sources:
  - { title: "CISA Secure Our World, Use Strong Passwords", url: "https://www.cisa.gov/secure-our-world/use-strong-passwords", license: "public domain (US government work)", use: reference }
  - { title: "NIST SP 800-63B-4, Digital Identity Guidelines: Authentication", url: "https://pages.nist.gov/800-63-4/sp800-63b.html", license: "public domain (US government work)", use: reference }
  - { title: "RFC 6238, TOTP: Time-Based One-Time Password Algorithm", url: "https://www.rfc-editor.org/rfc/rfc6238", license: "IETF Trust (reference only)", use: reference }
audience: ["grades 6\u201312", "adults", "small teams"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - say the three jobs a password manager does
> - explain why a manager refusing to fill is a warning, and what to do then
> - choose how the manager itself is locked and how you'd get back in

## From earlier lessons

- From [Long, unique passwords and password managers](./01-strong-passwords.md), unit 2: long, random, and different for every account.
- From [Two-factor sign-in](./02-two-factor.md), unit 2: never read out a code, and never approve a sign-in you didn't start.
- From [Reading a link and a sender](../01-how-attacks-work/02-reading-a-link-and-a-sender.md), unit 1: first single slash, go left, name and ending.

In shop.example.com/login, what is the site's name and ending?

<details><summary>Answer</summary>

example.com

</details>

## Start here

First, one from daily life. Which is harder to remember, one phone number or twenty different ones?

<details><summary>Answer</summary>

Twenty. You already know this one. Passwords pile up the same way.

</details>

Count the accounts you have: school, email, games, shops, video. Write the number down.

The lesson on passwords said each one should be long, random, and used once. Could you remember that many? Could anyone?

## The common wrong idea

"Putting every password in one place is like putting all my eggs in one basket."

It feels right because one break-in would lose everything. But look at what people do without a manager: they reuse two or three passwords everywhere. That is one basket too, with a weak lid, copied onto every site they've ever joined. A manager is one basket with one very strong lid, kept in one place.

## The idea

**A password manager does three jobs: it makes passwords, it saves each one with the site it belongs to, and it fills a password only on that site.**

**It makes.** A made password is long and chosen by chance, like `FweZztNAXhfePY5ypje5` (an example: never use one from a lesson). Nobody would think of it, so nobody can guess it. You never need to read it.

**It saves.** Each password is stored together with its site's address. That pairing matters more than it looks.

**It fills.** When you open a sign-in page, the manager reads the page's address, finds the name and its ending, and compares them with what it saved, letter for letter.

- `accounts.brickgames.example` matches `brickgames.example`. It fills.
- `brickgames-rewards.example` doesn't. It won't fill, however real the page looks.

A person can be fooled by a page that looks right. The manager never looks at the page. **So when the manager won't fill, stop. Don't copy the password in by hand.** Then:

1. Check the manager is unlocked. A locked manager offers nothing anywhere.
2. Close the page and go to the site by the address you saved.
3. If it fills there, the first page wasn't the real one. If it still won't fill at the saved address, the reason is a dull one, such as a sign-in page that moved or an app the manager can't fill into. Now it is safe to look the login up in the manager and use it.

**Codes too.** Many managers and authenticator apps also show the six-digit codes for two-step sign-in. At setup, the site and the app share a secret once, usually by scanning a square. After that, both work out the same six digits from the secret and the clock, with a new code every half minute. Nothing is sent between them. A site takes the current code, and often the one just before in case the clocks differ, and nothing older.

**The key to the vault.** A password manager that is a separate app works like this; one built into a phone or browser uses your device lock and account instead. The manager is locked with one passphrase, and that is the one worth remembering. Make it long, use it nowhere else, and turn on a second step for the manager itself.

With most managers the company that makes it can't open your vault or reset your passphrase. That is what keeps it private. It also means a forgotten passphrase is gone for good, so write a recovery sheet on paper and keep it at home with other important papers.

**What a manager can't do:**

- It can't protect a device that is unlocked in someone else's hands. Lock your screen.
- It can't stop you from reading a password or a code to someone on the phone. No real company asks.
- It can't fix a password you never change. If its health check says a password is reused or was in a leak, change it at the site.

**Which one?** The one built into your phone or browser is a fine start. A separate app works across more kinds of devices. For a family or a team, pick one that lets you share single logins without sharing everything. If you're under 13, set it up with a parent.

## Play with it

[![Practice vault simulation](../../../sims/vault/preview.png)](../../../sims/vault/index.html)

Open the sim: [Practice vault](../../../sims/vault/index.html)

Try this:
1. In mission 1, choose where the password comes from. Try a wrong choice first and read why.
2. Run missions 2 and 3 back to back. Read the two addresses out loud and find the piece that differs.
3. In mission 4, press "Try the code from a minute ago" before you fill the fresh one. Watch the clock run down and the code change.
4. In mission 5, decide which login to fix first before you press anything. Then see what the vault thinks.
5. Finish mission 6. Then say, without looking, where a recovery sheet for your own family would live.

## Worked example

Tomas (made up) gets a text: "Stream Hill: your payment failed. Update your card to keep watching." He taps before thinking.

1. A Stream Hill sign-in page opens. It looks right: same colors, same logo.
2. He taps the password box. His manager, which normally offers his Stream Hill login, offers nothing.
3. He remembers the rule: no fill means stop. He looks at the address: `streamhill-billing.example`. His saved login is for `streamhill.example`.
4. He closes the page and opens Stream Hill from his saved address. The manager fills. His payment is fine.
5. He deletes the text.

Tomas made a mistake in the first second, and it cost nothing. The manager checked the one thing he forgot to.

## Your turn (faded example)

Lena's manager has a login saved for `mapleschool.example`. Like most managers, hers goes by the name and its ending. For each page, will it fill?

1. `https://portal.mapleschool.example/sign-in` ___
2. `https://mapleschool.example.portal-desk.example/sign-in` ___
3. `https://mapleschool-portal.example/sign-in` ___

<details><summary>Answer</summary>

1. Yes. The name and ending are `mapleschool.example`; "portal." is a room inside the same site.
2. No. The name and ending are `portal-desk.example`.
3. No. A hyphen and an extra word make a different site.

</details>

## Say why

Why is it a warning when the manager won't fill? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- It compares the site's name letter for letter.
- It never judges how the page looks.

</details>

## Practice

1. Name the three jobs of a password manager.

<details><summary>Answer</summary>

It makes passwords, saves each one with its site, and fills it only on that site.

</details>

2. A sign-in page looks perfect, but your manager offers nothing. What do you do?

<details><summary>Answer</summary>

Stop, and don't copy the password in by hand. Check the manager is unlocked, then close the page and go to the site by your saved address.

</details>

3. Why is a two-step code from a minute ago refused?

<details><summary>Answer</summary>

Site and app work out a new code from the shared secret and the time every half minute. The site accepts the current one, and often the one just before it, and nothing older.

</details>

4. Why should the manager's own passphrase be used nowhere else?

<details><summary>Answer</summary>

If it were reused and leaked from another site, it would open the vault and every login inside.

</details>

5. Transfer: a small club shares one email account among four volunteers, and each has the password in their notes. How would a manager help?

<details><summary>Answer</summary>

The login lives in one shared place, with a made password nobody needs to know. When a volunteer leaves, their access is removed and the password is changed once.

</details>

## Check yourself

1. What does the manager compare before it fills?
2. What is the one password you still remember?
3. What do you keep on paper, and why?

<details><summary>Answer</summary>

1. The name and ending of the page's address against the site it saved.
2. The manager's own passphrase.
3. A recovery sheet for the manager, because most companies can't reset a forgotten passphrase.

</details>

## Try it outside the lesson

**One thing to do today:** find the password manager already on your phone or browser, and look at how many logins it holds. If you're under 13, do it with a parent.

**Worth keeping:** no fill means stop.

## Where this goes next

- [Passkeys and getting back in](./04-passkeys.md)

## Sources and credits

CISA's Secure Our World recommends a password manager and a long, unique password for every account. NIST SP 800-63B-4 tells services to let password managers fill (both checked December 31, 2026). The practice vault's rolling code works on the same idea as RFC 6238 and is simplified. The missions and examples are original. See [Credits](../../../credits.md).
