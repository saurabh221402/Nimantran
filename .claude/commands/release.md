---
description: Check that the site is ready, then ask before putting it online
---

1. The working tree must be clean and on `main`. Run `npm run check`.
2. Read what changed since the last release tag. List new migrations. A migration must work with the version already online.
3. Go through "Before every release" in `docs/RUNBOOK.md`.
4. Tell me what customers will notice, what could go wrong and how to go back. Then stop and wait for my yes.
5. After my yes: `npm run deploy`, run the checks in "After every release", and tag the commit.
