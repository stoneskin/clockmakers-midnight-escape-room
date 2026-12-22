# The Beekeeper's Hex — 6 sides, 3 hives, 1 honeycomb code

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/stoneskin/clockmakers-midnight-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/stoneskin/clockmakers-midnight-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**Two rooms. Six locks. One hexagon runs everything.**

**2 levels · 6 locks · 23 hotspots · 6 items · 3 lock close-ups ·
moves/hints statistics card** — counted from the rooms themselves
(level 1: 13 hotspots, level 2: 10; three inventory items per level).

Level 1 locks you in a Victorian honey house where the hexagon is law: the
timer is six honey cells filling gold, the keypad is a honeycomb, the
inventory slots, door locks and lock chips are all six-sided. Clear it and
the door opens into level 2 — a clockmaker's workshop at midnight, three
more locks, a portrait that slides, a gear that must point to XII.

Every clue is in plain sight. No pixel-hunting, no moon logic: a bee chart,
a stamped candle, a smoke sketch, a stopped tower clock. If you can read
the room, you can leave it.

![Level 1, Classic: the color wheel mid-turn](screenshots/1-start.jpg)
![Level 1, Christmas: honeycomb keypad close-up, code half-entered](screenshots/2-dial.jpg)

## Highlights

- **Hexagon signature UI** — timer, keypad, inventory, locks, chips: one
  shape language across the whole first level, readable at thumbnail size.
- **Two full levels, six locks** — color-wheel jar matching, a honeycomb
  counting code, a smoke-order hive calming, then dial, waxed key and gear.
- **Storybook keeper girl** — a hand-drawn beekeeper in a veiled hat stands
  by the door holding her honey jar; her expression tracks your progress
  (curious, focused, smiling). Botanical borders frame the room — sunflower,
  poppy, marigold and lavender are the clue, worn as decoration.
- **Christmas / Classic switch** — the same border swaps flowers for holly
  and berries under a strand of lights (level 2 dresses up too); layout never
  moves, the switch is shared across levels and never touches game state.
- **Procedural sound, zero audio files** — Web Audio synth bee-buzz, honey
  drips, lock clicks, wrong-code buzz and door chime, with a mute button.
- **Keyboard play** — `0-9` enters the honeycomb code, `H` hint, `M` mute,
  arrow keys walk the hotspots, `Enter` activates.
- **Always legible** — objective banner, big LOCK 1/2/3 chips, labeled
  hotspots, mid-game feedback toasts; you always know the next lock.
- **Lock close-ups + statistics card** — magnifier badges open big
  close-ups of the bee chart, color wheel and honeycomb keypad (the
  wheel and keys work in close-up); the top bar counts MOVES and HINTS,
  and clearing level 1 deals a LEVEL COMPLETE card with time, moves,
  hints and all three locks ticked before you enter level 2.

## Play

Open `game/index.html` in any desktop browser. No build step, no network,
no dependencies — both rooms are hand-drawn CSS/SVG over static files
(`game/index.html`, `game/hex.css` + `game/hex.js` for level 1,
`game/style.css` + `game/game.js` for level 2).

## Level 1 — The Beekeeper's Hex

1. **Color wheel (LOCK 1)** — the bee chart pairs queen→red poppy,
   worker→orange marigold, drone→purple lavender. Pick a jar, turn the
   six-segment wheel until its flower color reaches the marker; filled jars
   glow. Three jars spring the bench drawer and its hex key.
2. **Honeycomb code (LOCK 2)** — wake the hex keypad with the key, then read
   the chart: the comb counts, left to right (B=2, hives 3, sides 6, jars 3,
   locks 3, queen 1). The cabinet gives up the smoker.
3. **Smoke order (LOCK 3)** — calm the three observation hives in the
   sketched order II, I, III. Wrong hive, the bees boil up and it resets.

## Level 2 — The Clockmaker's Midnight

1. **Combination dial (I)** — the clockmaker's notebook on the desk explains
   how the dial remembers the hour the tower clock stopped. Read the clock.
2. **Brass padlock (II)** — its key sleeps where the clockmaker writes, dry and stiff;
   wake it with warm candle wax before it will turn.
3. **Iron gear plate (III)** — behind the portrait sleeps the spare heart
   of the door. Seat it, then turn it click by click until its marker
   tooth points to XII.

Select an inventory item, then click where it belongs. A hint button and an
objective line always point at the next lock; lock pips in the header track
progress. Escape, and the door swings into the cold, clean night.

![Level 1, Christmas: smoke order in progress](screenshots/3-mid.jpg)
![Level 1 victory, Christmas: LEVEL COMPLETE statistics card over the open door](screenshots/4-escaped.jpg)

## Build entry

`node main.ts` (Node 22.18+) copies the playable game and screenshots into
the output directory (`MAKEFUN_OUTPUT_DIR`, or `./out`).

## License

MIT — see `LICENSE`.
