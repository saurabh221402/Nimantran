# Design

## The feeling

A painted Indian story that opens in your hand. Warm paper, watercolour, gold, flowers. Modern in how it moves, traditional in what it shows. It should look like an artist made it for this family.

## The cover

Layers from back to front: sky and place (`bg`), the couple if shown, the arch or pillars (`frame`), flowers (`flowers`), falling petals. Names sit in the calm middle of the scene. Keep the upper half of `bg` quiet, because text goes there.

Each painted scene has these files in `apps/web/public/art/`: `bg`, `frame`, `flowers`, `corner` (light sections and envelope), `door` (one door panel), `thumb` (gallery) and `share.jpg` (1200 × 630, what WhatsApp shows). Functions have one picture each, `ev-<function>`.

`packages/artwork` paints them all from code. `themes.js` says what is in a scene, `paint.js` holds the brushes (washes, flowers, leaves, buildings), `events.js` paints the functions. This keeps the art ours and lets one change improve every scene.

## Rules

- **Colour:** a family picks two. `lib/color.ts` derives the rest. Never write a fixed text colour on top of a picked one.
- **Type:** one display font for names, one body font for each script. Names shrink to fit and never break in the middle of a word. Test with "Venkataramanan & Lakshmipriya" and with Tamil.
- **Size:** body text at least 16 px, buttons at least 44 px high.
- **Motion:** slow, soft, with a reason. An opening takes under 3 seconds. Nothing moves when the person asks for less motion. Petals do not start over text.
- **Sound:** only after a tap, always with a visible stop button.
- **Weight:** the pictures of one cover should stay under about 600 KB together.

## Culture

- Match the building, flowers and functions to one region or faith. Do not mix a South Indian temple with Rajasthani turbans by accident.
- Do not paint gods, scripture or prophets as decoration.
- Show skin tones, outfits and headwear as equal choices with no odd one out.
- Check the meaning of every symbol, and how people abroad could read it.

## A design is finished when

1. It is as good as Raat Rani and Safed Noor, side by side.
2. Names and date can be read from arm's length on a small phone.
3. Its opening, corners, section bands and share picture belong together.
4. You looked at it with long names, in a second language, with the couple shown and hidden.
