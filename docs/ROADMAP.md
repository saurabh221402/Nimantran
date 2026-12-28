# Roadmap

Work from the top. Tick what is done and delete old phases when they stop being useful. **Owner** marks tasks that wait for the owner. IDs refer to `PRD.md`.

## Now: make the card worth selling

- [ ] Test on real phones (C-13). Make a list of steps the owner can follow in 10 minutes on an Android phone and an iPhone, inside WhatsApp. **Owner** runs it. Fix what they find.
- [ ] Measure the first load on a slow phone and slow 4G in Chrome's tools. Reach a visible cover in under 3 seconds.
- [ ] Host the fonts ourselves, only the scripts each card needs. It is faster and more private.
- [ ] Improve the weakest painted scene until it matches the best. Repeat until no scene is clearly weakest.
- [ ] Make the couple as beautiful as the painted scenes. Today the couple is flat drawing.
- [x] A guided form for shops, in the order they ask customers (E-8). Five steps, with every setting still one tap away.
- [ ] Prepare a simple sheet for each language so a native speaker can approve or correct every phrase (C-10). **Owner** finds the speakers.
- [ ] Make the family page as easy as the guided steps: search the guest list, a reminder for those who have not replied (F-12), and in-page dialogs in place of `confirm()` and `prompt()`, which look broken inside WhatsApp.
- [ ] Accessibility pass on the editor: keyboard use, focus, labels and contrast of the editor's own colours (the card's colours are already checked).
- [ ] Watch real shops use the guided steps, and time them against the 10-minute target. **Owner** finds one or two shops.
- [ ] Four more designs where customers have few choices: a Sikh anand karaj, a Christian church wedding, a Bengali wedding, and a Marathi wedding.

## Next: ready to go online

- [ ] Privacy page and terms (G-4), checked against current Indian law. **Owner** approves.
- [ ] Cards end after the wedding, with a warning first (G-3). Recommend how long. **Owner** decides.
- [ ] A way for the business to replace a lost family link (F-9).
- [ ] Errors reach the owner (G-7), and a backup that has been restored once (G-6).
- [ ] Choose the name and domain. Check that the name is free to use. **Owner** decides and pays.
- [ ] First release with a Cloudflare account that belongs to the business. **Owner** makes the account and says yes. Follow `RUNBOOK.md`.

## Then: shops can sell without us

- [ ] Shop accounts in place of the shared maker key (M-3).
- [ ] Sales and commission for each shop, and one page for the owner (M-4, M-6).
- [ ] Payment by UPI and card, with receipts and refunds (M-5, M-7). Compare payment companies on price, setup and what they ask of a small business. **Owner** picks, signs up and sets the price.
- [ ] The shop's logo and page (M-8).
- [ ] Simple counts without tracking people (G-5).

## Later: reasons to choose us

- [ ] Replies per function (F-10), food and arrival details (F-11), reminders (F-12).
- [ ] The family's own song (C-15).
- [ ] Malayalam, Kannada and Urdu (C-14). The editor in Hindi (E-9).
- [ ] A picture or PDF to keep (C-16), and a PDF of replies.
- [ ] Save-the-date and thank-you cards that match the invitation.
- [ ] Other occasions on the same engine: engagement, birthday, housewarming, proposal.

## Always

- Run `/review` about once a week and after every release.
- Keep dependencies current. Fix security problems first.
- When a customer or a printer reports something, it goes to the top.
- When this list is empty, use the product as a couple, a guest, a printer and an attacker, and write the next one.
