---
id: security.devices-and-updates.your-home-network
title: "Your home network"
summary: "Set up a home Wi-Fi box so that strangers stay out, visitors and smart gadgets are kept apart, and the box keeps itself up to date."
level: 2
tags: [security, wifi, network, devices]
track: security
unit: devices-and-updates
prerequisites: [security.devices-and-updates.updates, security.accounts-and-passwords.strong-passwords]
sims: [home-network]
sources:
  - { title: "CISA, Home Network Security", url: "https://www.cisa.gov/news-events/news/home-network-security", license: "public domain (US government work)", use: reference }
  - { title: "CISA, Securing Wireless Networks", url: "https://www.cisa.gov/news-events/news/securing-wireless-networks", license: "public domain (US government work)", use: reference }
  - { title: "Wi-Fi Alliance, Security (WPA3)", url: "https://www.wi-fi.org/discover-wi-fi/security", license: "reference only", use: reference }
audience: ["grades 6\u201312", "adults", "small teams"]
defaultView: learn
estimatedMinutes: 40
---

> **After this lesson you can:**
> - say what the Wi-Fi box does and why its settings matter more than any one device's
> - name the settings that keep strangers out and the ones that let them in
> - put visitors and smart gadgets on a guest network, and say what that protects

## From earlier lessons

- From [Why updates matter](./01-updates.md), unit 3: a fix protects only the devices that install it.
- From [Long, unique passwords and password managers](../02-accounts-and-passwords/01-strong-passwords.md), unit 2: long, random, and different for every account.

A fix is out but not installed. Is the device protected?

<details><summary>Answer</summary>

No.

</details>

## Start here

First, one from daily life. Should everyone who walks past your home have a key to your front door?

<details><summary>Answer</summary>

No. You already know this one. A home's Wi-Fi has a lock of its own.

</details>

Count everything in your home that uses the Wi-Fi. Phones and laptops first. Then the TV, a games console, a printer, a doorbell, a speaker, a light bulb.

Every one of them talks through the same small box. Who set that box up, and when did anyone last look at it?

## The common wrong idea

"The Wi-Fi has a password, so the network is safe."

It feels right because the passphrase is the only part of the box most people ever see. But the box has a second sign-in that most people never change, switches that open doors nobody asked for, and its own software that goes out of date like any other. And the passphrase does nothing about the visitor's phone or the cheap camera that is already inside.

## The idea

**The Wi-Fi box (the router) is the front door for every device at home. A few settings decide who gets in, and a second network decides what they can reach once they're in.**

The box has **two** sign-ins. People mix them up.

- The **Wi-Fi passphrase** lets a device join the network.
- The **settings sign-in** lets a person change how the box works. Many boxes arrive with one printed in the manual, the same for every box of that model. Newer ones often have their own on a sticker underneath. Check which kind yours is. Whoever gets into the settings can send every device in the house to pages of their choosing.

**Settings that keep strangers out:**

| Setting | Set it to | Why |
|---|---|---|
| Settings sign-in | A long one of your own, saved in the password manager | One that is the same for every box of a model can be looked up |
| Wi-Fi protection | **WPA3**, or WPA2 if an older device needs it | "Open" has no lock. WEP, the oldest kind, was broken long ago |
| Wi-Fi passphrase | Long and random | A short one can be guessed by machine from outside the house |
| The box's software | Updates itself | Old box software has known faults |
| WPS (push-button joining) | Off | On many boxes its short PIN can be guessed, however long the passphrase |
| Remote management | Off | Settings should be reachable only from inside |
| UPnP | Off | It lets any gadget make itself reachable from the internet without asking. If a games console then has trouble playing online, look up its maker's advice before turning it back on |

If the maker has stopped updating a box, no setting fixes that. Plan to replace it.

**A guest network keeps the inside apart.** Most boxes can run a second network with its own name and passphrase. Devices on it reach the internet but not the main network. Put two groups there:

- **Visitors.** You can't know what is on a friend's phone, and neither can they.
- **Smart gadgets:** TVs, cameras, plugs, speakers. Many are rarely updated, and one that is taken over can see everything beside it.

Laptops, phones, and the printer stay on the main network. Then a bad gadget can't reach your main devices.

One catch: a phone on the main network usually can't cast to a TV on the guest one. A family that casts has two fair choices. Keep the TV on the main network and make sure it updates itself, or join the phone to the guest network when casting. Some boxes also keep guest devices apart from each other, which is better still.

**Away from home.** A café's or an airport's Wi-Fi is someone else's network, shared with strangers. Sites with `https` lock what you send between your device and the site, so others on that Wi-Fi can't read it. Still, save banking for home or for your phone's own connection, because anyone can set up a network with a familiar name. When a device asks whether to trust a network, say it is a public one, so it shares less with the others on it.

**Whose box is it?** Changing these settings is a job for whoever owns the box. If that isn't you, show them the list. Never sign in to a box, a network, or a device that isn't yours to manage.

## Play with it

[![Home network simulation](../../../sims/home-network/preview.png)](../../../sims/home-network/index.html)

Open the sim: [Home network](../../../sims/home-network/index.html)

Try this:
1. Leave the box as it arrives and press **2. Who gets in**. Try all four outsiders. Which one is kept out of the laptop, and what still falls to them?
2. Go back to **1. The box**. Change only the Wi-Fi passphrase to the long one. Does "Someone in range" still get in? Read the reason.
3. Turn WPS off and look again.
4. Turn the guest network on, and tick the gadgets to move. Check "A visitor" and "A gadget gone bad".
5. Press **3. To do** and work down the list until nothing is left.

## Worked example

The Rahman family (made up) has a five-year-old box, a laptop, three phones, a smart TV, and a new doorbell camera.

1. Mr. Rahman finds the address of the settings page on the sticker under the box and signs in with the sign-in printed in the manual. That it still works is the first thing to fix. He changes it to a long one from the password manager.
2. The Wi-Fi is on WPA2 with the street name as its passphrase. He switches to "WPA2 and WPA3" and sets a long passphrase. Everyone joins again once.
3. He turns off WPS, remote management, and UPnP. The doorbell's app still works.
4. He looks for updates. The box installs one and offers to update itself from now on. He says yes.
5. He turns on the guest network, joins the TV and the doorbell to it, and writes its passphrase on a card for visitors.

It took forty minutes, once. Before, a guessed street name reached the laptop. Now a stranger who took over the doorbell would see a TV.

## Your turn (faded example)

An apartment shared by four students has one network, a box whose settings sign-in is the one it came with, and a smart speaker of unknown age.

1. Which single change protects every device from a stranger changing the box's settings? ___
2. Which change keeps the speaker from seeing the laptops? ___
3. Who should make the changes? ___

<details><summary>Answer</summary>

1. Changing the settings sign-in to a long one.
2. Turning on the guest network and moving the speaker to it.
3. Whoever owns the box or pays for the connection, with the others agreeing. If the landlord owns it, ask the landlord.

</details>

## Say why

Why put gadgets on the guest network? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- The box decides what each device can reach.
- A gadget that is taken over then can't reach your main devices.

</details>

## Practice

1. What is the difference between the Wi-Fi passphrase and the settings sign-in?

<details><summary>Answer</summary>

The passphrase lets a device join the network. The settings sign-in lets a person change how the box works.

</details>

2. A box has a long random passphrase and WPS switched on. Is a stranger in range kept out?

<details><summary>Answer</summary>

Not reliably. On many boxes the WPS PIN can be guessed, and it hands over the network however long the passphrase is. Newer boxes lock after a few wrong tries, but off is the sure answer.

</details>

3. Why do smart gadgets go on the guest network?

<details><summary>Answer</summary>

Many are rarely updated. If one is taken over, it can reach only what shares its network, so it should share with other gadgets and not with laptops and phones.

</details>

4. A box's maker stopped releasing updates three years ago. Which setting fixes that?

<details><summary>Answer</summary>

None. Known faults stay open. The box needs replacing.

</details>

5. Transfer: a small dance studio lets parents use the Wi-Fi while they wait. The cash register and the office computer are on the same network. What one change matters most?

<details><summary>Answer</summary>

A guest network for the parents, so their phones can't reach the cash register or the office computer.

</details>

## Check yourself

1. What can someone do once they are in the box's settings?
2. Name two settings to turn off.
3. Who goes on the guest network?

<details><summary>Answer</summary>

1. Send every device in the house to pages of their choosing, and change who can join.
2. Any two of WPS, remote management, and UPnP.
3. Visitors and smart gadgets.

</details>

## Try it outside the lesson

**One thing to do today:** find the sticker under your home's Wi-Fi box and see whether the sign-in printed there was ever changed. Ask whoever owns the box before touching a setting.

**Worth keeping:** two sign-ins, three switches off, gadgets on the guest side.

## Where this goes next

- [Privacy](../04-privacy/index.md)

## Sources and credits

The settings follow CISA's Home Network Security and Securing Wireless Networks (both checked December 31, 2026). WPA3 is the Wi-Fi Alliance's current protection. The family and the tool are original. See [Credits](../../../credits.md).
