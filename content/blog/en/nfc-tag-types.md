title: NFC Tag Types Explained: NTAG213 vs. NTAG215 vs. NTAG216
seoTitle: NTAG213 vs NTAG215 vs NTAG216: Which NFC Tag?
description: Compare NFC tag types: NTAG213, NTAG215, and NTAG216 memory, range, and uses, plus NFC Forum tag types 1–5. Find the right chip for cards and stickers.
imageAlt: Assorted round NFC sticker tags on a table
keywords: NFC tag types, NTAG213 vs NTAG215, NTAG216, NFC Forum tag type, NFC sticker memory
---
Shop for NFC stickers or cards and you will quickly run into codes like NTAG213, NTAG215, and NTAG216. They look almost identical, they work with the same phones, and they cost about the same. So what is the difference, and does it matter for your project?

This guide explains NFC tag types in plain English, compares the most popular chips, and shows which one makes sense for business cards, review cards, and smart stickers.

:::takeaways
- The NFC Forum defines tag types 1 through 5; most cards and stickers today use Type 2.
- NTAG213, NTAG215, and NTAG216 differ mainly in memory: 144, 504, and 888 bytes.
- A website link fits easily on an NTAG213.
- More memory only matters if you store data directly on the tag, such as a full vCard.
- Business cards that open a digital profile only need a link, so memory is rarely the bottleneck.
:::

## NFC Forum tag types 1–5

The NFC Forum, the industry group behind NFC standards, groups tags into **types** based on the underlying technology and command set:

| NFC Forum type | Based on | Common examples | Notes |
| --- | --- | --- | --- |
| Type 1 | Innovision Topaz | Older tags | Rare today |
| Type 2 | NFC-A, ISO/IEC 14443A | NXP NTAG21x, MIFARE Ultralight | The most common for cards and stickers |
| Type 3 | FeliCa | Sony FeliCa | Popular in Japan for transit and payments |
| Type 4 | ISO/IEC 14443 A/B | NXP DESFire, NTAG 424 DNA | More memory and stronger security options |
| Type 5 | ISO/IEC 15693 | NXP ICODE | Longer read range, used in libraries and industry |

For most consumer uses in the U.S., including NFC business cards, you will be dealing with **Type 2 tags**, and usually with NXP’s NTAG21x family.

## NTAG213 vs. NTAG215 vs. NTAG216

These three chips share the same core technology. The main difference is the amount of user memory:

| Chip | User memory | Approx. URL length it can hold | Typical use |
| --- | --- | --- | --- |
| NTAG213 | 144 bytes | Around 130 characters | Website links, review links, smart posters |
| NTAG215 | 504 bytes | Around 490 characters | Longer data, small vCards, gaming figures |
| NTAG216 | 888 bytes | Around 850 characters | Full vCards, multiple records |

*Character counts are approximate. Exact capacity depends on the record type and how the URL is encoded.*

All three operate at 13.56 MHz, work with iPhone and Android, support password protection for writing, and can be locked permanently. Read range depends more on the antenna size than on the chip itself.

## How much memory do you actually need?

It depends on what you store on the tag:

- **A link to a web page or digital profile:** NTAG213 is plenty. Most URLs are well under 100 characters.
- **A Google review link:** NTAG213 is fine, especially with Google’s short review links.
- **A full vCard stored directly on the chip:** NTAG215 or NTAG216, depending on how many fields you add.
- **Wi-Fi credentials:** usually fits on NTAG213 or NTAG215.

Storing a link is almost always the smarter choice. A vCard on the chip is frozen: change your phone number and the card is outdated. A link to a profile can be updated forever. We compare both approaches in [vCard vs. digital profile](@post:vcard).

[[cta]]

## What about MIFARE Classic and other chips?

You may also see MIFARE Classic or MIFARE Ultralight. MIFARE Ultralight is a close relative of the NTAG chips. **MIFARE Classic**, often used in older access badges and transit cards, is not fully supported by every phone, so it is a poor choice for tags meant for the public. For business cards and review cards, stick with NTAG21x.

For high-security needs, such as product authentication, chips like **NTAG 424 DNA** generate a unique, cryptographically signed code on every tap, making cloning far harder.

## Size, shape, and placement

NFC tags come as round stickers, cards, key fobs, wristbands, and inlays for printing. A larger antenna generally means a more reliable, slightly longer read. That is one reason credit-card-size business cards read so well: there is room for a generous antenna.

Placement matters too. Metal surfaces interfere with NFC, so tags that will sit on metal need an anti-metal (ferrite) backing. Metal business cards use special constructions for the same reason, covered in [how NFC works on metal cards](@post:metal-nfc).

## Writing and locking tags

You can write a tag with free apps such as NXP TagWriter or NFC Tools. After writing, you can **lock** the tag to prevent anyone from overwriting it. This is important for tags in public places, where someone could otherwise reprogram them to point to a malicious link.

If you buy a ready-made NFC business card, this is handled for you. With TapNoir, every card is encoded and tested before shipping, and it points to your digital profile, which you can edit at any time in the platform without touching the chip.

## The bottom line

For nearly every business use, NTAG213 is enough, because the smartest thing to put on a tag is a link. Choose NTAG215 or NTAG216 only if you need to store more data directly on the chip. More importantly, choose a solution that lets you update what the tag opens without replacing it.

Want a card that is already encoded, tested, and connected to an editable profile? See the [PVC NFC business card](@classic), the [metal NFC business card](@metal), and the [Google review card](@google).
---faq
Q: Which NFC tag is best for a business card?
A: NTAG213 is usually enough because a business card only needs to store a link to a digital profile. NTAG215 or NTAG216 help only if you store a full vCard on the chip.
Q: Do all phones read NTAG213, NTAG215, and NTAG216?
A: Yes. They are NFC Forum Type 2 tags and work with NFC-enabled iPhones and Android phones.
Q: Can I rewrite an NFC tag?
A: Yes, unless it has been locked. Most NTAG chips can be rewritten thousands of times, and they can be permanently locked to prevent changes.
