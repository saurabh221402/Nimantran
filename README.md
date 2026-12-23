# Nimantran

Digital wedding cards for Indian families: painted scenes that open with a tap, music, every function with its map, and replies from guests. Shops that print wedding cards sell it along with the paper card.

## Hand it to an agent

Open this folder in VS Code with Claude Code, and paste the prompt from [docs/START-PROMPT.md](docs/START-PROMPT.md). The agent reads its rules from [CLAUDE.md](CLAUDE.md).

## Run it yourself

You need Node 22.19 or newer.

```
npm install
npx playwright install chromium
cp apps/server/.dev.vars.example apps/server/.dev.vars
npm run dev
```

Open http://localhost:5173. To publish a card on your computer, use the maker key `local-test`.

`npm run check` runs every check: types, code style, unit tests and browser tests.

## What is inside

| Folder                 | What it holds                                                                                                                                                                                                                                           |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web`             | The card, the editor and the family's page                                                                                                                                                                                                              |
| `apps/server`          | The server and database                                                                                                                                                                                                                                 |
| `packages/card-schema` | What a card can contain, and the designs                                                                                                                                                                                                                |
| `packages/i18n`        | The card's words in 8 languages                                                                                                                                                                                                                         |
| `packages/artwork`     | The program that paints the scenes                                                                                                                                                                                                                      |
| `e2e`                  | Tests in a real browser                                                                                                                                                                                                                                 |
| `docs`                 | [Requirements](docs/PRD.md), [product knowledge](docs/PRODUCT.md), [architecture](docs/ARCHITECTURE.md), [design](docs/DESIGN.md), [roadmap](docs/ROADMAP.md), [decisions](docs/DECISIONS.md), [security](docs/SECURITY.md), [runbook](docs/RUNBOOK.md) |

## State

Works on a computer with all tests passing. It is not online, takes no payments, and has not been tried on real phones yet. The regional wording needs a native speaker's check.
