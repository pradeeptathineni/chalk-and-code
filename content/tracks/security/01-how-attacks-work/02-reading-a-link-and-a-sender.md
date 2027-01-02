---
id: security.how-attacks-work.reading-a-link-and-a-sender
title: "Reading a link and a sender"
summary: "Take any web address or sender apart and find the one piece that decides where it goes, so a look-alike can't fool you."
level: 2
tags: [security, phishing, links]
track: security
unit: how-attacks-work
prerequisites: [security.how-attacks-work.phishing]
sims: [link-check]
sources:
  - { title: "CISA Secure Our World, Recognize and Report Phishing", url: "https://www.cisa.gov/secure-our-world/recognize-and-report-phishing", license: "public domain (US government work)", use: reference }
  - { title: "RFC 3986, Uniform Resource Identifier: Generic Syntax", url: "https://www.rfc-editor.org/rfc/rfc3986", license: "IETF Trust (reference only)", use: reference }
  - { title: "RFC 2606, Reserved Top Level DNS Names", url: "https://www.rfc-editor.org/rfc/rfc2606", license: "IETF Trust (reference only)", use: reference }
  - { title: "Public Suffix List", url: "https://publicsuffix.org/", license: "MPL-2.0 (reference only)", use: reference }
audience: ["grades 6\u201312", "adults", "small teams"]
defaultView: learn
estimatedMinutes: 35
---

> **After this lesson you can:**
> - split a web address into its pieces and name each one
> - point to the piece that decides where a link goes
> - read a sender's address the same way, and say why a right-looking sender still isn't proof

## From earlier lessons

- From [Phishing: messages that want you to hurry](./01-phishing.md), unit 1: a phishing message wants you to use its link, so stop and check by a way you already had.

A message says your account is locked and gives a link. What do you do?

<details><summary>Answer</summary>

Don't use the link. Check by a way you already had.

</details>

## Start here

First, one from daily life. A letter has your home address on it, and a famous shop's name is scribbled in one corner. Where does the mail carrier take it?

<details><summary>Answer</summary>

To your home, because the address decides. You already know this one. A link also has one part that decides.

</details>

Two links arrive on the same day. Both are made up, like every address in this lesson.

> `https://lakebank.example.sign-in-check.example/secure`
>
> `https://accounts.lakebank.example/secure`

Both contain `lakebank.example`. One belongs to Lake Bank. Which one, and how sure are you?

Hold on to your answer. By the end of this page you'll be able to prove it.

## The common wrong idea

"If the real name is in the link, the link is real."

It feels right because we read addresses the way we read sentences: from the left, stopping when we find a word we know. A browser doesn't read that way. It looks at one piece, near the middle, and ignores what the rest says. Someone who wants to fool you puts the real name everywhere except that piece.

## The idea

**Find the first single slash after the `//`. Go left from it to the name and its ending. That piece decides where the link goes, and nothing else does.** If a `?` or `#` comes before that slash, go left from it instead. If there is none of the three, start from the end of the address. It decides because one owner registers a name with its ending, and that owner alone controls where it leads, whatever words sit around it.

Here is an address with every piece it can have:

`https://` `lakebank.example@` `news.` `mapleschool.example` `/january?page=2`

| Piece | Here | What it is |
|---|---|---|
| How it's fetched | `https://` | Says the line is private. It says nothing about who is at the other end. A fake site can have it too, because whoever owns a name can set it up. |
| Before an @ | `lakebank.example@` | Set aside by the browser, because that spot is meant for a sign-in name, not a site. It is almost never used honestly, so treat any @ in a link as a warning. |
| Words in front | `news.` | A room inside the site. Whoever owns the site makes these up and can write anything. Some sites rent rooms to anyone, such as free page and form builders. There the site is real and a stranger wrote the page. |
| **The site** | **`mapleschool.example`** | **The name and its ending. This is who you reach.** |
| The page | `/january?page=2` | Everything from the first single slash on. Named by the site's owner, so it can say anything. |

So the address above goes to Maple School, even though it starts with a bank's name.

A name is bought together with its ending. `cornershop.example` and `cornershop.test` are two different sites with two different owners. So are `lakebank.example` and `lakebank-help.example`: a hyphen and an extra word make a brand-new name that anyone can buy.

Some real endings come in two parts, such as `.co.uk`. Then the name is the piece just before both parts. The rule doesn't change: the name plus its whole ending. When you aren't sure how long an ending is, don't guess. Use your own door, as below.

**The ways a link lies, and they all break the same way:**

- the real name is in front of the site: `lakebank.example.sign-in-check.example`
- the real name comes after the slash: `forms.example/riversideclinic`
- the real name is before an @: `mapleschool.example@login-desk.example`
- the name is spelled almost right: `pinemai1.example` has the number 1 where the letter l should be, and `rnapleschool.example` starts with r and n
- an extra word is joined on: `parcelpost-redelivery.example`
- the ending is wrong: `cornershop.test`
- the words you see aren't the address at all. A link's words can say `lakebank.example` and go anywhere.

That last one is why you look first. On a computer, rest the pointer on a link without pressing, and the real address shows at the bottom of the window.

On a phone, pressing and holding a link shows its address, but set this up first on a link you trust. Many iPhones show a live picture of the page instead, which means the page has been loaded. If that happens, press "Hide preview" once, and from then on the phone shows the address. For a message you doubt, skip all of this: don't touch the link, and go by your own door.

**A sender reads the same way.** In `alerts@lakebank.example.mail-desk.example`, the part before the @ is a mailbox name, and anyone can pick any mailbox name. After the @, the rule is the one you know: the name and its ending, here `mail-desk.example`.

Two more things about senders:

- The name in bold at the top of a message ("Lake Bank Security") is typed in by whoever sent it. It proves nothing.
- When the sender's site isn't the one you saved, you can't tell who sent the message, so don't use it. A right one is not proof either, because a sender line can be forged, and a real account can be taken over. Forging works because the sender writes that line, and mail services don't catch every fake. The sender is one clue. The link is another.

**A mismatch means "can't tell", and that is enough.** Some real newsletters send their links through a mail service that counts clicks, so honest mail can show one site and go to another. You don't need to work out which kind you have. If the piece that decides isn't the site you saved, don't use the link.

**Shortened links.** A link like `short.example/q7Lk` hides its real address until you've already gone there. It can't be judged, so don't try. Go to the site by your own door: type the address yourself, or use one you saved.

That is also the answer when you aren't sure about anything else. You never need a message's link. If Lake Bank really wants you, signing in at the address you saved will show you.

## Play with it

[![Link check simulation](../../../sims/link-check/preview.png)](../../../sims/link-check/index.html)

Open the sim: [Link check](../../../sims/link-check/index.html)

Try this:
1. Open the message from **Lake Bank Security**. Show the full sender and press the piece you think decides. If you miss, read why that piece doesn't count, then try again.
2. Do the same for the link, then give your verdict. Read "Why" underneath.
3. Work down the **Inbox**. Four of the twelve messages are real. One can't be judged at all.
4. Press **Quick practice** and see how many you can get in a row without a wrong press. Say the site out loud before you press it.

## Worked example

Maya (made up) gets an email from "Riverside Clinic" asking her to confirm Thursday's appointment. She does have one.

1. She shows the full sender: `reminders@riversideclinic.example`. After the @, the name and ending are `riversideclinic.example`. That matches the address on her appointment card. Good, but not proof.
2. The link's words say `riversideclinic.example/appointments`. She presses and holds. The address underneath is `https://forms.example/riversideclinic/appointments`.
3. She finds the first single slash: it comes right after `forms.example`. Going left, the name and ending are `forms.example`. The clinic's name is after the slash, so it is only the name of a page.
4. The words said one site and the link goes to another. She can't tell who is behind it, so she won't use it.
5. She closes the message, types the clinic's address from her card, and confirms the appointment there.

The sender looked right, and the link still didn't go to the clinic. Reading it took a few seconds.

## Your turn (faded example)

Take this one apart: `https://parcelpost.example@track-desk.example/parcelpost/pay`

1. The first single slash comes right after: ___
2. Is there an @ before that slash? What happens to what's in front of it? ___
3. The name and its ending: ___
4. Is this Parcel Post, whose saved address is `parcelpost.example`? ___

<details><summary>Answer</summary>

1. `track-desk.example`
2. Yes. The browser sets aside `parcelpost.example@`.
3. `track-desk.example`
4. No. The real name appears twice, before the @ and after the slash, and neither place counts.

</details>

## Say why

Why do only the site's name and ending decide where a link goes? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- That part is what an owner has to register.
- The owner can write anything around it.

</details>

## Practice

1. Which piece decides where `https://help.cornershop.example/returns` goes?

<details><summary>Answer</summary>

`cornershop.example`. The word `help.` in front is a room inside the same site, so this one is real if Corner Shop's saved address is `cornershop.example`.

</details>

2. A link starts with `https://` and shows a padlock. What does that tell you about who owns the site?

<details><summary>Answer</summary>

Nothing. It tells you nobody can listen in between you and the site. A fake site can have it as easily as a real one.

</details>

3. The sender is `support.pinemail@quickpost.example`. Where did the mail come from?

<details><summary>Answer</summary>

`quickpost.example`. The part before the @ is a mailbox name, and anyone can choose one with "pinemail" in it.

</details>

4. Spot the difference: `riversideclinic.example` and `riversidec1inic.example`.

<details><summary>Answer</summary>

The second has the number 1 where the letter l should be, in "clinic". It is a different site.

</details>

5. Transfer: a poster in a shop window has a square code to scan for "free Wi-Fi". Your phone shows the address `short.example/Hw4c` before opening it. What do you do?

<details><summary>Answer</summary>

Don't open it. A shortened link hides where it goes, and a sticker can be put over a real code by anyone. Ask the shop for the address, or do without.

</details>

## Check yourself

1. Say the rule for finding the piece that decides.
2. Name three places the real name can appear that don't count.
3. Why isn't a right-looking sender proof?

<details><summary>Answer</summary>

1. Find the first single slash after the `//`, then go left to the name and its ending.
2. In front of the site, after the slash, and before an @. (Also: in the link's words, and in the bold sender name.)
3. A sender line can be forged, and a real account can be taken over.

</details>

## Try it outside the lesson

**One thing to do today:** open a message you know is real, from your school or your bank. Press and hold its link without opening it, and find the name and its ending.

**Worth keeping:** first single slash, go left, name and ending.

## Where this goes next

- [Guessing and reuse: how passwords fall](./03-guessing-and-reuse.md)

## Sources and credits

The parts of an address follow RFC 3986. The made-up sites end in `.example` and `.test`, which RFC 2606 sets aside so that nobody can own them. What to do with a suspicious message follows CISA's Secure Our World (checked December 31, 2026). The messages and examples are original. See [Credits](../../../credits.md).
