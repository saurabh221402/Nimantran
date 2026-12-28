# Decisions

Newest last. Add one when a choice would be hard to reverse, or when someone would wonder why. Do not rewrite old ones. Add a new one that replaces it.

**1. Sell through card printers (owner, December 2026).** They already have the customer. The paper card and ours are sold together.

**2. India first (owner, December 2026).** Languages, functions and times assume India. Guests may be anywhere.

**3. Improve the card before launch (owner, 23 December 2026).** The website works locally and stays offline until the owner says yes.

**4. No framework in the browser.** Guests get about 30 KB of code and the card is mostly pictures and movement. A framework would add weight and give little back. Look again if the editor grows a lot.

**5. Cloudflare Workers and D1.** One place for files, server and database, free at our size, fast in India. The code that knows about D1 is only in `apps/server`.

**6. The card is one JSON value.** It is always read and saved whole. `normalizeCard` upgrades old ones, so new options need no migration.

**7. Links in place of passwords.** Families use the card for a few weeks. A private link is something they can keep in WhatsApp. The cost is that a lost link must be replaced by us.

**8. Art and music come from code.** Everything we sell is ours, and one change to a brush improves every scene. No bought or copied art.

**9. First and second name, never groom and bride.** Families choose the order.

**10. No swastik on the puja picture.** It is holy at home and misread abroad, where many guests live.

**11. Photos live in the database.** It avoids a second service while we are small. Move them to R2 when the database fills up.

**12. TypeScript stays on 5.9 for now.** The linting tools must support a new major version before we move to it. Check from time to time.

**13. The editor opens in guided steps (owner and Claude, December 2026).** New cards start in five steps (look, names, functions, details, finish), because shops want to finish in ten minutes without knowing where each setting lives. The nine tabs stay behind "All settings", and the choice is remembered in the browser (`nimantran-mode`). A family's live card skips the steps, because its details are already filled in. The go-live list has a Fix button for each item, so nothing is a dead end. Browser tests keep using the tabs by setting that choice first (`guided` in `e2e/helpers.ts`).

**14. One editor, no old tabs (owner, December 2026).** This replaces the second half of 13. The nine-tab editor and its "All settings" switch are gone, so there is one flow to learn, test and fix. Every setting is still there: common ones are in view in each step, and the rest sit in groups that start closed. Saved cards are not affected, because `normalizeCard` still opens every old card. Only the screens changed.
