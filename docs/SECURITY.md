# Security and privacy

Cards hold names, phone numbers, places and times when a home will be empty. Treat them as private.

## Who can do what

| Secret                                   | Kept by      | Opens                                                            |
| ---------------------------------------- | ------------ | ---------------------------------------------------------------- |
| Maker key                                | The business | Making a card live. Stored as a Cloudflare secret, never in code |
| Family key (40 letters)                  | The family   | Everything about their own card. We store only its hash          |
| Card address (random part of 10 letters) | Guests       | Reading the card, sending a reply                                |
| Guest code                               | One guest    | Their greeting and their own reply                               |

Anyone who has a link can forward it. That is how invitations work, so a card must never show the guest list or other people's replies.

## Protections that must stay

- The family key sits after `#` in the link, so it is not sent when the page opens. It travels only in the `Authorization` header.
- A wrong key and a missing card give the same answer.
- Secrets are compared in constant time.
- Writes from other websites are refused.
- Typed text is escaped with `esc()`. Links must be `http` or `https`.
- Guest and family pages have a strict content security policy: no outside scripts, no inline scripts.
- Making cards and sending replies are rate limited for each address.
- Photos must be real JPEGs, are drawn again in the browser to remove location data, and have a size limit.
- Spreadsheet cells that start like a formula are made harmless.
- Pages are marked `noindex`. Nothing personal is written to logs.
- Deleting a card deletes its photos, guests and replies.

## Known gaps

- One maker key is shared by everyone who publishes. If it leaks, change it. Accounts for shops (M-3) fix this.
- A lost family link cannot be replaced yet (F-9).
- Fonts come from Google, which sees guests' addresses. Hosting them ourselves fixes that and is on the roadmap.
- Cards do not expire yet (G-3).
- India's data protection law applies to names and phone numbers. Nobody has checked our duties under it. Do this before launch (G-4), and tell the owner if a lawyer is needed.

## When you change anything here

Think as someone with a guest link who wants the guest list. Then as another family. Then as someone with no link and a fast computer. Add a test to `e2e/api.spec.ts` for each thing they must not be able to do.

If a secret ends up in git, a log or a chat, treat it as stolen. Tell the owner and replace it. Deleting the text is not enough.
