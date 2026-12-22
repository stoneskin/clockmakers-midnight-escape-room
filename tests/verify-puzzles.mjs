// Puzzle invariants for The Moon Gate Garden (level 1) — run: node tests/verify-puzzles.mjs
import assert from "node:assert";
import { readFileSync } from "node:fs";

const js = readFileSync(new URL("../game/garden.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../game/index.html", import.meta.url), "utf8");

// The pond code is the garden count, left to right: 3 stones, 3 koi, 1 moon, 2 pines.
assert.match(js, /code: "3312", stones: \[2, 1, 3\], koi: \["red", "white", "gold"\]/);
assert.match(html, /3 stones &middot; 3 koi/);
assert.match(html, /1 moon &middot; 2 pines/);
// Stone and koi orders match the tablet clue.
assert.match(js, /STONE_ORDER = GARDEN_GEN\.stones/);
assert.match(js, /KOI_ORDER = GARDEN_GEN\.koi/);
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

// Level 2 — The Beekeeper's Hex: code is the bee chart, orders match clues.
const hexJs = readFileSync(new URL("../game/hex.js", import.meta.url), "utf8");
assert.match(hexJs, /code: "236331"/);
assert.match(hexJs, /smoke: \[2, 1, 3\]/);
assert.match(hexJs, /needs: \{ queen: "red", worker: "orange", drone: "purple" \}/);
for (const id of ["hive-big", "hex-candle", "hex-chart", "color-wheel",
  "jar-queen", "jar-worker", "jar-drone", "hex-drawer",
  "mini-hive-1", "mini-hive-2", "mini-hive-3", "hex-keypad", "hex-door"]) {
  assert.equal(html.split(`id="${id}"`).length - 1, 1, id);
}
// Level flow: garden -> hex (level 2) -> clockmaker (level 3).
const gardenJs = readFileSync(new URL("../game/garden.js", import.meta.url), "utf8");
const clockJs = readFileSync(new URL("../game/game.js", import.meta.url), "utf8");
assert.match(gardenJs, /classList\.add\("level-2"\)/);
assert.match(hexJs, /classList\.add\("level-3"\)/);
assert.match(clockJs, /__level3Start/);
assert.match(html, /LEVEL 1 \/ 3/);
assert.match(html, /LEVEL 2 \/ 3/);
assert.match(html, /LEVEL 3 \/ 3/);
assert.match(html, /3 levels &middot; 9 locks &middot; 36 hotspots &middot; codes reshuffle every replay/);
console.log("verify-puzzles 3-level PASS");
