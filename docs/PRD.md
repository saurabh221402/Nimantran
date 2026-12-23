# Product requirements

Status: **Done** is built and covered by a test or checked by hand. **Open** is not built. IDs stay the same forever, so use them in commits and tasks.

## Goal

A family that ordered paper cards can send every relative a digital card that impresses them, and a printer can sell it in ten minutes without help.

We will know it works when:

| Measure                                                 | Target           |
| ------------------------------------------------------- | ---------------- |
| Time for a shop to fill in and publish a card           | Under 10 minutes |
| Guests with a personal link who reply                   | Over half        |
| Cards that need our help after they are sold            | Under 1 in 10    |
| The cover is visible on a mid-range Android phone on 4G | Under 3 seconds  |

These targets are first guesses. Nothing measures them yet (see G-5).

## Not in scope

Printed cards, guest travel booking, gift payments, an app to install, editing by guests, and selling directly against printers.

## The card (C)

| ID   | Requirement                                                                                     | Status                                     |
| ---- | ----------------------------------------------------------------------------------------------- | ------------------------------------------ |
| C-1  | 16 designs, 8 painted and 8 drawn, in 4 collections that can be filtered                        | Done                                       |
| C-2  | Openings: doors, curtain, envelope, diya or none                                                | Done                                       |
| C-3  | Layers move with the finger or pointer. Petals, leaves or fireflies fall, and a tap throws more | Done                                       |
| C-4  | The date can hide under a gold scratch panel, with a button for people who cannot scratch       | Done                                       |
| C-5  | Original music made in the browser, with dhol. It starts only after a tap                       | Done                                       |
| C-6  | Countdown in India time                                                                         | Done                                       |
| C-7  | Each function has its picture, date, time, place, map, clothes and calendar link                | Done                                       |
| C-8  | Functions can be for one side, and the guest picks a side                                       | Done                                       |
| C-9  | 11 sections that can be switched off and reordered                                              | Done                                       |
| C-10 | 8 languages for the card's own words. Names work in any script                                  | Done, regional wording needs native review |
| C-11 | Colours stay readable for any pair the family picks                                             | Done                                       |
| C-12 | Works at 360 px, without sideways scrolling, and without motion for people who ask              | Done                                       |
| C-13 | Tested on real phones, inside WhatsApp, on Android and iPhone                                   | Open                                       |
| C-14 | More languages: Malayalam, Kannada and Urdu (right to left)                                     | Open                                       |
| C-15 | The family's own song plays for guests, once they confirm they have the right to share it       | Open                                       |
| C-16 | A picture or PDF of the card for guests who want to keep or print it                            | Open                                       |

## The editor (E)

| ID  | Requirement                                                              | Status |
| --- | ------------------------------------------------------------------------ | ------ |
| E-1 | Every change shows at once in the card beside it                         | Done   |
| E-2 | Undo and redo, 80 steps                                                  | Done   |
| E-3 | Changing the design keeps everything the family typed                    | Done   |
| E-4 | Couple's outfits, colours, headwear and skin tone                        | Done   |
| E-5 | Up to 8 photos, made smaller in the browser, with location data removed  | Done   |
| E-6 | Cards can be saved by name in the browser, for shops with many customers | Done   |
| E-7 | Before publishing, a list of sample text that is still there             | Done   |
| E-8 | A guided form in the order a shop would ask the questions                | Open   |
| E-9 | The editor's own labels in Hindi                                         | Open   |

## Families and guests (F)

| ID   | Requirement                                                                            | Status |
| ---- | -------------------------------------------------------------------------------------- | ------ |
| F-1  | Publishing makes a private family link, shown once                                     | Done   |
| F-2  | Personal guest links with a greeting and an optional seat limit                        | Done   |
| F-3  | One shared link for groups, where people type their name                               | Done   |
| F-4  | Guests can change their reply. Drafts survive a lost connection while the page is open | Done   |
| F-5  | The family sees totals, filters replies and downloads them for Excel                   | Done   |
| F-6  | WhatsApp sharing with the message written in the card's language                       | Done   |
| F-7  | The family can change the live card at any time                                        | Done   |
| F-8  | The family can delete the card and all its data                                        | Done   |
| F-9  | The business can replace a lost family link                                            | Open   |
| F-10 | Replies per function, such as only sangeet and reception                               | Open   |
| F-11 | Food choice and arrival details, if the family asks for them                           | Open   |
| F-12 | A reminder message for guests who have not replied, sent by the family themselves      | Open   |

## Shops and money (M)

| ID  | Requirement                                                                                       | Status |
| --- | ------------------------------------------------------------------------------------------------- | ------ |
| M-1 | The shop's name can appear at the end of the card                                                 | Done   |
| M-2 | Only someone with the maker key can publish                                                       | Done   |
| M-3 | Each shop signs in with its own account in place of a shared key                                  | Open   |
| M-4 | A shop sees its cards, sales and commission. The owner sees all shops                             | Open   |
| M-5 | A customer pays by UPI or card, and the card goes live only after the payment company confirms it | Open   |
| M-6 | A card made by a shop belongs to that shop's sales, even if the family pays later                 | Open   |
| M-7 | Refunds and receipts                                                                              | Open   |
| M-8 | A shop can use its own logo and link to its own page                                              | Open   |

## Running it (G)

| ID  | Requirement                                                                          | Status |
| --- | ------------------------------------------------------------------------------------ | ------ |
| G-1 | Guest pages and family pages stay out of search engines                              | Done   |
| G-2 | Floods of requests are stopped                                                       | Done   |
| G-3 | Cards end a set time after the wedding. The family is told, and data is then deleted | Open   |
| G-4 | A privacy page and terms, checked against current Indian law                         | Open   |
| G-5 | Simple counts without tracking people: cards made, opened and replied to             | Open   |
| G-6 | Backups that have been restored once as a test                                       | Open   |
| G-7 | The owner hears about errors before customers report them                            | Open   |

## Limits

One card holds 60 KB of text and choices, 8 photos of 1.5 MB, 20 functions, 1,500 named guests and 1,500 replies from the shared link. A guest link allows at most 50 people. The numbers live in `LIMITS` in `packages/card-schema/src/options.ts`.
