# The Clockmaker's Midnight

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/stoneskin/clockmakers-midnight-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/stoneskin/clockmakers-midnight-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A one-screen escape room game. You are locked in a clockmaker's workshop at
midnight; the arched door carries three locks, and every clue you need is in
plain sight in the room.

![The workshop, three locks shut](screenshots/1-start.jpg)

## Play

Open `game/index.html` in any desktop browser. No build step, no network,
no dependencies — the whole room is hand-drawn CSS over three static files
(`game/index.html`, `game/style.css`, `game/game.js`).

## The three locks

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

![Mid-game: two locks open](screenshots/3-mid.jpg)
![Escaped](screenshots/4-escaped.jpg)

## Build entry

`node main.ts` (Node 22.18+) copies the playable game and screenshots into
the output directory (`MAKEFUN_OUTPUT_DIR`, or `./out`).

## License

MIT — see `LICENSE`.
