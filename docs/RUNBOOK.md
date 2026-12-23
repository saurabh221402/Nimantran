# Runbook

## Start on a new computer

You need Node 22.19 or newer.

```
npm install
npx playwright install chromium
cp apps/server/.dev.vars.example apps/server/.dev.vars
npm run check
npm run dev
```

Open http://localhost:5173. The local maker key is `local-test`. To try it on a phone, both must be on the same Wi-Fi: run `npm run dev -w @nimantran/web -- --host` beside the local server.

## First launch

The owner does the steps marked **Owner**. Check each one against Cloudflare's current documentation, because commands and limits change.

1. **Owner:** make a free Cloudflare account for the business, then run `npx wrangler login`.
2. `npx wrangler d1 create nimantran` in `apps/server`. Put the ID it prints into `wrangler.jsonc`.
3. **Owner:** run `npx wrangler secret put MAKER_KEY` in `apps/server` and type a long random key. Keep it in a password manager.
4. `npm run deploy`. It runs every check, updates the database, then puts the site online.
5. Do "After every release" below.
6. **Owner:** connect the domain in Cloudflare when there is one.

## Before every release

- `npm run check` passes on `main` and the working tree is clean.
- New migrations work with the version that is already online.
- The owner has seen what changes for customers and said yes.
- There is a fresh backup: `npx wrangler d1 export nimantran --remote --output backup.sql`. It holds guests' names. Keep it out of git and delete it when it is no longer needed.

## After every release

Make a test card, open it on a phone from WhatsApp, reply, read the reply, then delete the card. Open one older card too.

## Go back

`npx wrangler rollback` returns the code to the previous version. It does not undo database changes, which is why migrations must work with the old version.

## When something is wrong

| What people see                             | Look at                                                                                                               |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| "That maker key is not right"               | The secret is missing or different. Set it again                                                                      |
| "Too many tries"                            | A rate limit. Many people behind one office or mobile address can share a limit. See `ratelimits` in `wrangler.jsonc` |
| A guest link says the card was not found    | Was the card deleted? Did WhatsApp cut the link?                                                                      |
| The share picture does not show in WhatsApp | WhatsApp keeps old previews. Try the link with `?a=1` at the end                                                      |
| No music on an iPhone                       | The silent switch mutes it                                                                                            |
| Nothing works                               | `npx wrangler tail` in `apps/server`, and Cloudflare's status page                                                    |

Tell the owner early, in plain words: who is affected, what you are doing, and when you will write again.

## Costs

Everything fits in Cloudflare's free plan for a small number of weddings. In December 2026 that was 100,000 requests a day, 100,000 database writes a day and 500 MB for each database. With 8 photos, one card can use a few megabytes. Check the current numbers before you rely on them.
