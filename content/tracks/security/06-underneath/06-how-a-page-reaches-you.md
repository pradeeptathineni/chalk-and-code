---
id: security.underneath.how-a-page-reaches-you
title: "How a page reaches you"
summary: "Follow one page from a name to a number, through packets and routers, and back, and say who along the way can see what."
level: 3
tags: [security, networks, encryption]
track: security
unit: underneath
prerequisites: [security.underneath.certificates, security.how-attacks-work.reading-a-link-and-a-sender, security.underneath.public-keys]
sims: [page-trip]
sources: []
audience: ["grades 6\u20138 and up", "adults"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - name the steps between tapping a link and seeing the page
> - explain what a packet is and why a router only needs its label
> - say who on the way knows which site you're visiting, and who can read what you send
> - say what https protects, what a VPN changes, and what neither one does

## From earlier lessons

- From [Certificates and the padlock in your browser](./04-certificates.md), unit 6: the padlock covers the connection; the address tells you who is on the other end.
- From [Reading a link and a sender](../01-how-attacks-work/02-reading-a-link-and-a-sender.md), unit 1: first single slash, go left, name and ending.
- From [Two keys: public-key encryption](./02-public-keys.md), unit 6: a secure web connection uses public keys to agree on a shared key, then encrypts the data with it.

Does a padlock prove who you think you are talking to?

<details><summary>Answer</summary>

No. Read the address.

</details>

## Start here

First, one from daily life. When you mail a letter to a friend, does it jump straight into their hand, or do other people carry it on the way?

<details><summary>Answer</summary>

Other people carry it. You already know this one. A web page travels in a chain too.

</details>

You're at a cafe, on its Wi-Fi. You tap a link and your school's page appears a second later. Whose equipment did your request pass through to get there? Make a list before reading on.

## The common wrong idea

"When I open a site, my phone is connected straight to that site."

It feels right because it looks that way: you tap, the page appears, and nothing in between ever shows itself.

There is no straight line. Your request is handed along a chain of machines owned by other people, a dozen or more, and the page comes back the same way. The useful question is what each of them can see.

## The idea

### From a name to a number

You know a site by its name. Computers find each other by number, called an **IP address**. So the first thing your phone does is ask a lookup service, "What's the number for this name?" That service is called **DNS**, and it's usually run by whoever provides the internet connection you're on.

Remember this step. The lookup usually travels in the open, so the network you're on learns the name of every site you visit, even when everything else is locked.

### Packets

Nothing large crosses the internet in one piece. Your request, and the page that answers it, are cut into small pieces called **packets**. Each packet carries a label on the outside: the number it's going to, the number it came from, and its place in line.

At the far end the pieces are put back in order by their place-in-line numbers. If one is missing, the receiver asks for it again.

### Routers

A **router** is a machine that reads a packet's label and passes it one step closer. The Wi-Fi box at the cafe is a router. So are the machines at the cafe's internet company, and at the networks between that company and your school.

No router knows the whole route. Each knows only which neighbor is closer to the number on the label. The internet has many more cables than it strictly needs, so when one router fails, its neighbors send packets another way. The part with no spare is usually the one nearest you: the Wi-Fi box.

### Who sees what

Every machine a packet passes through can copy it. What they get depends on whether the connection is locked.

| | Knows which site | Can read the page and what you send |
|---|---|---|
| **http** (open) | everyone on the way | everyone on the way, and they could change it |
| **https** (locked) | everyone on the way | only the site |

With **https**, your phone and the site agree on a key before anything else is sent, as in the public keys lesson. The inside of every packet is locked with it. The label stays readable, because routers need it. The label holds numbers, not names or contents. But the lookup and the first message that sets up the lock usually carry the site's name in the open. So the cafe can tell you're on your school's site. It can't tell which page you opened or what you typed.

Almost every site uses https now, which is why using a cafe's or an airport's Wi-Fi is usually safe. Before you type anything private, tap the symbol beside the address and read what it says about the connection.

### What a VPN changes

A **VPN** wraps everything in a second locked tunnel that runs from your device to a VPN company's computer. That computer then does the visiting for you.

The cafe and its internet company now see only that you're connected to a VPN. They no longer learn the site's name. The VPN company learns it instead, along with everything the cafe would have seen. A VPN moves your trust from the network you're on to the VPN company. Whether that's a good trade depends on which of the two you trust more.

A VPN doesn't replace https. Past the VPN company's computer, an open connection is as readable as before.

### What none of this tells you

A lock on the connection means nobody on the way can read or change what's sent. It doesn't show that the owner is honest, or is who you meant. Scam sites use https too, and their locks are just as real. Reading the address still comes first.

## Play with it

[![Page trip simulation](../../../sims/page-trip/preview.png)](../../../sims/page-trip/index.html)

Open the sim: [Page trip](../../../sims/page-trip/index.html)

Try this:
1. Press **Next step** until you reach step 3 and read the three packets. Then press **Switch https on**. What changed on the packets, and what didn't?
2. Go on to step 6. Which step would notice if someone changed a packet on the way?
3. Press **Who can see what** and do the three jobs. Use "Check" after each, then "Next job". After the second job, find who learned the site's name when the cafe stopped knowing it.
4. Press **Spare routes**. The packets take 5 hops. Switch off the routers on that path one at a time and watch the packets find another way. Which is the longest route you can force, in hops?
5. Find two routers that stop the page when both are off. Then press "All back on" and switch off only the Wi-Fi box. Why is one box enough here?

## Worked example

Dana opens `https://mapleschool.example/grades` on the cafe's Wi-Fi, with no VPN. What does the cafe learn?

1. The lookup went through the cafe's network in the open, so the cafe learns the name `mapleschool.example`.
2. The connection is https, so the inside of each packet is locked. The cafe can't see `/grades`, the page itself, or anything Dana types.
3. The labels are readable, so the cafe also knows when she connected and roughly how much was sent.

The cafe knows which site. It doesn't know what she did there.

## Your turn (faded example)

Sam opens `http://oldforum.example/login` at a hotel and types a made-up username. No VPN.

1. Is the connection locked? ___
2. Who on the way knows the site's name? ___
3. Who on the way can read the username? ___
4. What should Sam check in the address bar before typing anything private? ___

<details><summary>Answer</summary>

It isn't locked: the address starts with `http`, with no `s`. Everyone on the way knows the site's name, and everyone on the way can read the username: other people on the hotel's Wi-Fi, the hotel, its internet company, and the networks in between. Sam should check that the address starts with `https`, and not type anything private without it.

</details>

## Say why

Why can others on the way still see which site you visit? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- They pass your packets along, so they read what is needed to route them.
- The lock hides only what is inside.

</details>

## Practice

1. Put these in order: the page is drawn; the phone asks for the site's number; packets hop from router to router; the phone and the site agree on a key.

<details><summary>Answer</summary>

The phone asks for the site's number; the phone and the site agree on a key; packets hop from router to router; the page is drawn.

</details>

2. A packet's label is never locked, even with https. Why not?

<details><summary>Answer</summary>

Routers have to read the label to know where to send the packet. If it were locked, nothing could deliver it.

</details>

3. A friend says, "I use a VPN, so nobody can see what sites I visit." What's missing from that?

<details><summary>Answer</summary>

The VPN company can. It sees what the cafe or the internet company would have seen. The friend has chosen to trust the VPN company with it instead.

</details>

4. One router between two cities loses power. Why do most people never notice?

<details><summary>Answer</summary>

Its neighbors pass packets along other cables. There are spare routes, and each router only needs to know a neighbor that's closer.

</details>

5. Transfer: a site shows a lock in the address bar, and its name is one you've never heard of. It asks for your card number to "confirm a prize". What does the lock tell you, and what doesn't it?

<details><summary>Answer</summary>

It tells you nobody on the way can read what you send. It doesn't tell you the site is honest. A prize you didn't enter for is a scam whatever the address bar shows.

</details>

## Check yourself

1. What is a packet, and what's written on its label?
2. With https and no VPN, what can the Wi-Fi's owner learn?
3. What does a VPN move, and where to?

<details><summary>Answer</summary>

1. A small piece of a message. Its label says where it's going, where it came from, and its place in line.
2. Which site you're visiting, when, and roughly how much was sent. Nothing inside.
3. It moves the knowledge of which sites you visit from the network you're on to the VPN company.

</details>

## Try it outside the lesson

**One thing to do today:** open a site you use often and tap the symbol beside the address. Read what your browser says about the connection.

**Worth keeping:** a locked connection protects what you send on the way; it does not show that the site is honest.

## Where this goes next

- [Your home network](../03-devices-and-updates/05-your-home-network.md), to look again at your own Wi-Fi box knowing what passes through it
- [When something goes wrong](../07-when-something-goes-wrong/index.md)
- [Security track](../index.md)

## Sources and credits

The trip, the map, and the activities are original.
