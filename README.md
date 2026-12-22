# The Moon Gate Garden — 3 water levels, 3 locks, 1 pond that decides

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/stoneskin/clockmakers-midnight-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/stoneskin/clockmakers-midnight-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**One pond. Three water levels. Every lock wants a different one.**

**3 levels · 9 locks · 3 water levels · 36 hotspots · 9 items ·
6 lock close-ups · moves/hints statistics cards** — counted from the
rooms themselves (level 1 garden: 13 hotspots, level 2 honey house:
13, level 3 workshop: 10; three inventory items per level).

Level 1 locks you in a Japanese classical garden at dusk: a moon gate
with three locks, a koi pond, a shishi-odoshi bamboo fountain, a stone
lantern, raked sand. The pond is the system — drain it to LOW and the
stepping stones emerge; fill it to HIGH and the lacquer box drifts to
the bridge; settle it to MID and the koi show their colours. No lock
opens at the wrong water level, and the HUD gauge always says where
you are. Clear the gate and level 2 is a beekeeper's honey house —
a hexagon language end to end, color wheel, honeycomb code, smoke
order. Level 3 is a clockmaker's workshop at midnight. Three locks
each, nine in all.

Every clue is in plain sight on one stone tablet. No pixel-hunting:
if you can read the garden, you can leave it.

![Level 1, Classic: LOW water, stepping stone II lit](screenshots/1-start.jpg)
![Level 2, Christmas: honeycomb code close-up, 236 entered](screenshots/2-dial.jpg)

## Highlights

- **Water-level system** — one state variable (LOW / MID / HIGH) gates
  all three locks; the shishi-odoshi fills, the drain gate empties,
  and HIGH itself is locked behind the sluice handle from lock 1.
- **Moon gate hero** — a circular gate with three numbered locks and a
  moonlit interior, readable at thumbnail size; it floods with light
  when the third lock opens.
- **Storybook garden keeper** — a hand-drawn girl in a kimono stands
  in the raked sand; her expression tracks your progress (curious,
  focused, smiling). Sakura/maple borders frame the room.
- **Christmas / Classic switch** — snow on the pines, a light strand,
  holly borders, warmer lantern; layout never moves, the switch is
  shared across levels and never touches game state.
- **Canvas particle layer** — drifting sakura petals (snow at
  Christmas), fireflies, pond sparkle over hand-drawn CSS/SVG.
- **Procedural sound, zero audio files** — Web Audio synth water,
  bamboo knock, splashes, lock chimes, wrong-code buzz; mute button.
- **Keyboard play** — `0-9` enters the pond code, `H` hint, `M` mute,
  arrow keys walk the hotspots, `Enter` activates.
- **Hexagon honey house (level 2)** — the beekeeper's room speaks one
  shape: hex timer cells, honeycomb keypad, hex inventory, a keeper
  girl whose face tracks the locks. Match jars to flowers, read the
  bee chart for the six-digit code, calm the hives with smoke.
- **Lock close-ups + statistics cards** — magnifier badges open big
  close-ups (tablet, pond keypad, pond; bee chart, color wheel,
  honeycomb keypad); clearing a level deals a LEVEL COMPLETE card
  with time, moves, hints and all three locks.

## Play

Open `game/index.html` in any desktop browser. No build step, no
network, no dependencies — static files only (`game/index.html`,
`game/garden.css` + `game/garden.js` for level 1, `game/hex.css` +
`game/hex.js` for level 2, `game/style.css` + `game/game.js` for
level 3). Puzzle invariants are checked by
`node tests/verify-puzzles.mjs`.

## Level 1 — The Moon Gate Garden

1. **Stepping stones (LOCK 1, LOW water)** — drain the pond, step the
   stones II, I, III as the tablet says. The stone lantern's drawer
   opens: take the sluice handle.
2. **Pond code (LOCK 2, HIGH water)** — with the handle the sluice
   opens past MID; at HIGH the floating lacquer box drifts in with
   the moon key, and the keypad wakes. Count the garden: 3 stones,
   3 koi, 1 moon, 2 pines.
3. **Koi order (LOCK 3, MID water)** — settle the pond to MID, select
   the moon key, call the koi RED, WHITE, GOLD. The gate opens.

## Level 2 — The Beekeeper's Hex

1. **Color wheel (LOCK 1)** — pick a honey jar, turn the six-segment
   wheel until its color matches the jar's flower on the bee chart:
   queen to red poppy, worker to orange marigold, drone to purple
   lavender. The bench drawer opens: take the hex key.
2. **Honeycomb code (LOCK 2)** — insert the hex key, then read the
   chart: B=2, hives 3, sides 6, jars 3, locks 3, queen 1. The
   cabinet gives up the smoker.
3. **Smoke order (LOCK 3)** — with the smoker in hand, calm the three
   observation hives II, I, III. The honey-house door opens.

## Level 3 — The Clockmaker's Midnight

1. **Combination dial (I)** — the notebook explains how the dial
   remembers the hour the tower clock stopped. Read the clock.
2. **Brass padlock (II)** — its key sleeps where the clockmaker
   writes, dry and stiff; wake it with warm candle wax.
3. **Iron gear plate (III)** — behind the portrait sleeps the spare
   heart of the door. Seat it, turn it until its marker tooth
   points to XII.

![Level 3, Classic: clockmaker workshop, two locks open](screenshots/3-mid.jpg)
![Escaped, Christmas: 3/3 levels, 9/9 locks, level-progress strip all checked](screenshots/4-escaped.jpg)

## Build entry

`node main.ts` (Node 22.18+) copies the playable game and screenshots
into the output directory (`MAKEFUN_OUTPUT_DIR`, or `./out`).

## License

MIT — see `LICENSE`.
