title: What Is an NFC Chip? How the Tiny Tag Inside Smart Cards Works
seoTitle: What Is an NFC Chip? How NFC Tags Work
description: What is an NFC chip, what does it store, and how does it work without a battery? Learn about antennas, memory, NTAG chips, and NFC business cards.
imageAlt: Close-up of an RFID/NFC tag inlay showing its chip and coiled antenna
keywords: what is an NFC chip, NFC tag, NFC antenna, NTAG213, passive NFC chip
---
An NFC chip is one of the smallest pieces of technology you will ever carry. It is often thinner than a grain of rice, needs no battery, and can sit inside a plastic card, a metal card, a sticker, or a product label for years. Yet with one tap, it can tell a phone to open a web page, pair a speaker, or show your contact details.

This guide explains what an NFC chip is, what is inside it, how much it can store, and why it is the core of every NFC business card.

:::takeaways
- An NFC chip is a tiny integrated circuit connected to a coil antenna.
- Passive chips draw all their power from the phone’s magnetic field during a tap.
- Common chips such as NTAG213 store 144 bytes of user data, enough for a web link.
- The chip itself rarely fails; most problems come from antenna damage or poor placement.
- NFC business cards use the chip to store a link to an editable digital profile.
:::

## The two parts of every NFC tag

When people say “NFC chip,” they usually mean an **NFC tag** or **inlay**, which has two parts:

1. **The chip (integrated circuit):** a microscopic piece of silicon that holds memory and the logic needed to talk to a reader.
2. **The antenna:** a flat coil of copper or aluminum wrapped around the chip. It captures energy from the phone and carries the radio signal.

The antenna is much larger than the chip. In a business card, it usually loops around a large area of the card, which is why bending or puncturing that area can stop a card from working.

## How an NFC chip works without a battery

Most NFC chips are **passive**. They have no power source of their own. When a phone comes within a few centimeters, its NFC antenna generates a magnetic field at 13.56 MHz. That field induces a small current in the tag’s coil, a principle called inductive coupling, and the current wakes up the chip.

Once powered, the chip responds by modulating the field, essentially “answering” the phone with the data stored in its memory. The phone decodes the answer and acts on it. When the phone moves away, the chip goes back to sleep. Nothing to charge, nothing to replace.

:::stat
Typical NFC read range: **up to about 4 cm (1.5 in)**. Operating frequency: **13.56 MHz**. Power source: **the reader’s field**.
:::

## How much data can an NFC chip store?

Not much, and that is fine. NFC tags are designed to store small instructions, not files. Here are the most common chips from NXP’s NTAG family, used in most NFC cards and stickers:

| Chip | User memory | Typical use |
| --- | --- | --- |
| NTAG213 | 144 bytes | A website link, a short text, a Wi-Fi login |
| NTAG215 | 504 bytes | Longer links, small vCards, gaming figures |
| NTAG216 | 888 bytes | Full vCard with several fields |

A typical URL takes only a few dozen bytes, so even the smallest chip easily holds a link to a full digital profile with your photo, social links, and calendar. That is why smart NFC business cards store a link instead of trying to squeeze your entire contact card onto the chip. Learn more in our guide to [NFC tag types](@post:nfc-tag-types).

## What format does the data use?

NFC chips store data in a standard format called **NDEF** (NFC Data Exchange Format). NDEF tells the phone what kind of information it is reading: a URL, plain text, a phone number, or a contact card. Because iPhone and Android both understand NDEF, a properly encoded tag works across both platforms with no app. We break this down in [what is NDEF?](@post:ndef)

[[cta]]

## Can an NFC chip be rewritten or locked?

Most NFC chips can be written many times, often tens of thousands of write cycles, and can also be **permanently locked** so nobody can change the data. Some also support password protection for writing.

This matters for business cards. If the chip stores your phone number directly and you change jobs, you would need a new card. If the chip stores a link to your profile, the link never has to change. You update the profile instead. With TapNoir, the chip always points to your profile, and you edit your details in the web platform whenever something changes.

## How long does an NFC chip last?

Manufacturers commonly rate NTAG chips for around **10 years of data retention**. In everyday use, the chip itself is rarely the weak point. Cards usually stop working because the antenna was cracked, the card was bent sharply, or it was punched for a lanyard right through the coil. See [how long NFC cards last](@post:nfc-lifespan) for care tips.

## NFC chips in metal cards

Metal blocks radio signals, so placing an NFC chip in a metal card takes special engineering. Metal NFC business cards use designs that leave a window or use ferrite shielding so the signal can still reach the phone. The result works, but you usually tap a specific spot, marked with the NFC icon. Read [how NFC works on metal cards](@post:metal-nfc) for the details.

## Is an NFC chip a tracking device?

No. A passive NFC chip has no battery, no GPS, and no way to transmit on its own. It can only respond when a reader is a few centimeters away. It cannot report your location or listen to anything. We address this common worry in [do NFC cards track you?](@post:nfc-tracking)

## The bottom line

An NFC chip is a tiny, battery-free circuit with an antenna that wakes up when a phone gets close, shares a small piece of data, and goes back to sleep. Its power lies in simplicity: store one link, and that link can open anything you want, from a review form to a complete digital business card.

If you want to see it in action, explore the [PVC NFC business card](@classic) for everyday networking or the [metal NFC business card](@metal) for a premium first impression. Both include an editable digital profile and free shipping across the U.S.
---faq
Q: Does an NFC chip have a battery?
A: Passive NFC chips, like those in business cards and stickers, have no battery. They are powered by the magnetic field of the phone that taps them.
Q: Can I see the NFC chip in my card?
A: Usually not. The chip and antenna are laminated between layers of PVC or embedded behind the finish of a metal card, so the card looks like a regular business card.
Q: Can someone copy my NFC chip?
A: The link on a simple tag can be read by anyone who taps it, which is the point of a business card. Payment cards and access badges use encrypted chips that are far harder to clone.
