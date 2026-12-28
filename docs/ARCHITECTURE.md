# Architecture

One website and one small server on Cloudflare Workers, with a D1 (SQLite) database. No framework. Everything is TypeScript except the painter.

```
Browser ── /            gallery and editor          (static files)
        ── /w/<card>    a guest's card              (server adds title and share picture)
        ── /f/<card>#…  the family's page           (key stays after the #, never sent in an address)
        ── /api/…       cards, guests, replies      ── D1 database
        ── /p/…         photos                      ── D1 database
```

## Packages

| Package       | Job                                                                                | May import            |
| ------------- | ---------------------------------------------------------------------------------- | --------------------- |
| `card-schema` | The card's shape, options, limits, designs, cleaning and API types                 | nothing               |
| `i18n`        | Words in each language                                                             | `card-schema`         |
| `artwork`     | Paints scenes to `apps/web/public/art` when someone runs it. Not part of the build | nothing               |
| `apps/web`    | Card, editor and family page                                                       | `card-schema`, `i18n` |
| `apps/server` | API, pages and database                                                            | `card-schema`         |

## The browser side

`main.ts` reads the address and loads one of two programs. Guests get `guest.ts` and the card. Everyone else also gets `studio/`.

- `card/card-view.ts` draws a card from a `CardState`. The editor and the guest page both use it, so what the family sees is what guests get. It remembers what each part was drawn from and skips parts that did not change.
- `card/` helpers: `sections` (HTML below the cover), `opening`, `petals` (canvas), `scratch`, `music` (Web Audio), `reply-form`, `flat-art` (drawn scenes, couple and icons).
- `studio/steps.ts` is the editor: five steps (look, names, functions, details, finish). `sections.ts` holds the blocks they are made of, and less common settings sit in groups that start closed. A family's live card gets two pages, Guests and Replies, before the steps.
- `studio/editor.ts` holds the card being edited, undo history and saved cards. `panel.ts` shows one step at a time and turns clicks and typing into changes. Controls name the field they change, such as `data-in="groom.skin"`, so most new options need no new event code.
- `family/publisher.ts` makes a card live and updates it. `family-page.ts` adds the Guests and Replies tabs.
- `lib/color.ts` works out every colour from the two the family picks and keeps text readable.

A family's card is kept only on the server. A card that is not live is kept only in that browser.

## The server

`index.ts` matches `METHOD /path/:slug/:id` against the tables of routes in `routes/`, rejects writes from other websites, and turns a `Fail` into a safe message.

| Route                                   | Who                  | What                                                   |
| --------------------------------------- | -------------------- | ------------------------------------------------------ |
| `POST /api/cards`                       | maker key            | Makes a card. Returns its address and family key, once |
| `GET /api/cards/:slug?g=`               | anyone with the link | The card, and this guest's name and reply              |
| `POST /api/cards/:slug/reply`           | anyone with the link | Saves or changes one reply                             |
| `GET, PUT, DELETE /api/family/:slug`    | family key           | Read all, save, delete all                             |
| `POST /api/family/:slug/photos`         | family key           | Adds a JPEG                                            |
| `POST, DELETE /api/family/:slug/guests` | family key           | Adds many, removes one                                 |
| `DELETE /api/family/:slug/replies/:id`  | family key           | Removes one                                            |

## Data

Four tables in `apps/server/migrations`: `cards` (the card as JSON, plus the hash of its family key), `photos`, `guests` and `replies`. `replies.who` is a guest's code, or `me-` and a random key kept in the browser of someone using the shared link.

The card is one JSON value because it is always read and saved whole. `normalizeCard` runs on the server when it is saved and in the browser when it is opened, so an old card gains new fields by itself.

**To add an option:** put it in `options.ts` and `card.ts`, give it a fallback in `normalize.ts` and a sample value in `templates.ts`, label it in `studio/labels.ts`, place the control in a block of `studio/sections.ts`, and draw it in `card/`. The type checker finds most steps you forget.

## Tests

- Unit tests sit beside each package in `test/`.
- `e2e/` starts the real server with an empty database and drives Chromium. `wedding.spec.ts` is the whole story from making a card to deleting it.
- Rate limits use the visitor's address, so tests send a made-up one for each visitor. This works only locally. Cloudflare sets the real one online.

## When it grows

These are signs to watch for, not work to do now. Check the current limits of the free plan first.

| Sign                                   | Then                                                                      |
| -------------------------------------- | ------------------------------------------------------------------------- |
| The database nears its size limit      | Move photos to R2. Only the two photo routes change                       |
| More than about 100,000 requests a day | Pay for the Workers plan                                                  |
| Shops need accounts                    | Add `shops` and `orders` tables. Keep cards independent of them           |
| The editor becomes hard to change      | Consider a small UI library for `studio/` only. Keep the card without one |
