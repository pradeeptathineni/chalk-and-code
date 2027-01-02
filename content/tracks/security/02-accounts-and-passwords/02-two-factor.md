---
id: security.accounts-and-passwords.two-factor
title: "Two-factor sign-in"
summary: "Turn on a second sign-in step and choose a stronger kind when one is offered."
level: 2
tags: [security, mfa]
track: security
unit: accounts-and-passwords
prerequisites: [security.accounts-and-passwords.strong-passwords]
sims: [sign-in-attacks]
sources:
  - { title: "NIST SP 800-63B-4, Authentication and Authenticator Management (Sec. 3, authenticators and passwords)", url: "https://pages.nist.gov/800-63-4/sp800-63b/authenticators/", license: "public domain (US government work)", use: reference }
  - { title: "CISA Secure Our World, Turn On MFA (archived page)", url: "https://www.cisa.gov/secure-our-world/turn-mfa", license: "public domain (US government work)", use: reference }
  - { title: "CISA, Cybersecurity Awareness Month (four core steps)", url: "https://www.cisa.gov/cybersecurity-awareness-month", license: "public domain (US government work)", use: reference }
audience: ["grades 5\u20138 and up"]
defaultView: learn
estimatedMinutes: 30
---

> **After this lesson you can:**
> - explain why two different kinds of proof beat one
> - compare text codes, app codes, app prompts and security keys
> - keep a second step from being phished or lost

## Start here

A bank card needs the card **and** a PIN. Why not just one of them?

## The common wrong idea

"With two-factor on, I can't be phished."

It feels right because a stolen password alone no longer gets in.

A fake page can ask for your password and then for your code, and pass both to the real site while the code still works. A second step stops many attacks, and some kinds stop much more than others.

## The idea

A sign-in can ask for something you **know** (password), something you **have** (phone, security key), or something you **are** (fingerprint, face). Using two different kinds is **multi-factor authentication** (MFA), often called two-factor or two-step sign-in. Two passwords are still only one kind.

| Second step | How it works | Protection |
|---|---|---|
| Security key (a small device you plug in or tap) or passkey | your device answers only the real site | strongest, resists phishing |
| Authenticator app code | a short code that changes | good, but can be typed into a fake page |
| App prompt | tap approve | good if you only approve sign-ins you started |
| Text or voice code | a code sent to your phone number | weakest of these, still far better than none |

NIST calls phone-network codes (text and voice) a **restricted** method, because numbers can be taken over and messages intercepted. It also says codes you type by hand are not phishing-resistant: a fake page can collect one and use it.

Three rules:

1. Turn it on, starting with email.
2. Never read a code to anyone. Never approve a prompt you didn't start. If one appears, deny it and change your password from the real app or site.
3. Save the **recovery codes** (spare codes that get you in without your phone) somewhere safe, away from the phone.

Some authenticator entries don't copy to a new phone. Move them and test sign-in before you erase the old one.

**If you already gave away a code or approved a prompt:** it happens to anyone. Open the real app or site yourself, change the password, and sign out devices you don't know. If money is involved, call the bank on the number on your card. A child tells a grown-up right away.

## Play with it

[![Who gets in?](../../../sims/sign-in-attacks/preview.png)](../../../sims/sign-in-attacks/index.html)

Open the sim: [Who gets in?](../../../sims/sign-in-attacks/index.html)

Try this:
1. Turn on a texted code, then send the fake sign-in page. Guess first.
2. Which protection is stopped by taking over a phone number, and which is not?
3. Try all four attacks on a passkey.

### Without a screen

[![Who gets in?](../../../sims/sign-in-attacks/preview.png)](../../../sims/sign-in-attacks/index.html)

Open the sim: [Who gets in?](../../../sims/sign-in-attacks/index.html)

Try this:
1. Turn on a texted code, then send the fake sign-in page. Guess first.
2. Which protection is stopped by taking over a phone number, and which is not?
3. Try all four attacks on a passkey.

### Without a screen

Act out a sign-in with three people: you, the website, and a pretender with a paper "fake page".

Try this:
1. You give the website a password and a code. It lets you in.
2. Now give both to the pretender, who walks them to the website right away. Does the website notice?
3. Replace the code with a "key" that only answers when it sees the website's real name. Can the pretender use it?

## Worked example

Priya's phone shows "Approve sign-in?" while she is eating. She hasn't signed in anywhere.

1. She didn't start it, so someone else did.
2. That means they probably have her password.
3. She taps **Deny**.
4. She opens the real app herself and changes the password, then checks recent sign-ins and signs out unknown devices.

## Your turn (faded example)

A text says "Your code is 482913". A minute later a caller says, "I sent that by mistake, can you read it to me?"

1. What is the code for? ___
2. What will you do? ___
3. What might need changing? ___

<details><summary>Answer</summary>

It is probably a sign-in or password-reset code for your account, which the caller is trying to use. Hang up and don't read it. Change the password of the account named in the text, going there yourself. A child also tells a grown-up.

</details>

## Practice

1. Is a password plus a security question two-factor?

<details><summary>Answer</summary>

No. Both are things you know.

</details>

2. Your account offers text codes or an authenticator app. Which do you choose, and why?

<details><summary>Answer</summary>

The app. It doesn't depend on your phone number, which can be taken over. Use a passkey or security key instead if offered.

</details>

3. You are getting a new phone. What should you do before erasing the old one?

<details><summary>Answer</summary>

Move or re-add your authenticator entries and passkeys, check that sign-in works on the new phone, and make sure you have recovery codes. Then erase the old one.

</details>

4. Transfer: a school gives students only a password. Suggest a second step that works where phones aren't allowed.

<details><summary>Answer</summary>

A small security key on a lanyard, or a passkey on a school-managed laptop. Both are something you have and need no phone. The school would also need a plan for lost keys.

</details>

## Check yourself

1. Name the three kinds of proof.
2. What do you do with a prompt you didn't start?
3. Where should recovery codes be kept?

<details><summary>Answer</summary>

1. Something you know, have, and are.
2. Deny it and change the password.
3. Somewhere safe and private that doesn't depend on the phone, such as a locked drawer or your password manager.

</details>

## Try it outside the lesson

**One thing to do today:** turn on a second sign-in step for your email and save its recovery codes away from your phone. A child does this with a grown-up.

**Worth keeping:** never read out a code, and never approve a sign-in you didn't start.

## Where this goes next

- [Using a password manager](./03-using-a-password-manager.md)

## Sources and credits

The role-play is original. The comparison of methods follows NIST SP 800-63B-4 and CISA. See [Credits](../../../credits.md).
