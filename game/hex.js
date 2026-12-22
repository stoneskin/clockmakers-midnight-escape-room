"use strict";
/* v7.1 fixed-canvas fit: scale the 1280x800 stage to the viewport. */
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

/* The Beekeeper's Hex — level 2 (v9.1, restored from v8). Chain: color wheel jars -> hex key ->
   honeycomb code 236331 (B=2, hives 3, sides 6, jars 3, locks 3, queen 1)
   -> smoker -> smoke order II,I,III -> door -> level 3 clockmaker. */

const WHEEL_COLORS = ["red", "orange", "gold", "green", "blue", "purple"];
const HEX_GEN = window.__seeded.classic
  ? { code: "236331", needs: { queen: "red", worker: "orange", drone: "purple" }, smoke: [2, 1, 3] }
  : (() => { const r = window.__seeded;
      const colors = r.shuffle(WHEEL_COLORS).slice(0, 3);
      return { code: Array.from({ length: 6 }, () => r.int(1, 9)).join(""),
               needs: { queen: colors[0], worker: colors[1], drone: colors[2] },
               smoke: r.shuffle([1, 2, 3]) }; })();
const HEX_CODE = HEX_GEN.code;
const JAR_NEEDS = HEX_GEN.needs;
const SMOKE_ORDER = HEX_GEN.smoke;
const SMOKE_ROMAN = SMOKE_ORDER.map((n) => ["I", "II", "III"][n - 1]).join(", ");
window.__puzzle.hex = { code: HEX_CODE, needs: { ...JAR_NEEDS }, smoke: [...SMOKE_ORDER] };

const hex = {
  wheel: 2, // marker starts on gold: no jar matches yet
  selectedJar: null,
  filled: { queen: false, worker: false, drone: false },
  lock1: false, keyHeld: false, keyInserted: false,
  code: "", lock2: false, smokerHeld: false,
  smokeStep: 0, lock3: false, doorOpen: false, done: false,
  selectedItem: null, moves: 0, hints: 0, startedAt: Date.now(), finishedSecs: null,
};

const h$ = (id) => document.getElementById(id);
/* ---- procedural sound: Web Audio synth, zero audio files ---- */
const hexSfxState = { ctx: null, muted: false };
function hexSfx(kind) {
  if (window.__isMuted ? window.__isMuted() : hexSfxState.muted) return;
  try {
    hexSfxState.ctx = hexSfxState.ctx || new (window.AudioContext || window.webkitAudioContext)();
    const ctx = hexSfxState.ctx;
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
    if (kind === "buzz") { tone(185, 0.5, "sawtooth", 0.035, 0, 165); tone(247, 0.5, "sawtooth", 0.025, 0.05, 220); }
    else if (kind === "drip") { tone(880, 0.16, "sine", 0.14, 0, 320); tone(1320, 0.12, "sine", 0.07, 0.07, 520); }
    else if (kind === "click") { tone(1900, 0.045, "square", 0.05); }
    else if (kind === "lock") { tone(320, 0.09, "square", 0.10); tone(1180, 0.16, "triangle", 0.14, 0.07); tone(1560, 0.22, "sine", 0.10, 0.14); }
    else if (kind === "wrong") { tone(140, 0.32, "sawtooth", 0.09, 0, 92); }
    else if (kind === "smoke") { tone(520, 0.4, "sine", 0.05, 0, 240); }
    else if (kind === "door") { tone(196, 0.7, "triangle", 0.14, 0, 392); tone(587, 0.6, "sine", 0.10, 0.18); tone(880, 0.7, "sine", 0.09, 0.34); }
  } catch (e) { /* audio is decoration, never break the game */ }
}
/* garden.js owns window.__sfx + the shared mute state */
function hexSyncSoundButtons() {
  for (const id of ["hex-sound-btn", "garden-sound-btn", "sound-btn"]) {
    const btn = document.getElementById(id);
    if (!btn) continue;
    btn.innerHTML = id === "garden-sound-btn"
      ? (hexSfxState.muted ? "\u{1F507}" : "\u{1F50A}")
      : (hexSfxState.muted ? "\u{1F507} Muted" : "\u{1F50A} Sound");
    btn.setAttribute("aria-pressed", String(!hexSfxState.muted));
  }
}
function hexToggleMute() {
  if (window.__toggleMute) { window.__toggleMute(); hexSfxState.muted = window.__isMuted(); hexSyncSoundButtons(); return; }
  hexSfxState.muted = !hexSfxState.muted;
  hexSyncSoundButtons();
  if (!hexSfxState.muted) hexSfx("click");
}

const hEls = {
  objective: h$("hex-objective"), toastline: h$("hex-toastline"),
  clock: h$("hex-clock"), wheel: h$("color-wheel"), disc: h$("wheel-disc"),
  drawer: h$("hex-drawer"), drawerText: h$("hex-drawer-text"),
  keypad: h$("hex-keypad"), display: h$("keypad-display"),
  door: h$("hex-door"), victory: h$("hex-victory"),
  movesEl: h$("hex-moves"), hintsEl: h$("hex-hints-count"),
  closeup: h$("hex-closeup"), cuDisplay: h$("cu-display"), cuDisc: h$("cu-disc"),
  cuMarker: h$("cu-marker"), cuNote: h$("cu-keypad-note"),
  chips: [h$("hex-chip-1"), h$("hex-chip-2"), h$("hex-chip-3")],
  doorLocks: [h$("door-lock-1"), h$("door-lock-2"), h$("door-lock-3")],
  cells: [...document.querySelectorAll(".hex-cell")],
  slots: { key: h$("hex-slot-key"), smoker: h$("hex-slot-smoker"), chart: h$("hex-slot-chart") },
  jars: { queen: h$("jar-queen"), worker: h$("jar-worker"), drone: h$("jar-drone") },
  hives: [null, h$("mini-hive-1"), h$("mini-hive-2"), h$("mini-hive-3")],
};

/* generated clues in plain sight: chart, close-ups, smoke sketch, jar fills */
(() => {
  const d = HEX_CODE.split("");
  const counts = `B=${d[0]} · HIVES ${d[1]} · SIDES ${d[2]} · JARS ${d[3]} · LOCKS ${d[4]} · QUEEN ${d[5]}`;
  document.querySelectorAll(".chart-code b, .cu-chart-code b").forEach((el) => {
    el.innerHTML = `B=${d[0]} &middot; HIVES ${d[1]} &middot; SIDES ${d[2]}<br>JARS ${d[3]} &middot; LOCKS ${d[4]} &middot; QUEEN ${d[5]}`;
  });
  document.querySelectorAll(".cu-clue").forEach((el) => {
    if (el.textContent.includes("B=")) el.textContent = counts;
    if (el.textContent.includes("QUEEN")) el.textContent =
      `QUEEN → ${JAR_NEEDS.queen.toUpperCase()} · WORKER → ${JAR_NEEDS.worker.toUpperCase()} · DRONE → ${JAR_NEEDS.drone.toUpperCase()}`;
  });
  const flowers = { red: "RED poppy", orange: "ORANGE marigold", gold: "GOLD marigold",
                    green: "GREEN clover", blue: "BLUE cornflower", purple: "PURPLE lavender" };
  document.querySelectorAll(".bee-chart p, .cu-chart-panel p").forEach((el) => {
    for (const jar of ["queen", "worker", "drone"]) {
      if (el.textContent.trim().startsWith(jar.toUpperCase())) {
        el.innerHTML = `<i class="swatch sw-${JAR_NEEDS[jar]}"></i> ${jar.toUpperCase()} → ${flowers[JAR_NEEDS[jar]]}`;
      }
    }
  });
  for (const jar of ["queen", "worker", "drone"]) {
    const btn = document.getElementById(`cu-jar-${jar}`);
    if (btn) btn.textContent = `${jar.toUpperCase()} → ${JAR_NEEDS[jar].toUpperCase()}`;
    const fill = document.querySelector(`#jar-${jar} .jar-fill`);
    if (fill) fill.className = `jar-fill fill-${JAR_NEEDS[jar]}`;
  }
  const seq = document.querySelector(".smoke-seq");
  if (seq) seq.innerHTML = SMOKE_ORDER.map((n) => `<span>${["I", "II", "III"][n - 1]}</span>`).join(" → ");
  const sketch = document.querySelector(".smoke-sketch");
  if (sketch) sketch.setAttribute("aria-label", `Smoke order sketch: ${SMOKE_ROMAN}`);
})();

function hexSay(text) { hEls.toastline.textContent = text; }
function hexObjective() {
  if (hex.done) return "LEVEL COMPLETE — ESCAPED! The honey house lets you go.";
  if (!hex.lock1) {
    if (hex.selectedJar) return `Lock 1 — turn the wheel until ${JAR_NEEDS[hex.selectedJar].toUpperCase()} reaches the marker for the ${hex.selectedJar} jar.`;
    const left = Object.keys(JAR_NEEDS).filter((j) => !hex.filled[j]).length;
    return `Lock 1 — match each jar to its flower (${3 - left}/3 filled). Pick a jar, then turn the color wheel.`;
  }
  if (!hex.keyHeld) return "Lock 1 open — the bench drawer sprang loose. Take what is inside.";
  if (!hex.keyInserted) return "Lock 2 — select the hex key, then wake the honeycomb keypad.";
  if (!hex.lock2) return "Lock 2 — the comb counts, left to right. Six digits on the honeycomb pad.";
  if (!hex.smokerHeld) return "Lock 2 open — take the smoker from the keypad cabinet.";
  if (!hex.lock3) return `Lock 3 — select the smoker and calm the hives in the sketched order: ${SMOKE_ROMAN}.`;
  return "All three locks open. Push the honey-house door.";
}
function hexRender() {
  hEls.objective.textContent = hexObjective();
  const locks = [hex.lock1, hex.lock2, hex.lock3];
  locks.forEach((open, i) => {
    hEls.chips[i].classList.toggle("open", open);
    hEls.doorLocks[i].classList.toggle("open", open);
  });
  const filledCells = locks.filter(Boolean).length * 2;
  hEls.cells.forEach((cell, i) => cell.classList.toggle("filled", i < filledCells));
  hEls.disc.style.transform = `rotate(${hex.wheel * 60}deg)`;
  for (const [name, jar] of Object.entries(hEls.jars)) {
    jar.classList.toggle("filled", hex.filled[name]);
    jar.classList.toggle("selected", hex.selectedJar === name && !hex.filled[name]);
  }
  hEls.drawer.classList.toggle("open", hex.lock1);
  hEls.drawer.classList.toggle("take-hint", hex.lock1 && !hex.keyHeld);
  hEls.keypad.classList.toggle("take-hint", hex.lock2 && !hex.smokerHeld);
  hEls.drawerText.textContent = hex.keyHeld ? "DRAWER · EMPTY" : hex.lock1 ? "DRAWER · OPEN — TAKE THE HEX KEY" : "DRAWER · LOCKED";
  hEls.keypad.classList.toggle("dark", !hex.keyInserted && !hex.lock2);
  [...hEls.display.children].forEach((cell, i) => {
    cell.textContent = hex.lock2 ? HEX_CODE[i] : (hex.code[i] || "");
    cell.classList.toggle("on", hex.lock2 || i < hex.code.length);
  });
  hEls.slots.key.disabled = !hex.keyHeld;
  hEls.slots.smoker.disabled = !hex.smokerHeld;
  hEls.slots.key.classList.toggle("held", hex.keyHeld);
  hEls.slots.smoker.classList.toggle("held", hex.smokerHeld);
  hEls.slots.chart.classList.toggle("held", true);
  hEls.slots.key.classList.toggle("selected", hex.selectedItem === "key");
  hEls.slots.smoker.classList.toggle("selected", hex.selectedItem === "smoker");
  hEls.door.classList.toggle("open", hex.doorOpen);
  document.body.dataset.currentLock = !hex.lock1 ? "1" : !hex.lock2 ? "2" : !hex.lock3 ? "3" : "0";
  const openCount = locks.filter(Boolean).length;
  document.body.dataset.mood = openCount === 0 ? "curious" : openCount < 3 ? "focused" : "smile";
  hEls.movesEl.textContent = String(hex.moves);
  hEls.hintsEl.textContent = String(hex.hints);
  /* v8 close-ups mirror the room state */
  [...hEls.cuDisplay.children].forEach((cell, i) => {
    cell.textContent = hex.lock2 ? HEX_CODE[i] : (hex.code[i] || "");
    cell.classList.toggle("on", hex.lock2 || i < hex.code.length);
  });
  hEls.cuDisc.style.transform = `rotate(${hex.wheel * 60}deg)`;
  hEls.cuMarker.textContent = hex.lock1
    ? "All three jars glow — Lock 1 is open."
    : `Marker: ${WHEEL_COLORS[hex.wheel % 6].toUpperCase()}${hex.selectedJar ? ` · ${hex.selectedJar} jar waits for ${JAR_NEEDS[hex.selectedJar].toUpperCase()}` : " · pick a jar below, then turn"}`;
  for (const name of Object.keys(JAR_NEEDS)) {
    const chip = h$(`cu-jar-${name}`);
    chip.classList.toggle("filled", hex.filled[name]);
    chip.classList.toggle("selected", hex.selectedJar === name && !hex.filled[name]);
    chip.textContent = `${name.toUpperCase()} → ${JAR_NEEDS[name].toUpperCase()}${hex.filled[name] ? " ✓" : ""}`;
  }
  hEls.cuNote.textContent = hex.lock2
    ? (hex.smokerHeld ? "Lock 2 is open — the smoker is yours." : "Lock 2 is open — close this and take the smoker from the cabinet.")
    : hex.keyInserted ? "Six cells, six counts — read the comb left to right."
    : hex.keyHeld ? "Select the hex key, then press any key to wake the pad."
    : "The pad is dark. It wants a six-sided key from the bench drawer.";
}
function hexMove() { hex.moves += 1; hexRender(); }

/* ---- lock 1: color wheel + jars ---- */
for (const [name, jar] of Object.entries(hEls.jars)) {
  jar.addEventListener("click", () => {
    if (hex.done || hex.filled[name]) {
      if (hex.filled[name]) hexSay(`The ${name} jar glows ${JAR_NEEDS[name]}. One flower, one bee, one lock tooth.`);
      return;
    }
    hex.selectedJar = name;
    hexMove();
    hexSay(`The ${name} jar waits for ${JAR_NEEDS[name]}. Turn the wheel — marker at the top.`);
    checkJar();
  });
}
function checkJar() {
  const name = hex.selectedJar;
  if (!name || hex.filled[name]) return;
  if (WHEEL_COLORS[hex.wheel % 6] !== JAR_NEEDS[name]) return;
  hex.filled[name] = true;
  hex.selectedJar = null;
  const count = Object.values(hex.filled).filter(Boolean).length;
  if (count === 3) {
    hex.lock1 = true; hexSfx("lock");
    hexSay("Red, orange, purple — the bench drawer springs open. Lock 1 lets go.");
  } else {
    hexSfx("drip"); hexSay(`The ${name} jar fills and glows ${JAR_NEEDS[name]}. ${count} of 3 jars matched.`);
  }
  hexRender();
}
function turnWheel() {
  if (hex.done || hex.lock1) return;
  hex.wheel = (hex.wheel + 1) % 6; hexSfx("click");
  hexMove();
  hexSay(`The wheel turns. ${WHEEL_COLORS[hex.wheel % 6].toUpperCase()} at the marker.`);
  checkJar();
}
hEls.wheel.addEventListener("click", turnWheel);
hEls.drawer.addEventListener("click", () => {
  if (hex.done) return;
  hexMove();
  if (!hex.lock1) { hexSay("The drawer is locked fast. Three jars, three flowers — that is the key."); return; }
  if (hex.keyHeld) { hexSay("Empty, but for a smell of beeswax and cedar."); return; }
  hex.keyHeld = true; hexSfx("click");
  hex.selectedItem = "key";
  hexSay("Taken: a heavy hex key, six sides, warm from the drawer.");
  hexRender();
});

/* ---- lock 2: honeycomb keypad ---- */
const keypadGrid = h$("keypad-grid");
for (const label of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"]) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = label;
  btn.dataset.key = label;
  if (label === "C" || label === "⌫") btn.className = "key-clear";
  btn.setAttribute("aria-label", `Keypad ${label}`);
  btn.addEventListener("click", () => pressKey(label));
  keypadGrid.appendChild(btn);
}
function pressKey(label) {
  if (hex.done || hex.lock2) return;
  hexMove();
  if (!hex.keyInserted) {
    if (hex.keyHeld && hex.selectedItem === "key") {
      hex.keyInserted = true;
      hex.selectedItem = null;
      hexSay("The hex key turns. The honeycomb pad wakes, six cells glowing.");
      hexRender();
    } else {
      hexSay(hex.keyHeld ? "Select the hex key first, then wake the pad." : "The honeycomb pad is dark. It wants a six-sided key.");
    }
    return;
  }
  if (label === "C") { hex.code = ""; hexSay("The comb forgets. Six fresh cells."); hexRender(); return; }
  if (label === "⌫") { hex.code = hex.code.slice(0, -1); hexRender(); return; }
  if (hex.code.length >= 6) return;
  hex.code += label;
  if (hex.code.length === 6) {
    if (hex.code === HEX_CODE) {
      hex.lock2 = true; hexSfx("lock");
      hexSay("2-3-6-3-3-1. The cabinet under the pad clicks open. Lock 2 lets go.");
    } else {
      hEls.keypad.classList.remove("wrong");
      void hEls.keypad.offsetWidth;
      hEls.keypad.classList.add("wrong"); hexSfx("wrong");
      hexSay("The comb buzzes, annoyed. B, hives, sides, jars, locks, queen — count again.");
      hex.code = "";
    }
  } else {
    hexSay(`Cell ${hex.code.length} of 6 glows.`);
  }
  hexRender();
}
hEls.keypad.addEventListener("click", (e) => {
  if (e.target.closest("button")) return;
  pressKey("C"); // clicking the pad body wakes it / clears, never dead-ends
  if (hex.keyInserted && !hex.lock2) hexSay("Six cells, six counts. The chart reads left to right.");
});

/* ---- lock 3: smoke order ---- */
for (let n = 1; n <= 3; n += 1) {
  hEls.hives[n].addEventListener("click", () => {
    if (hex.done || hex.lock3) return;
    hexMove();
    if (!hex.smokerHeld) { hexSay("The bees stir. Bare hands will not calm them — you need smoke."); return; }
    if (hex.selectedItem !== "smoker") { hexSay("Select the smoker first, then puff each hive in order."); return; }
    if (SMOKE_ORDER[hex.smokeStep] === n) {
      hex.smokeStep += 1;
      hEls.hives[n].classList.add("calm"); hexSfx("smoke");
      if (hex.smokeStep === 3) {
        hex.lock3 = true; hexSfx("lock");
        hex.selectedItem = null;
        hexSay(`${SMOKE_ROMAN} — the hum softens to a purr. Lock 3 lets go. The door is free.`);
      } else {
        hexSay(`Hive ${["I", "II", "III"][n - 1]} calms under the smoke. ${hex.smokeStep} of 3.`);
      }
    } else {
      hex.smokeStep = 0;
      [1, 2, 3].forEach((k) => hEls.hives[k].classList.remove("calm"));
      const row = document.querySelector(".hex-hives");
      row.classList.remove("wrong");
      void row.offsetWidth;
      row.classList.add("wrong"); hexSfx("buzz");
      hexSay(`Wrong hive — the bees boil up and the pattern resets. The sketch: ${SMOKE_ROMAN}.`);
    }
    hexRender();
  });
}

/* ---- inventory, clues, chrome ---- */
hEls.slots.key.addEventListener("click", () => {
  hex.selectedItem = hex.selectedItem === "key" ? null : "key";
  hexSay(hex.selectedItem ? "Selected: hex key. Now click the honeycomb pad." : "Put away.");
  hexRender();
});
hEls.slots.smoker.addEventListener("click", () => {
  hex.selectedItem = hex.selectedItem === "smoker" ? null : "smoker";
  hexSay(hex.selectedItem ? "Selected: smoker. Calm the hives II, I, III." : "Put away.");
  hexRender();
});
hEls.slots.chart.addEventListener("click", () => {
  hexSay("Bee chart: queen→red, worker→orange, drone→purple. The comb counts B=2, hives 3, sides 6, jars 3, locks 3, queen 1.");
  openCloseup("chart");
});
h$("hive-big").addEventListener("click", () => {
  hexMove();
  hexSay("Behind glass, ten thousand bees write in hexagons. Three small hives wait by the door.");
});
h$("hex-candle").addEventListener("click", () => {
  hexMove();
  hexSay("A beeswax candle, stamped with a deep letter B. B is the second letter — B=2.");
});
h$("hex-hint").addEventListener("click", () => {
  hex.hints += 1;
  hexMove();
  if (!hex.lock1) hexSay("Hint: pick a jar, then click the wheel until its flower color reaches the top marker.");
  else if (!hex.keyHeld) hexSay("Hint: the bench drawer is open now.");
  else if (!hex.keyInserted) hexSay("Hint: select the hex key, then click any honeycomb key.");
  else if (!hex.lock2) hexSay("Hint: B=2, hives 3, sides 6, jars 3, locks 3, queen 1 — read left to right.");
  else if (!hex.smokerHeld) hexSay("Hint: click the keypad cabinet to take the smoker.");
  else if (!hex.lock3) hexSay("Hint: select the smoker, puff hive II, then I, then III.");
  else hexSay("Hint: push the door.");
});
/* hex-restart wired in garden.js: reset to level 1, keep mode */
/* smoker pickup: clicking the keypad after lock 2 */
hEls.keypad.addEventListener("dblclick", () => {});
document.addEventListener("click", (e) => {
  if (hex.lock2 && !hex.smokerHeld && e.target.closest("#hex-keypad")) {
    hex.smokerHeld = true;
    hex.selectedItem = "smoker";
    hexSay("Taken: the smoker, still warm. The bees are waiting for their pattern.");
    hexRender();
  }
}, true);

hEls.door.addEventListener("click", () => {
  if (hex.done) return;
  hexMove();
  const open = [hex.lock1, hex.lock2, hex.lock3].filter(Boolean).length;
  if (open < 3) { hexSay(`The door holds fast — ${3 - open} lock${open === 2 ? "" : "s"} still shut.`); return; }
  hex.doorOpen = true; hexSfx("door");
  hex.done = true;
  hex.finishedSecs = Math.floor((Date.now() - hex.startedAt) / 1000);
  hexSay("LEVEL COMPLETE — the honey-house door swings wide. Beyond it, a clockmaker's workshop at midnight.");
  hexRender();
  /* v8: statistics card replaces the auto-jump; the player chooses when to enter level 3 */
  setTimeout(showVictory, 650);
});
function showVictory() {
  const secs = hex.finishedSecs || 0;
  h$("victory-time").textContent = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
  h$("victory-moves").textContent = String(hex.moves);
  h$("victory-hints").textContent = String(hex.hints);
  hEls.objective.style.visibility = "hidden"; // card carries the message now
  hEls.victory.hidden = false;
  h$("hex-continue").focus();
}
h$("hex-continue").addEventListener("click", enterLevel3);
function enterLevel3() {
  hEls.victory.hidden = true;
  closeCloseup();
  document.body.classList.remove("level-2");
  document.body.classList.add("level-3");
  if (window.__level3Start) window.__level3Start();
  const toast = h$("toast");
  toast.textContent = "LEVEL 3 — The Clockmaker's Midnight. Three more locks.";
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3600);
}

setInterval(() => {
  if (!document.body.classList.contains("level-2")) return;
  const secs = Math.floor((Date.now() - hex.startedAt) / 1000);
  hEls.clock.textContent = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
}, 500);

/* Christmas/Classic switch — shared with level 2 via body.christmas */
(function buildLights() {
  const svg = document.querySelector(".hex-lights-top");
  if (!svg) return;
  const colors = ["b-red", "b-gold", "b-green", "b-blue"];
  for (let i = 0; i < 25; i += 1) {
    const x = 26 + i * 51;
    const y = 16 + Math.abs(Math.sin(i * 1.05)) * 26;
    const halo = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    halo.setAttribute("cx", x); halo.setAttribute("cy", y + 7); halo.setAttribute("r", 17);
    halo.setAttribute("class", `bulb-halo ${colors[i % 4]}`);
    svg.appendChild(halo);
    const sock = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    sock.setAttribute("x", x - 3.5); sock.setAttribute("y", y - 6);
    sock.setAttribute("width", 7); sock.setAttribute("height", 8); sock.setAttribute("rx", 2);
    sock.setAttribute("fill", "#123524");
    svg.appendChild(sock);
    const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    c.setAttribute("cx", x); c.setAttribute("cy", y + 7); c.setAttribute("r", 8);
    c.setAttribute("class", `bulb ${colors[i % 4]}`);
    c.style.animationDelay = `${(i % 5) * 0.34}s`;
    svg.appendChild(c);
  }
})();
function hexSyncModeButtons() {
  const on = document.body.classList.contains("christmas");
  for (const id of ["hex-mode-btn", "garden-mode-btn", "mode-btn"]) {
    const btn = h$(id);
    if (!btn) continue;
    btn.innerHTML = on ? "\u{1F384} Christmas" : "\u{1F319} Classic";
    btn.setAttribute("aria-pressed", String(on));
  }
}
h$("hex-mode-btn").addEventListener("click", () => {
  document.body.classList.toggle("christmas");
  hexSyncModeButtons();
  hexSay(document.body.classList.contains("christmas")
    ? "Merry Hexmas — the honey house dresses for Christmas."
    : "Back to the classic honey house.");
});
hexSyncModeButtons();


h$("hex-sound-btn").addEventListener("click", hexToggleMute);
const hexL3SoundBtn = h$("sound-btn");
if (hexL3SoundBtn) hexL3SoundBtn.addEventListener("click", hexToggleMute);
hexSyncSoundButtons();

/* ---- v8: lock close-ups (magnifier badges; hotspot bodies keep play behaviour) ---- */
function openCloseup(name) {
  for (const panel of ["keypad", "wheel", "chart"]) h$(`cu-${panel}`).hidden = panel !== name;
  hEls.closeup.hidden = false;
  hexRender();
  h$("cu-close").focus();
}
function closeCloseup() { hEls.closeup.hidden = true; }
h$("zoom-keypad").addEventListener("click", () => openCloseup("keypad"));
h$("zoom-wheel").addEventListener("click", () => openCloseup("wheel"));
h$("zoom-chart").addEventListener("click", () => openCloseup("chart"));
h$("hex-chart").addEventListener("click", () => openCloseup("chart"));
h$("hex-chart").addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openCloseup("chart"); }
});
h$("cu-close").addEventListener("click", closeCloseup);
h$("cu-backdrop").addEventListener("click", closeCloseup);
h$("cu-wheel-btn").addEventListener("click", turnWheel);
for (const name of Object.keys(JAR_NEEDS)) {
  h$(`cu-jar-${name}`).addEventListener("click", () => hEls.jars[name].click());
}
const cuGrid = h$("cu-keypad-grid");
for (const label of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"]) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = label;
  btn.dataset.key = label;
  if (label === "C" || label === "⌫") btn.className = "key-clear";
  btn.setAttribute("aria-label", `Close-up keypad ${label}`);
  btn.addEventListener("click", () => pressKey(label));
  cuGrid.appendChild(btn);
}

/* ---- keyboard: digits enter code, H hint, M mute, arrows pick hotspot ---- */
document.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const inL1 = document.body.classList.contains("level-2");
  if (e.key === "Escape" && inL1 && !hEls.closeup.hidden) { closeCloseup(); return; }
  if (e.key === "m" || e.key === "M") { hexToggleMute(); return; }
  if (e.key === "h" || e.key === "H") {
    (inL1 ? h$("hex-hint") : h$("hint-btn")).click();
    return;
  }
  if (inL1 && /^[0-9]$/.test(e.key)) { pressKey(e.key); return; }
  if (inL1 && e.key === "Backspace") { pressKey("⌫"); return; }
  if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "ArrowDown" || e.key === "ArrowUp") {
    const scope = inL1 ? "#hex-room button, #hex-top button, #hex-bottom button"
                       : "#room button, #topbar button, #bottombar button";
    const items = [...document.querySelectorAll(scope)].filter((el) => !el.disabled && el.offsetParent !== null);
    if (!items.length) return;
    e.preventDefault();
    const idx = items.indexOf(document.activeElement);
    const step = (e.key === "ArrowRight" || e.key === "ArrowDown") ? 1 : -1;
    items[(idx + step + items.length) % items.length].focus();
  }
});


/* ---- v6.1 visual dressing: real hexagon comb + drawn bees (no game logic) ---- */
(function buildCombAndBees() {
  const NS = "http://www.w3.org/2000/svg";
  const honey = ["#f7c948", "#f4c430", "#eaa81c", "#ffd94d", "#d99a10", "#f2b705"];
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  function combSVG(cols, rows, r) {
    const w = Math.sqrt(3) * r, svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", `0 0 ${cols * w + w / 2} ${(rows - 1) * 1.5 * r + 2 * r}`);
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    svg.setAttribute("class", "comb-svg");
    svg.setAttribute("aria-hidden", "true");
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const cx = w / 2 + col * w + (row % 2 ? w / 2 : 0);
        const cy = r + row * 1.5 * r;
        const pts = [];
        for (let k = 0; k < 6; k += 1) {
          const a = Math.PI / 180 * (60 * k - 90);
          pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
        }
        const cell = document.createElementNS(NS, "polygon");
        const roll = rnd();
        cell.setAttribute("points", pts.join(" "));
        cell.setAttribute("fill", roll < 0.16 ? "#f7e3a1" : roll < 0.24 ? "#9a6a14" : honey[Math.floor(rnd() * honey.length)]);
        cell.setAttribute("fill-opacity", (0.78 + rnd() * 0.22).toFixed(2));
        cell.setAttribute("stroke", "#6e4514");
        cell.setAttribute("stroke-width", "1.6");
        svg.appendChild(cell);
        if (roll >= 0.24 && rnd() < 0.5) { // glossy honey highlight
          const hi = document.createElementNS(NS, "polygon");
          hi.setAttribute("points", pts.map((pt) => {
            const [x, y] = pt.split(",").map(Number);
            return `${(cx + (x - cx) * 0.55).toFixed(1)},${(cy + (y - cy) * 0.55 - r * 0.12).toFixed(1)}`;
          }).join(" "));
          hi.setAttribute("fill", "rgba(255,248,220,.38)");
          svg.appendChild(hi);
        }
      }
    }
    return svg;
  }
  const big = document.querySelector(".hive-comb");
  if (big) big.appendChild(combSVG(7, 11, 26));
  document.querySelectorAll(".mini-hive-body").forEach((el) => el.appendChild(combSVG(4, 5, 20)));

  let beeN = 0;
  document.querySelectorAll(".bee").forEach((el) => {
    beeN += 1;
    el.innerHTML =
      `<svg viewBox="0 0 44 32" aria-hidden="true">` +
      `<defs><clipPath id="beeclip${beeN}"><ellipse cx="20" cy="19" rx="14" ry="9.5"/></clipPath></defs>` +
      `<ellipse cx="17" cy="8" rx="10" ry="5" fill="rgba(255,248,220,.8)" stroke="rgba(185,127,22,.5)" transform="rotate(-28 17 8)"/>` +
      `<ellipse cx="27" cy="7" rx="9" ry="4.6" fill="rgba(255,248,220,.65)" stroke="rgba(185,127,22,.45)" transform="rotate(24 27 7)"/>` +
      `<path d="M5,19 L0,16 L5,23 Z" fill="#1a0f08"/>` +
      `<ellipse cx="20" cy="19" rx="14" ry="9.5" fill="#f4c430"/>` +
      `<g clip-path="url(#beeclip${beeN})" fill="#1a0f08">` +
      `<rect x="11" y="8" width="5" height="22" transform="rotate(6 13 19)"/>` +
      `<rect x="20" y="8" width="5.5" height="22" transform="rotate(6 22 19)"/>` +
      `<rect x="29" y="8" width="4.5" height="22" transform="rotate(6 31 19)"/></g>` +
      `<ellipse cx="20" cy="19" rx="14" ry="9.5" fill="none" stroke="#7a4e0a" stroke-width="1.4"/>` +
      `<circle cx="36" cy="17" r="5.6" fill="#2a1a08"/>` +
      `<circle cx="38" cy="15.4" r="1.5" fill="#fff8dc"/>` +
      `<path d="M38,12 C40,7 43,5 44,5 M35,11.5 C35,6.5 37,3.5 38.5,2" fill="none" stroke="#2a1a08" stroke-width="1.6" stroke-linecap="round"/>` +
      `</svg>`;
  });
})();

hexRender();

/* Screenshot poses: ?state=hex1|hex2|hex3|level2 — reached by real clicks. */
(function hexPose() {
  const pose = new URLSearchParams(window.location.search).get("state");
  if (!pose || !pose.startsWith("hex") && pose !== "level3") return;
  document.body.classList.remove("level-1");
  document.body.classList.add(pose === "level3" ? "level-3" : "level-2");
  const poseSecs = { hex1: 167, hex2: 252, hex3: 338, hexwin: 401, level3: 401 }[pose] || 0;
  hex.startedAt = Date.now() - poseSecs * 1000;
  hEls.clock.textContent = `${String(Math.floor(poseSecs / 60)).padStart(2, "0")}:${String(poseSecs % 60).padStart(2, "0")}`;
  const turnTo = (color) => {
    let guard = 0;
    while (WHEEL_COLORS[hex.wheel % 6] !== color && guard++ < 8) hEls.wheel.click();
  };
  const fillJar = (name) => { hEls.jars[name].click(); turnTo(JAR_NEEDS[name]); };
  fillJar("queen");
  if (pose === "hex1") { document.body.classList.remove("christmas"); hexSyncModeButtons(); hEls.jars.drone.click(); hEls.wheel.click(); return; }
  fillJar("worker"); fillJar("drone");
  hEls.drawer.click();
  pressKey("1"); // wake pad with selected key
  if (pose === "hex2") { pressKey("2"); pressKey("3"); pressKey("6"); openCloseup("keypad"); return; }
  for (const d of HEX_CODE) pressKey(d);
  hEls.keypad.click(); // take smoker (capture listener)
  hEls.hives[2].click();
  if (pose === "hex3") { document.body.classList.remove("christmas"); hexSyncModeButtons(); return; }
  hEls.hives[1].click(); hEls.hives[3].click();
  if (pose === "hexwin") { hEls.door.click(); return; } // victory statistics card over the open door
  hEls.door.click();
  // level3 pose: skip the victory card, pose clockmaker mid-game by real clicks
  hex.done = true;
  hEls.victory.hidden = true;
  if (window.__level3Start) window.__level3Start();
  const wheels = document.querySelectorAll(".digit-wheel");
  [[0, 1], [1, 1], [2, 4], [3, 7]].forEach(([i, n]) => {
    for (let k = 0; k < n; k += 1) wheels[i].querySelector("button").click();
  });
  h$("drawer").click();
  h$("candle").click();
  h$("padlock").click();
  try { state.startedAt = Date.now() - poseSecs * 1000; } catch (e) { /* timer pose only */ }
})();

window.__hexStart = () => { hex.startedAt = Date.now(); hexRender(); };
