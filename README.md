# Three Rooms, Nine Locks — The Moon Gate Garden · The Beekeeper's Hex · The Clockmaker's Midnight

**▶ Play it now: https://stoneskin.github.io/clockmakers-midnight-escape-room/game/**

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/stoneskin/clockmakers-midnight-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/stoneskin/clockmakers-midnight-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**3 levels · 9 locks · 3 water levels · 36 hotspots · 9 items ·
6 lock close-ups · every replay reshuffles the codes** — counted from
the rooms themselves (level 1 garden: 13 hotspots, level 2 honey
house: 13, level 3 workshop: 10; three inventory items per level).

The repo is named `clockmakers-midnight-escape-room` after the first
version — one clockmaker room. Over four blind rounds it grew into
three rooms (garden, honey house, workshop; see CHANGELOG), and the
name stayed. A three-room escape game built in about 24 hours by an AI agent
(Muse) with a human correcting in the loop, for the make.fun bounty
*Make the best escape room game* (2026-12-21 to 2026-12-22). It is
also a deliberate experiment: one full SDLC loop — requirements from
the bounty spec, design review by a multi-model panel, build,
playtest verification, publish, blind-round ranking feedback, then
the next iteration. Four blind rounds, four loops: rank 7494/8571 →
5782/10785 → 789/11426 → final. Every version's changes are in
[CHANGELOG.md](CHANGELOG.md).

![Level 1, Classic: moon gate hero, MID water, red white and gold koi](screenshots/1-start.jpg)
*Level 1 — The Moon Gate Garden (Classic), MID water: red, white
and gold koi in the pond, two locks open. One pond, three water
levels, three locks on the moon gate.*

![Level 2, Christmas: honeycomb code close-up](screenshots/2-dial.jpg)
*Level 2 — The Beekeeper's Hex (Christmas). Lock close-up: six
hexagon cells, clue line in plain sight.*

![Level 2, Classic: beekeeper room, two locks open, smoke order under way](screenshots/3-mid.jpg)
*Level 2 wide, Classic skin: color wheel and honeycomb code open,
smoke order 1 of 3. Codes reshuffle every replay; the chart always
tells the truth.*

![Escaped, Christmas: 3/3 levels, 9/9 locks, level strip all checked](screenshots/4-escaped.jpg)
*Escaped. The victory card's level strip doubles as level select —
tap any unlocked level to replay it.*

## The three levels

### Level 1 — The Moon Gate Garden

A Japanese classical garden at dusk: moon gate, koi pond,
shishi-odoshi bamboo fountain, stone lantern, raked sand. The pond
is the system — one water level (LOW / MID / HIGH) gates all three
locks, and the HUD gauge always says where you are.

1. **Stepping stones (LOW)** — drain the pond, step the stones in
   the tablet's order; the stone lantern's drawer gives the sluice
   handle.
2. **Pond code (HIGH)** — with the handle the sluice opens past MID;
   at HIGH the lacquer box drifts to the bridge with the moon key,
   and the keypad wakes. The tablet counts the garden for you.
3. **Koi order (MID)** — settle the pond, select the moon key, call
   the koi in the tablet's colour order. The gate opens.

### Level 2 — The Beekeeper's Hex

A honey house that speaks one shape: hexagon timer cells, honeycomb
keypad, hex inventory, hex door locks.

1. **Color wheel** — match each honey jar to its flower colour on
   the bee chart; the bench drawer gives the hex key.
2. **Honeycomb code** — insert the key, read the comb counts on the
   chart, six digits; the cabinet gives up the smoker.
3. **Smoke order** — calm the three observation hives in the
   sketched order. The door opens.

### Level 3 — The Clockmaker's Midnight

1. **Combination dial** — the notebook explains how the dial
   remembers the hour the tower clock stopped. Read the clock.
2. **Brass padlock** — its key sleeps where the clockmaker writes,
   dry and stiff; wake it with warm candle wax.
3. **Iron gear plate** — behind the portrait sleeps the spare heart
   of the door. Seat it, turn it until its marker tooth points to
   the numeral the notebook names.

## Replay, level select, restart

- **Every replay reshuffles the codes.** Stone order, pond counts,
  koi order, jar/flower pairing, honeycomb code, smoke order, the
  stopped clock's time and the gear's target numeral are generated
  per run from one seed — and every clue (tablet, bee chart, smoke
  sketch, notebook, clock hands) is generated from the same values,
  so clues are always in plain sight and always true. Pin a run
  with `?seed=<anything>`; `?seed=classic` restores the original
  values.
- **Level select** — victory cards carry a three-level thumbnail
  strip (done ✓ / next / locked). Tap any unlocked level to replay
  it from its initial state; locked levels don't respond.
- **Restart button** in every level's tool cluster (next to mute and
  HINT) resets to level 1, keeping your Classic/Christmas choice.

## Two skins: Classic / Christmas

Every level ships in two looks, switched by one button in each
level's tool cluster (🌙 Classic / 🎄 Christmas, next to mute, HINT
and Restart; the game opens in Christmas). The choice is shared
across all three levels, survives Restart, and never touches game
state — flip it mid-puzzle and nothing moves.

That last part is the discipline: **layout is pixel-identical across
skins** (asserted in playtests — top bar, room and bottom bar
bounding boxes match exactly). Only the dressing changes:

- **Classic** — spring dusk: sakura and maple borders, flower vines
  (sunflower, poppy, marigold, lavender — the same flowers the jars
  ask for), drifting petals, the garden keeper in indigo.
- **Christmas** — holly and berries on the same border lines, light
  strands along the top edge, snow settled on pine tiers, lantern
  roof and wall caps, warmer light, falling snow, the keeper in
  crimson, and a subtitle tag per level: *Merry Moonmas*,
  *Merry Hexmas*, *Merry Midnight*.

Same room, same state, both skins — level 1 (LOW water, stone II
stepped) and level 2 (two locks open, smoke order 1 of 3):

![Level 1 Classic vs Christmas, same state](docs/gallery/compare-garden.jpg)
*Level 1 — sakura/maple and indigo kimono vs holly, light strands,
pine snow and crimson. Every hotspot sits in the same pixel.*

![Level 2 Classic vs Christmas, same state](docs/gallery/compare-hex.jpg)
*Level 2 — flower vines vs holly and light strands on the identical
border; the honeycomb, jars and door locks don't move a pixel.*

The four entry screenshots at the top of this README are split 2+2
across the skins for the same reason: both looks are the game.

## Gallery

More rooms, more states — every shot is a real mid-game frame.

![Level 1, Classic: MID water, red white and gold koi in the pond](docs/gallery/garden-koi.jpg)
*Level 1 at MID water: settle the pond here and the koi — red,
white, gold — are the third lock.*

![Level 1, Classic: LOW water, stepping stones exposed](docs/gallery/garden-stones.jpg)
*The same pond drained to LOW: the koi slip away and the stepping
stones surface — step them in the tablet's order for lock 1. Drain
to reveal the stones, refill to call the koi.*

![Level 1, Christmas: pond code keypad close-up](docs/gallery/garden-keypad.jpg)
*Level 1 lock close-up (Christmas): the pond-code keypad, clue line
from the tablet in plain sight.*

![Level 2, Classic: color wheel and honey jars](docs/gallery/hex-wheel.jpg)
*Level 2, lock 1: turn the color wheel until each jar matches its
flower on the bee chart.*

![Level 3, Christmas: clockmaker workshop, two locks open](docs/gallery/clockmaker.jpg)
*Level 3 — The Clockmaker's Midnight (Christmas): dial solved,
padlock open, the gear plate still sleeping behind the portrait.*

![Level 1 victory card with level strip](docs/gallery/garden-victory.jpg)
*Level 1 cleared: time, moves, hints, and the level strip —
garden done, honey house next, workshop still locked.*

![Level 2 victory card with level strip](docs/gallery/hex-victory.jpg)
*Level 2 cleared: two strips checked, the clockmaker's door is
next. Tap any unlocked thumbnail to replay that level.*

## Highlights

- **Christmas / Classic switch** — see
  [Two skins](#two-skins-classic--christmas) above.
- **Storybook keepers** — a kimono garden keeper and a beekeeper
  girl whose expressions track your progress.
- **Lock close-ups + statistics cards** — magnifier badges open big
  close-ups; clearing a level deals a card with time, moves, hints
  and the level strip.
- **Canvas particle layer** — drifting sakura petals (snow at
  Christmas) and fireflies over hand-drawn CSS/SVG.
- **Procedural sound, zero audio files** — Web Audio synth water,
  bamboo knock, splashes, lock chimes; mute button.
- **Keyboard play** — `0-9` codes, `H` hint, `M` mute, arrows walk
  hotspots, `Enter` activates.
- **Fixed 1280×800 stage** scaled to any viewport — desktop, phones,
  foldables (closed 412×915 gets a rotate hint, open 884×1104 just
  works); composition never reflows.

## Play

Open `game/index.html` in any browser. No build step, no network,
no dependencies — static files only, fully offline.

## Tech and structure

Vanilla HTML/CSS/JS, no framework, no assets: every visual is
CSS/SVG, every sound is synthesized. One module pair per level:

- `game/index.html` — all three rooms, HUD, close-ups, victory cards
- `game/garden.css` + `game/garden.js` — level 1 (also stage fitting,
  restart, level select)
- `game/hex.css` + `game/hex.js` — level 2
- `game/style.css` + `game/game.js` — level 3 (also the seeded
  replay generator shared by all levels)
- `main.ts` — Node 22 entry: `node main.ts` copies the playable game
  and screenshots into the output directory (`MAKEFUN_OUTPUT_DIR`,
  or `./out`)
- `vendor/makefun-game.ts` — bounty kit, unmodified

## Tests

```sh
node tests/verify-puzzles.mjs   # puzzle invariants, all 3 levels
```

Browser playtests (Playwright, full three-level chain, refusals,
mode-switch layout stability, restart, level select, replay
randomization, six viewports) were run on every version; see
[CHANGELOG.md](CHANGELOG.md).

## License

MIT — see `LICENSE`.
