title: What Is NDEF? The Data Format Behind Every NFC Tap
seoTitle: What Is NDEF? NFC Data Exchange Format Explained
description: What is NDEF? Learn how the NFC Data Exchange Format stores links, text, and contacts on NFC tags, why it matters for compatibility, and how to write it.
imageAlt: Lines of code on a computer screen
keywords: what is NDEF, NFC Data Exchange Format, NDEF record, NDEF URI, write NFC tag
---
When you tap an NFC card and a website opens, your phone has to understand what the tag is saying. Is it a link? A phone number? Plain text? The answer comes from a small, standardized format called **NDEF**, short for NFC Data Exchange Format.

You never see NDEF, but it is the reason an NFC tag written on one device works on almost any other. Here is how it works and why it matters for anything you put on a tag, including your business card.

:::takeaways
- NDEF is the standard data format for NFC tags, defined by the NFC Forum.
- An NDEF message contains one or more records, each with a type and a payload.
- Common record types include URIs (links), text, smart posters, and MIME types like vCards.
- iPhone and Android read NDEF natively, so a correctly encoded tag needs no app.
- For business cards, a single URI record pointing to your profile is the most reliable choice.
:::

## NDEF in one sentence

NDEF is a lightweight “envelope” that tells a phone **what kind of data is on an NFC tag and how to handle it**. It was defined by the NFC Forum so that tags, phones, and readers from different manufacturers all speak the same language.

## Messages and records

NDEF data is organized as a **message** made up of one or more **records**. Each record has:

- **A type:** what the data is, such as a URI or text.
- **A payload:** the data itself, such as `https://example.com`.
- **Flags and length fields:** small pieces of information that tell the reader where the record begins and ends.

Most tags carry a single record. A business card tag, for example, usually contains one URI record with the address of a digital profile.

## Common NDEF record types

| Record type | What it stores | What the phone does |
| --- | --- | --- |
| URI | A web address, phone number, or email link | Opens the browser, dialer, or email app |
| Text | Plain text with a language code | Shows the text (support varies) |
| Smart Poster | A URI plus a title and optional action | Opens the link with extra context |
| MIME (vCard) | A contact card in vCard format | Offers to save the contact (support varies) |
| Wi-Fi (MIME) | Network name and password | Offers to join the network on Android |
| Android Application Record | A package name | Opens or installs a specific Android app |

## Why URIs are compact

NDEF saves space with a clever trick: common URI prefixes such as `https://www.` or `https://` are stored as a single byte. So a link like `https://example.com/yourname` takes very little memory. That is why even the smallest common chip, the NTAG213 with 144 bytes, comfortably holds a business card link. Learn more about chip capacity in [NFC tag types](@post:nfc-tag-types).

[[cta]]

## NDEF on iPhone vs. Android

Both platforms read NDEF without an app, but they handle some record types differently:

- **Links (URI records)** work reliably on both. The phone shows a notification or opens the browser.
- **vCard records** are inconsistent. Some phones offer to save the contact, others ignore it or require an app.
- **Wi-Fi records** are supported on Android but not handled automatically on iPhone.
- **Plain text** is often ignored or shown without any useful action.

This is the practical reason NFC business cards should use a **URI record pointing to a web profile**. It is the record type with the most consistent behavior across every modern phone. From the profile page, the visitor can save your contact with a proper vCard download, which works everywhere. We compare the two approaches in [vCard vs. digital profile](@post:vcard).

## How to write an NDEF tag

If you want to experiment with blank tags:

1. Install a free app such as **NXP TagWriter** or **NFC Tools** on Android or iPhone.
2. Choose “Write” and select a record type, usually **URL/URI**.
3. Enter the link and hold the blank tag to the phone.
4. Optionally **lock** the tag so nobody can overwrite it.

Locking is especially important for tags placed in public. An unlocked tag can be rewritten by anyone with a phone, which is how scammers swap legitimate links for malicious ones.

## Common NDEF mistakes

- **Storing everything on the tag.** Data on the chip cannot be updated without rewriting it.
- **Using unsupported record types** that work on one phone but not another.
- **Leaving tags unlocked** in public places.
- **Long tracking URLs** that waste memory and look suspicious when the phone previews them.

## How TapNoir encodes cards

Every TapNoir card is encoded with a single, clean URI record that points to your digital profile, then tested before shipping. Because the record never needs to change, the chip can be locked. Everything that does change, such as your title, phone, links, and photo, lives in your profile, and you can edit it anytime from the [TapNoir platform](@platform).

## The bottom line

NDEF is the invisible standard that makes NFC tags universal. For anyone sharing information with the public, the lesson is simple: use one well-formed link, lock the tag, and keep everything else in an editable page.

Get a card that is encoded right from day one: the [PVC NFC business card](@classic), the [metal NFC business card](@metal), or the [Google review card](@google), all with free U.S. shipping.
---faq
Q: What does NDEF stand for?
A: NDEF stands for NFC Data Exchange Format, a standard defined by the NFC Forum for storing data such as links and text on NFC tags.
Q: Do I need an app to read NDEF tags?
A: No. Modern iPhones and Android phones read NDEF link records natively and open them in the browser.
Q: Can an NDEF tag store a contact card?
A: Yes, with a vCard record, but support varies between phones. A link to a profile with a save-contact button is more reliable.
