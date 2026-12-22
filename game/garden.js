"use strict";
/* Fixed-canvas fit: scale the 1280x800 stage to the viewport (foldable
   outer/inner, phones, ultrawide) — composition pixel-identical everywhere. */
(function fitStage() {
  const apply = () => {
    const vv = window.visualViewport;
    const w = vv ? vv.width : window.innerWidth;
    const h = vv ? vv.height : window.innerHeight;
    const scale = Math.min(w / 1280, h / 800);
    document.documentElement.style.setProperty("--stage-scale", String(scale));
    document.body.classList.toggle("show-rotate-hint", h > w && scale < 0.45);
  };
  apply();
  window.addEventListener("resize", apply);
  window.addEventListener("orientationchange", apply);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", apply);
})();

/* The Moon Gate Garden — level 1 (v9). One pond, three water levels,
   three locks: LOW stepping stones II,I,III -> sluice handle in the stone
   lantern -> HIGH floating box -> moon key -> pond code 3312 (3 stones,
   3 koi, 1 moon, 2 pines) -> MID koi order red,white,gold -> moon gate
   -> level 2 beekeeper's hex -> level 3 clockmaker. The water level is the system: every lock needs
   a different level, and the HUD gauge says where you are. */

const GARDEN_GEN = window.__seeded.classic
  ? { code: "3312", stones: [2, 1, 3], koi: ["red", "white", "gold"] }
  : (() => { const r = window.__seeded;
      return { code: Array.from({ length: 4 }, () => r.int(1, 4)).join(""),
               stones: r.shuffle([1, 2, 3]),
               koi: r.shuffle(["red", "white", "gold"]) }; })();
const POND_CODE = GARDEN_GEN.code;
const STONE_ORDER = GARDEN_GEN.stones;
const KOI_ORDER = GARDEN_GEN.koi;
const STONE_ROMAN = STONE_ORDER.map((n) => ["I", "II", "III"][n - 1]).join(", ");
const KOI_CAPS = KOI_ORDER.map((c) => c.toUpperCase()).join(", ");
window.__puzzle.garden = { code: POND_CODE, stones: [...STONE_ORDER], koi: [...KOI_ORDER] };
const WATER_NAMES = ["LOW", "MID", "HIGH"];

const garden = {
  water: 1, stoneStep: 0, lock1: false, handleHeld: false,
  keyHeld: false, code: "", lock2: false,
  koiStep: 0, lock3: false, done: false,
  selectedItem: null, moves: 0, hints: 0,
  startedAt: Date.now(), finishedSecs: null,
};

const g$ = (id) => document.getElementById(id);

/* ---- procedural sound: Web Audio synth, zero audio files ---- */
const sfxState = { ctx: null, muted: false };
function sfx(kind) {
  if (sfxState.muted) return;
  try {
    sfxState.ctx = sfxState.ctx || new (window.AudioContext || window.webkitAudioContext)();
    const ctx = sfxState.ctx;
    if (ctx.state === "suspended") ctx.resume();
    const t = ctx.currentTime;
    const tone = (freq, dur, type = "sine", gain = 0.12, at = 0, slideTo = null) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t + at);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + at + dur);
      g.gain.setValueAtTime(gain, t + at);
      g.gain.exponentialRampToValueAtTime(0.0001, t + at + dur);
      o.connect(g).connect(ctx.destination);
      o.start(t + at); o.stop(t + at + dur + 0.02);
    };
    if (kind === "water") { tone(420, 0.55, "sine", 0.07, 0, 190); tone(840, 0.3, "sine", 0.05, 0.08, 380); }
    else if (kind === "splash") { tone(660, 0.22, "sine", 0.13, 0, 240); tone(990, 0.16, "sine", 0.08, 0.06, 420); }
    else if (kind === "bamboo") { tone(1180, 0.09, "triangle", 0.16, 0, 720); tone(1560, 0.07, "triangle", 0.1, 0.05, 980); }
    else if (kind === "click") { tone(1900, 0.045, "square", 0.05); }
    else if (kind === "lock") { tone(392, 0.12, "triangle", 0.13); tone(587, 0.16, "triangle", 0.13, 0.09); tone(880, 0.26, "sine", 0.12, 0.18); }
    else if (kind === "wrong") { tone(140, 0.32, "sawtooth", 0.09, 0, 92); }
    else if (kind === "door") { tone(262, 0.8, "triangle", 0.13, 0, 523); tone(784, 0.7, "sine", 0.1, 0.2); tone(1047, 0.8, "sine", 0.09, 0.38); }
  } catch (e) { /* audio is decoration, never break the game */ }
}
window.__sfx = sfx;
window.__isMuted = () => sfxState.muted;
function syncSoundButtons() {
  for (const id of ["garden-sound-btn", "hex-sound-btn", "sound-btn"]) {
    const btn = document.getElementById(id);
    if (!btn) continue;
    btn.innerHTML = id === "garden-sound-btn"
      ? (sfxState.muted ? "\u{1F507}" : "\u{1F50A}")
      : (sfxState.muted ? "\u{1F507} Muted" : "\u{1F50A} Sound");
    btn.setAttribute("aria-pressed", String(!sfxState.muted));
  }
}
function toggleMute() {
  sfxState.muted = !sfxState.muted;
  syncSoundButtons();
  if (!sfxState.muted) sfx("click");
}
window.__toggleMute = toggleMute;

const gEls = {
  objective: g$("garden-objective"), toast: g$("garden-toastline"),
  chips: [g$("garden-chip-1"), g$("garden-chip-2"), g$("garden-chip-3")],
  gateLocks: [g$("gate-lock-1"), g$("gate-lock-2"), g$("gate-lock-3")],
  moves: g$("garden-moves"), hints: g$("garden-hints-count"), clock: g$("garden-clock"),
  waterName: g$("water-name"), pondWaterName: g$("pond-water-name"),
  segs: [g$("water-seg-0"), g$("water-seg-1"), g$("water-seg-2")],
  lantern: g$("stone-lantern"), lanternLabel: g$("lantern-label"),
  box: g$("floating-box"), pillar: g$("keypad-pillar"),
  display: g$("garden-keypad-display"), cuDisplay: g$("garden-cu-display"),
  slots: { handle: g$("garden-slot-handle"), key: g$("garden-slot-key"), scroll: g$("garden-slot-scroll") },
};

/* generated clues in plain sight: tablet + close-ups */
(() => {
  const roman = STONE_ORDER.map((n) => ["I", "II", "III"][n - 1]).join(" → ");
  const counts = `${POND_CODE[0]} stones · ${POND_CODE[1]} koi · ${POND_CODE[2]} moon · ${POND_CODE[3]} pines`;
  const koiLine = KOI_ORDER.map((c) => c.toUpperCase()).join(" → ");
  document.querySelectorAll(".stone-tablet p, .cu-tablet-panel p").forEach((el) => {
    if (el.textContent.startsWith("STONES")) el.innerHTML = `STONES <b>${roman}</b> at LOW water`;
    else if (el.textContent.startsWith("POND COUNTS")) el.innerHTML = `POND COUNTS: <b>${counts}</b>`;
    else if (el.textContent.startsWith("KOI")) el.innerHTML =
      "KOI " + KOI_ORDER.map((c) => `<i class="koi-dot kd-${c}"></i>${c.toUpperCase()}`).join(" ") + " at MID";
  });
  document.querySelectorAll(".cu-clue").forEach((el) => {
    if (el.textContent.includes("STONES")) el.textContent =
      `${POND_CODE[0]} STONES · ${POND_CODE[1]} KOI · ${POND_CODE[2]} MOON · ${POND_CODE[3]} PINES`;
  });
  const tab = g$("stone-tablet");
  if (tab) tab.setAttribute("aria-label", `Stone tablet: stones ${roman}, pond counts ${counts}, koi ${koiLine}`);
})();

function gardenObjective() {
  if (!garden.lock1) return garden.water === 0
    ? `Lock 1 — LOW water. Step the stones ${STONE_ROMAN}.`
    : `Lock 1 — drain the pond to LOW, then step the stones ${STONE_ROMAN}.`;
  if (!garden.handleHeld) return "Lock 1 open — take the sluice handle from the stone lantern.";
  if (!garden.keyHeld) return garden.water === 2
    ? "HIGH water — the floating box has drifted to the bridge. Open it."
    : "Lock 2 — fill the pond to HIGH so the floating box reaches the bridge.";
  if (!garden.lock2) return `Lock 2 — the pond code: ${POND_CODE[0]} stones, ${POND_CODE[1]} koi, ${POND_CODE[2]} moon, ${POND_CODE[3]} pines.`;
  if (!garden.lock3) return garden.water === 1
    ? `Lock 3 — MID water. Select the moon key, call the koi ${KOI_CAPS}.`
    : `Lock 3 — settle the pond to MID, then call the koi ${KOI_CAPS}.`;
  return "The moon gate stands open.";
}

function gardenRender() {
  document.body.dataset.water = String(garden.water);
  document.body.dataset.mood = garden.lock3 ? "smile" : (garden.lock1 || garden.lock2) ? "focused" : "curious";
  if (garden.lock3) document.body.dataset.gate = "open";
  gEls.objective.textContent = gardenObjective();
  gEls.moves.textContent = garden.moves;
  gEls.hints.textContent = garden.hints;
  gEls.waterName.textContent = WATER_NAMES[garden.water];
  gEls.pondWaterName.textContent = WATER_NAMES[garden.water] + " WATER";
  gEls.segs.forEach((s, i) => s.classList.toggle("on", i <= garden.water));
  const locks = [garden.lock1, garden.lock2, garden.lock3];
  const current = locks.findIndex((l) => !l);
  gEls.chips.forEach((c, i) => {
    c.classList.toggle("open", locks[i]);
    c.classList.toggle("current", i === current);
  });
  gEls.gateLocks.forEach((l, i) => l.classList.toggle("open", locks[i]));
  gEls.lantern.classList.toggle("take-hint", garden.lock1 && !garden.handleHeld);
  gEls.lanternLabel.textContent = garden.lock1 && !garden.handleHeld ? "LANTERN · OPEN" : "STONE LANTERN";
  gEls.box.classList.toggle("take-hint", garden.water === 2 && garden.handleHeld && !garden.keyHeld);
  gEls.pillar.classList.toggle("dim", !garden.keyHeld && !garden.lock2);
  for (const [name, held] of [["handle", garden.handleHeld], ["key", garden.keyHeld]]) {
    gEls.slots[name].disabled = !held;
    gEls.slots[name].classList.toggle("held", held);
    gEls.slots[name].classList.toggle("selected", garden.selectedItem === name);
  }
  for (const disp of [gEls.display, gEls.cuDisplay]) {
    [...disp.children].forEach((cell, i) => { cell.textContent = garden.code[i] || ""; });
  }
}
function gardenSay(msg) { gEls.toast.textContent = msg; }
function gardenMove() { garden.moves += 1; }

/* ---- water level: the system ---- */
function setWater(level, why) {
  if (level === garden.water) { gardenSay(why || `The pond is already at ${WATER_NAMES[level]} water.`); return; }
  garden.water = level;
  gardenMove();
  sfx("water");
  gardenSay(why || `The pond settles to ${WATER_NAMES[level]} water.`);
  gardenRender();
}
g$("shishi").addEventListener("click", (e) => {
  const shishiEl = e.currentTarget;
  shishiEl.classList.add("pouring");
  setTimeout(() => shishiEl.classList.remove("pouring"), 650);
  sfx("bamboo");
  if (garden.water >= 2) { gardenSay("The pond is brim-full. The shishi-odoshi nods, satisfied."); return; }
  if (garden.water === 1 && !garden.handleHeld) {
    gardenSay("The sluice will not open past MID — its handle is missing. Something in the garden keeps it.");
    sfx("wrong"); return;
  }
  setWater(garden.water + 1, garden.water + 1 === 2
    ? "HIGH water. The lacquer box drifts to the bridge, and the moon doubles in the pond."
    : "MID water. The koi rise, colours clear as flags.");
});
g$("drain-gate").addEventListener("click", () => {
  if (garden.water <= 0) { gardenSay("The pond bed is bare. The stepping stones stand dry."); return; }
  setWater(garden.water - 1, garden.water - 1 === 0
    ? "LOW water. Three stepping stones emerge, carved I, II, III."
    : "MID water. The koi rise, colours clear as flags.");
});

/* ---- lock 1: stepping stones at LOW ---- */
for (const n of [1, 2, 3]) {
  g$(`stone-${n}`).addEventListener("click", (e) => {
    if (garden.lock1) { gardenSay("The stones have done their work."); return; }
    if (garden.water !== 0) {
      gardenSay("The stepping stones are under water. Drain the pond to LOW first.");
      sfx("splash"); return;
    }
    gardenMove();
    if (n === STONE_ORDER[garden.stoneStep]) {
      garden.stoneStep += 1;
      e.currentTarget.classList.add("stepped");
      sfx("splash");
      if (garden.stoneStep === 3) {
        garden.lock1 = true;
        sfx("lock");
        gardenSay(`${STONE_ROMAN} — under the stone lantern, a drawer clicks open.`);
      } else {
        gardenSay(`Stone ${["I", "II", "III"][n - 1]} holds. ${garden.stoneStep} of 3.`);
      }
    } else {
      garden.stoneStep = 0;
      document.querySelectorAll(".stepping-stone").forEach((s) => s.classList.remove("stepped"));
      e.currentTarget.classList.remove("shake"); void e.currentTarget.offsetWidth;
      e.currentTarget.classList.add("shake");
      sfx("wrong");
      gardenSay(`Wrong stone — the pond ripples and the order resets. The tablet says ${STONE_ROMAN}.`);
    }
    gardenRender();
  });
}

/* ---- lantern drawer: sluice handle ---- */
gEls.lantern.addEventListener("click", () => {
  if (!garden.lock1) { gardenSay("The stone lantern glows. Its base drawer is sealed shut."); return; }
  if (garden.handleHeld) { gardenSay("The lantern drawer is empty now, still warm."); return; }
  garden.handleHeld = true;
  garden.selectedItem = "handle";
  gardenMove(); sfx("lock");
  gardenSay("Taken: the sluice handle. Now the pond can rise to HIGH.");
  gardenRender();
});

/* ---- floating box at HIGH: moon key ---- */
gEls.box.addEventListener("click", () => {
  if (garden.keyHeld) { gardenSay("The lacquer box floats empty, moonlight on its lid."); return; }
  if (garden.water !== 2) {
    gardenSay("The lacquer box drifts mid-pond, out of reach. It rides to the bridge only at HIGH water.");
    sfx("splash"); return;
  }
  garden.keyHeld = true;
  garden.selectedItem = "key";
  gardenMove(); sfx("lock");
  gardenSay("Taken: the moon key, cold and bright. The keypad pillar wakes.");
  gardenRender();
});

/* ---- lock 2: pond code keypad ---- */
function pressGardenKey(d) {
  if (garden.lock2) { gardenSay("The pond code is spent; lock 2 stands open."); return; }
  if (!garden.keyHeld) {
    gardenSay("The keypad pillar is dark. It wakes for whoever holds the moon key.");
    sfx("wrong"); return;
  }
  gardenMove();
  garden.code += d;
  sfx("click");
  if (garden.code.length === POND_CODE.length) {
    if (garden.code === POND_CODE) {
      garden.lock2 = true;
      sfx("lock");
      gardenSay(`${POND_CODE.split("").join(", ")} — stones, koi, moon, pines. Lock 2 opens with a stone sigh.`);
    } else {
      garden.code = "";
      gEls.pillar.classList.remove("shake"); void gEls.pillar.offsetWidth;
      gEls.pillar.classList.add("shake");
      sfx("wrong");
      gardenSay("Wrong count. The tablet counts the garden: stones, koi, moon, pines.");
    }
  }
  gardenRender();
}
for (const gridId of ["garden-keypad-grid", "garden-cu-keypad-grid"]) {
  const grid = g$(gridId);
  for (const d of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"]) {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = d;
    b.setAttribute("aria-label", `Key ${d}`);
    b.addEventListener("click", () => pressGardenKey(d));
    grid.appendChild(b);
  }
}

/* ---- lock 3: koi order at MID, moon key selected ---- */
for (const color of KOI_ORDER) {
  g$(`koi-${color}`).addEventListener("click", (e) => {
    if (garden.lock3) { gardenSay("The koi circle the open gate, unhurried."); return; }
    if (!garden.lock2) { gardenSay("The koi scatter. Lock 2 still bars the gate."); sfx("splash"); return; }
    if (garden.water !== 1) {
      gardenSay(garden.water === 0
        ? "At LOW water the koi hide in the deep channel. Settle the pond to MID."
        : "At HIGH water the koi drift too deep to call. Settle the pond to MID.");
      sfx("splash"); return;
    }
    if (garden.selectedItem !== "key") {
      gardenSay("Select the moon key first — the koi answer its light.");
      return;
    }
    gardenMove();
    if (color === KOI_ORDER[garden.koiStep]) {
      garden.koiStep += 1;
      e.currentTarget.classList.add("swum");
      sfx("splash");
      if (garden.koiStep === 3) {
        garden.lock3 = true;
        garden.finishedSecs = Math.floor((Date.now() - garden.startedAt) / 1000);
        sfx("door");
        gardenSay(`${KOI_ORDER.join(", ")} — the moon key turns itself. The gate swings open on moonlight.`);
        setTimeout(showGardenVictory, 900);
      } else {
        gardenSay(`The ${color} koi circles once. ${garden.koiStep} of 3.`);
      }
    } else {
      garden.koiStep = 0;
      document.querySelectorAll(".koi").forEach((k) => k.classList.remove("swum"));
      sfx("wrong");
      gardenSay(`Wrong koi — they scatter. The tablet calls ${KOI_CAPS}.`);
    }
    gardenRender();
  });
}

g$("moon-gate").addEventListener("click", () => {
  const open = [garden.lock1, garden.lock2, garden.lock3].filter(Boolean).length;
  gardenSay(garden.lock3
    ? "Through the moon gate: a clockmaker's workshop at midnight."
    : `The moon gate holds fast — ${open} of 3 locks open. The pond decides the rest.`);
  if (!garden.lock3) sfx("click");
});
g$("stone-tablet").addEventListener("click", () => openGardenCloseup("tablet"));

/* ---- inventory ---- */
for (const name of ["handle", "key"]) {
  gEls.slots[name].addEventListener("click", () => {
    garden.selectedItem = garden.selectedItem === name ? null : name;
    gardenSay(garden.selectedItem
      ? `Selected: ${name === "handle" ? "sluice handle — the pond can rise to HIGH" : "moon key — call the koi at MID water"}.`
      : "Put away.");
    gardenRender();
  });
}
gEls.slots.scroll.addEventListener("click", () => openGardenCloseup("tablet"));

/* ---- close-ups ---- */
const cuPanels = { keypad: g$("cu-garden-keypad"), tablet: g$("cu-tablet"), pond: g$("cu-pond") };
function openGardenCloseup(which) {
  g$("garden-closeup").hidden = false;
  for (const [name, panel] of Object.entries(cuPanels)) panel.hidden = name !== which;
  if (which === "pond") {
    g$("cu-pond-note").textContent =
      `Now at ${WATER_NAMES[garden.water]} water — ` +
      (garden.water === 0 ? "the stepping stones stand dry." :
       garden.water === 1 ? "the koi colours are clear." : "the floating box rides at the bridge.");
  }
  gardenRender();
}
function closeGardenCloseup() { g$("garden-closeup").hidden = true; }
g$("garden-cu-close").addEventListener("click", closeGardenCloseup);
g$("garden-cu-backdrop").addEventListener("click", closeGardenCloseup);
g$("zoom-tablet").addEventListener("click", () => openGardenCloseup("tablet"));
g$("zoom-garden-keypad").addEventListener("click", () => openGardenCloseup("keypad"));
g$("zoom-pond").addEventListener("click", () => openGardenCloseup("pond"));

/* ---- victory card -> level 2 ---- */
function fmtClock(secs) {
  return `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
}
function showGardenVictory() {
  g$("garden-victory-time").textContent = fmtClock(garden.finishedSecs ?? 0);
  g$("garden-victory-moves").textContent = garden.moves;
  g$("garden-victory-hints").textContent = garden.hints;
  g$("garden-victory").hidden = false;
}
g$("garden-continue").addEventListener("click", () => {
  document.body.classList.remove("level-1");
  document.body.classList.add("level-2");
  garden.done = true;
  if (window.__hexStart) window.__hexStart();
});

/* ---- hint / restart / mode / sound ---- */
g$("garden-hint").addEventListener("click", () => {
  garden.hints += 1;
  gardenSay("Hint: " + gardenObjective().replace(/^Lock \d — /, ""));
  gardenRender();
});
function syncModeButtons() {
  const on = document.body.classList.contains("christmas");
  for (const id of ["garden-mode-btn", "hex-mode-btn", "mode-btn"]) {
    const btn = document.getElementById(id);
    if (!btn) continue;
    btn.innerHTML = on ? "\u{1F384} Christmas" : "\u{1F319} Classic";
    btn.setAttribute("aria-pressed", String(on));
  }
}
g$("garden-mode-btn").addEventListener("click", () => {
  document.body.classList.toggle("christmas");
  syncModeButtons();
  gardenSay(document.body.classList.contains("christmas")
    ? "Snow on the pines, lights on the wall, the lantern burns warmer."
    : "Spring dusk: sakura on the border, maple over the wall.");
});
g$("garden-sound-btn").addEventListener("click", toggleMute);
/* ---- restart: back to level 1 initial state, keep Classic/Christmas choice ---- */
window.__restartGame = () => {
  const mode = document.body.classList.contains("christmas") ? "christmas" : "classic";
  window.location.href = window.location.pathname + "?mode=" + mode;
};
for (const id of ["garden-restart", "hex-restart", "reset-btn", "again-btn"]) {
  const btn = document.getElementById(id);
  if (btn) btn.addEventListener("click", window.__restartGame);
}
/* ---- victory strip: tap an unlocked level to replay it (Stone) ---- */
document.querySelectorAll(".level-strip").forEach((strip) => {
  [...strip.querySelectorAll(".ls-thumb")].forEach((thumb, i) => {
    thumb.setAttribute("role", "button");
    thumb.setAttribute("tabindex", thumb.classList.contains("ls-locked") ? "-1" : "0");
    thumb.title = thumb.classList.contains("ls-locked") ? "Locked" : `Replay level ${i + 1}`;
    thumb.addEventListener("click", () => {
      if (thumb.classList.contains("ls-locked")) return;
      const mode = document.body.classList.contains("christmas") ? "christmas" : "classic";
      window.location.href = window.location.pathname + `?replay=${i + 1}&mode=${mode}`;
    });
  });
});
const replayLevel = new URLSearchParams(window.location.search).get("replay");
if (replayLevel === "2" || replayLevel === "3") {
  document.body.classList.remove("level-1");
  document.body.classList.add("level-" + replayLevel);
  if (replayLevel === "2" && window.__hexStart) window.__hexStart();
  if (replayLevel === "3" && window.__level3Start) window.__level3Start();
}
if (new URLSearchParams(window.location.search).get("mode") === "classic") {
  document.body.classList.remove("christmas");
}
const l2SoundBtn = g$("sound-btn");
if (l2SoundBtn) l2SoundBtn.addEventListener("click", toggleMute);

/* ---- keyboard ---- */
document.addEventListener("keydown", (e) => {
  if (!document.body.classList.contains("level-1")) return;
  if (/^[0-9]$/.test(e.key)) pressGardenKey(e.key);
  else if (e.key === "h" || e.key === "H") g$("garden-hint").click();
  else if (e.key === "m" || e.key === "M") toggleMute();
  else if (e.key === "Escape") closeGardenCloseup();
  else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    const items = [...document.querySelectorAll("#garden-room button, #garden-bottom button")]
      .filter((b) => !b.disabled && b.offsetParent !== null);
    const i = items.indexOf(document.activeElement);
    const next = items[(i + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length];
    if (next) next.focus();
  }
});

/* ---- clock ---- */
setInterval(() => {
  if (garden.done || garden.finishedSecs !== null) return;
  gEls.clock.textContent = fmtClock(Math.floor((Date.now() - garden.startedAt) / 1000));
}, 500);

/* ---- Christmas light strand bulbs (generated along the wire) ---- */
(function buildLights() {
  const svg = document.querySelector(".garden-lights");
  if (!svg) return;
  const colors = ["#d92b2b", "#f4c430", "#3fae8a", "#5a8fe8"];
  const ns = "http://www.w3.org/2000/svg";
  for (let i = 0; i < 25; i++) {
    const x = 26 + i * 51.2;
    const y = 26 + 17 * Math.sin((i / 24) * Math.PI * 4 + 0.6);
    const c = document.createElementNS(ns, "circle");
    c.setAttribute("cx", x.toFixed(1)); c.setAttribute("cy", y.toFixed(1)); c.setAttribute("r", "8.5");
    c.setAttribute("class", "bulb");
    c.setAttribute("fill", colors[i % 4]);
    c.style.color = colors[i % 4];
    c.style.animationDelay = `${(i % 4) * -0.4}s`;
    svg.appendChild(c);
  }
})();

/* ---- maple leaves on the corner branches (generated) ---- */
(function buildMaple() {
  const g = document.querySelector(".maple-leaves");
  if (!g) return;
  const ns = "http://www.w3.org/2000/svg";
  const spots = [[60,36],[120,52],[176,82],[226,124],[96,26],[152,64],[206,104],
                 [1220,32],[1162,50],[1108,80],[1064,118],[1190,22],[1134,60],[1086,100]];
  for (const [x, y] of spots) {
    const u = document.createElementNS(ns, "use");
    u.setAttribute("href", "#gb-maple");
    u.setAttribute("transform", `translate(${x} ${y}) scale(${0.85 + ((x * 7) % 40) / 100}) rotate(${(x * 13) % 70 - 35})`);
    g.appendChild(u);
  }
})();

/* ---- canvas particles: sakura petals / snow + fireflies + pond sparkle ---- */
(function particles() {
  const canvas = g$("garden-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const drops = Array.from({ length: 70 }, (_, i) => ({
    x: (i * 173) % 1280, y: (i * 97) % 620,
    r: 2.4 + (i % 5), v: 0.35 + (i % 7) * 0.09, sway: (i % 9) * 0.7,
  }));
  const flies = Array.from({ length: 16 }, (_, i) => ({
    x: 120 + (i * 71) % 1040, y: 300 + (i * 43) % 240, p: i * 1.37,
  }));
  let frame = 0;
  function tick() {
    frame += 1;
    ctx.clearRect(0, 0, 1280, 620);
    const xmas = document.body.classList.contains("christmas");
    for (const d of drops) {
      d.y += d.v; d.x += Math.sin(frame / 46 + d.sway) * 0.55;
      if (d.y > 626) { d.y = -8; d.x = (d.x + 331) % 1280; }
      ctx.beginPath();
      if (xmas) { ctx.fillStyle = "rgba(244,248,255,.88)"; ctx.arc(d.x, d.y, d.r * 0.72, 0, 7); }
      else {
        ctx.fillStyle = "rgba(246,198,216,.82)";
        ctx.ellipse(d.x, d.y, d.r * 1.25, d.r * 0.72, frame / 60 + d.sway, 0, 7);
      }
      ctx.fill();
    }
    for (const f of flies) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(frame / 52 + f.p));
      const x = f.x + Math.sin(frame / 70 + f.p) * 26;
      const y = f.y + Math.cos(frame / 84 + f.p) * 15;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, 15);
      grad.addColorStop(0, `rgba(255,233,168,${0.75 * a})`);
      grad.addColorStop(1, "rgba(255,233,168,0)");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  tick();
})();

/* ---- screenshot poses (?state=garden1|garden2|garden3|gardenwin) ---- */
(function pose() {
  const state = new URLSearchParams(location.search).get("state");
  if (!state) return;
  const classic = () => { document.body.classList.remove("christmas"); syncModeButtons(); };
  const setClock = (s) => { garden.startedAt = Date.now() - s * 1000; gEls.clock.textContent = fmtClock(s); };
  if (state === "garden1") { // Classic, LOW water, stone II stepped
    classic(); garden.water = 0; garden.stoneStep = 1; garden.moves = 7;
    g$("stone-2").classList.add("stepped"); setClock(94);
  } else if (state === "garden2") { // Christmas keypad close-up, code 33 entered
    garden.lock1 = true; garden.handleHeld = true; garden.keyHeld = true;
    garden.water = 2; garden.code = "33"; garden.moves = 21; setClock(212);
    document.querySelectorAll(".stepping-stone").forEach((s) => s.classList.add("stepped"));
    openGardenCloseup("keypad");
  } else if (state === "garden3") { // Classic, two locks open, MID, red koi called
    classic(); garden.lock1 = true; garden.handleHeld = true; garden.keyHeld = true;
    garden.lock2 = true; garden.water = 1; garden.koiStep = 1;
    garden.selectedItem = "key"; garden.moves = 29; setClock(286);
    document.querySelectorAll(".stepping-stone").forEach((s) => s.classList.add("stepped"));
    g$("koi-red").classList.add("swum");
  } else if (state === "gardenwin") { // Christmas victory card, gate open
    garden.lock1 = garden.lock2 = garden.lock3 = true;
    garden.handleHeld = garden.keyHeld = true; garden.water = 1;
    garden.moves = 34; garden.hints = 1; garden.finishedSecs = 342; setClock(342);
    document.querySelectorAll(".stepping-stone").forEach((s) => s.classList.add("stepped"));
    document.querySelectorAll(".koi").forEach((k) => k.classList.add("swum"));
    showGardenVictory();
  }
  gardenRender();
})();

syncModeButtons();
syncSoundButtons();
gardenRender();
