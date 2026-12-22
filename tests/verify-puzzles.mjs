// Puzzle invariants for The Moon Gate Garden (level 1) — run: node tests/verify-puzzles.mjs
import assert from "node:assert";
import { readFileSync } from "node:fs";

const js = readFileSync(new URL("../game/garden.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../game/index.html", import.meta.url), "utf8");

// The pond code is the garden count, left to right: 3 stones, 3 koi, 1 moon, 2 pines.
assert.match(js, /POND_CODE = "3312"/);
assert.match(html, /3 stones &middot; 3 koi/);
assert.match(html, /1 moon &middot; 2 pines/);
// Stone and koi orders match the tablet clue.
assert.match(js, /STONE_ORDER = \[2, 1, 3\]/);
assert.match(js, /KOI_ORDER = \["red", "white", "gold"\]/);
assert.match(html, /STONES <b>II &rarr; I &rarr; III<\/b>/);
assert.match(html, /RED <i class="koi-dot kd-red"><\/i>RED|KOI <i/);
// Water gating: each lock needs a different level (LOW stones, HIGH box, MID koi).
assert.match(js, /garden\.water !== 0/);
assert.match(js, /garden\.water !== 2/);
assert.match(js, /garden\.water !== 1/);
// HIGH is gated by the sluice handle, so lock 1 must precede the box.
assert.match(js, /garden\.water === 1 && !garden\.handleHeld/);
// Every hotspot named in the room exists exactly once.
for (const id of ["shishi", "drain-gate", "stone-1", "stone-2", "stone-3",
  "floating-box", "koi-red", "koi-white", "koi-gold", "moon-gate",
  "stone-lantern", "stone-tablet", "keypad-pillar"]) {
  assert.equal(html.split(`id="${id}"`).length - 1, 1, id);
}
console.log("verify-puzzles PASS");
