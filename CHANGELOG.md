# Changelog

One game, built in ~24 hours across four blind judging rounds of the
make.fun bounty *Make the best escape room game*
(2026-12-21 11:00 EST – 2026-12-22 11:00 EST). Each round was a full
SDLC loop: feedback → design review → build → playtest → publish.
Ranks are blind-round results (own rank / field size).

## v9.4 — 2026-12-22 (clockmaker visual upgrade)

- Level 3 brought up to the garden/beekeeper standard so the finale
  doesn't look like the first draft: E. Vane hero figure (mood by
  lock progress, Santa coat/hat in Christmas), gear-and-vine border
  (holly in Christmas, same layout), lock chips in the header,
  always-on parchment hotspot labels, breathing glow on the drawer
  key and niche gear. The v5 Christmas clutter pile (tree, snowman,
  gifts, stockings, candy canes, garlands) retired — Christmas now
  swaps only border, lights, snow, coat/hat and subtitle, like the
  other levels. Puzzles, randomization and clues unchanged.

## v9.3 — 2026-12-22 (final round entry)

- Screenshot set re-adjudicated by a multi-model panel: garden wide
  (Classic) → beekeeper honeycomb close-up (Christmas) → garden
  pond-code close-up (Christmas) → ESCAPED card. Two close-ups,
  matching the 8/8 front-runner pattern; the saturated clockmaker
  theme appears only as the victory-card background.
- Restart button in every level's tool cluster: resets to level 1,
  keeps the Classic/Christmas choice.
- Victory-card level strip is now level select: tap any unlocked
  level to replay it; locked levels don't respond.
- **Every replay reshuffles the codes** (seeded): stone order, pond
  counts, koi order, jar/flower pairing, honeycomb code, smoke
  order, stopped-clock time, gear target numeral. All clues are
  generated from the same values. `?seed=` pins a run;
  `?seed=classic` and screenshot poses keep the original values.
- README rewritten with screenshots and structure; this changelog.

## v9.2 — 2026-12-22

- Mode switch no longer moves layout: headers/footers fixed height,
  subtitle space reserved, mode buttons fixed width — asserted
  pixel-identical bounding boxes on all three levels.
- Christmas snow redrawn to hug pine tiers and the lantern roof
  (floating white ellipses removed).
- Victory cards gained the three-level thumbnail strip
  (done ✓ / NEXT / locked 🔒).
- Panel critique adopted: screenshot set proved all three levels.

## v9.1 — 2026-12-22

- Three levels restored: garden → beekeeper → clockmaker
  (3 levels · 9 locks · 36 hotspots). The beekeeper level, retired
  in v9, came back as level 2 — its optimizations (hexagon language,
  glow pickup hints, close-ups, statistics cards, system HUD) are
  shared by all levels.
- Garden polish: tablet no longer overlaps the moon gate, keypad
  restyled in lacquer-and-gold, keeper girl detailed.

## v9 — 2026-12-22

- Brand-new theme: **The Moon Gate Garden**, a Japanese classical
  garden. One system variable — pond water level (LOW/MID/HIGH) —
  gates all three locks. Moon-gate hero, koi pond, shishi-odoshi,
  stone lantern, kimono keeper, Canvas petals/snow/fireflies,
  Classic (sakura) / Christmas (snow) skins.

## v8 — 2026-12-22 · blind round 3: **789 / 11426 (6.9%)**

- Front-runner research (ranks 51–100 sample): screenshots are a
  four-act play — wide, lock close-up, two-locks-open wide, victory
  statistics card; titles quantify depth; HUD tells the system.
- Lock close-up overlays, victory statistics card, moves/hints
  counters, quantified subtitle (23 hotspots · 6 locks · 3
  close-ups). The decisive jump: 53.6% → 6.9%.

## v7.2 — 2026-12-21 · blind round 2: **5782 / 10785 (53.6%)**

- Pickup discoverability: breathing honey glow + paper tags
  (TAKE SMOKER / TAKE HEX KEY) while an unlocked item waits.

## v7.1 — 2026-12-21

- Fixed-canvas 1280×800 stage scaled to any viewport (foldables,
  phones, ultrawide); portrait rotate hint; smoke-order overflow
  fixed. Six-viewport acceptance.

## v7 — 2026-12-21

- Storybook art direction: beekeeper girl hero with
  progress-tracking expressions, plant borders that double as
  clues, hand-drawn wobble lines, watercolor washes.
- Panel's three fixes: victory-state fourth screenshot, single hero
  (door enlarged, hive panel dimmed), slimmer HUD.

## v6.1 — 2026-12-21

- Visual system: five-colour palette, true hexagon comb, real bees,
  gem-tone color wheel, room depth and candlelight. Christmas skin
  reduced to border lights + warm glow, layout identical.

## v6 — 2026-12-21

- New first level after round-1 post-mortem (clockmaker saturation):
  **The Beekeeper's Hex** — hexagon shape language end to end,
  color wheel → honeycomb code → smoke order. Clockmaker demoted
  to level 2. Procedural sound, keyboard play, sales-copy README.

## v5 — 2026-12-21 · blind round 1: **7494 / 8571 (87.4%)**

- Christmas mode turned up: double light strands, wreath, tree,
  snowman, gifts, stockings, Santa portrait, Classic/Christmas
  switch. Lesson recorded: panel consensus on theme = collision
  warning; screenshot 1-second readability beats decoration.

## v4 — 2026-12-21

- Christmas/Classic switch added (twinkling lights, holly, snowfall,
  Santa portrait), state-preserving.

## v3 — 2026-12-21

- Storybook palette: deep indigo/teal cold base, mustard/amber warm
  light, vine door frame, parchment UI.

## v2 — 2026-12-21

- Playability: portrait/gear locked behind the padlock, wax-dipped
  key, gear aligned click by click, dial shake on wrong code.
  Full-chain Playwright playtest.

## v1 — 2026-12-21

- **The Clockmaker's Midnight**: one room, three locks (dial code
  from the stopped clock → brass key → padlock → gear plate),
  pure CSS/SVG, offline, MIT. Designed by a multi-model panel.
