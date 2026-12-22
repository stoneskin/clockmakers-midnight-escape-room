"use strict";
/* The Clockmaker's Midnight — puzzle state machine.
   Chain: clock + notebook -> dial code 1147 -> drawer -> brass key
          -> candle wax on the dry key -> padlock -> portrait -> door gear
          -> seat gear, turn marker tooth to XII -> door. */

const CODE = [1, 1, 4, 7]; // tower clock stopped at 11:47, hour first

const state = {
  digits: [0, 0, 0, 0],
  dialSolved: false,
  keyHeld: false,
  keyOiled: false,
  padlockOpen: false,
  portraitSlid: false,
  gearHeld: false,
  gearSeated: false,
  gearTurns: 0,
  gearIn: false,
  escaped: false,
  selected: null, // "key" | "gear" | "note" | null
  moves: 0,
  startedAt: Date.now(),
  finishedMs: null,
};

const $ = (id) => document.getElementById(id);
const els = {
  objective: $("objective"), toast: $("toast"), moves: $("moves"),
  elapsed: $("clock-elapsed"), lockCount: $("lock-count"),
  drawer: $("drawer"), padlock: $("padlock"), chain: $("chain"),
  dialPlate: $("dial-plate"), dialDigits: $("dial-digits"),
  keyholePlate: $("keyhole-plate"), portrait: $("portrait"),
  niche: $("wall-niche"), doorArch: document.querySelector(".door-arch"),
  banner: $("escaped-banner"), escapedLine: $("escaped-line"),
  modal: $("notebook-modal"),
  pips: { dial: $("pip-dial"), padlock: $("pip-padlock"), keyhole: $("pip-keyhole") },
  slots: { key: $("slot-key"), gear: $("slot-gear"), note: $("slot-note") },
};

let toastTimer = null;
function toast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove("show"), 3400);
}

function objective() {
  if (state.escaped) return "You are out. The clock can stop for someone else now.";
  if (!state.dialSolved) return "Lock 1 — the dial remembers when the tower clock stopped.";
  if (!state.keyHeld) return "The drawer clicked open. Take what sleeps where the clockmaker writes.";
  if (!state.keyOiled) return "The brass key is dry and stiff. The notebook says how to wake it.";
  if (!state.padlockOpen) return "Lock 2 — select the waxed brass key, then try it on the padlock.";
  if (!state.gearHeld) return "Behind the portrait sleeps the spare heart of the door.";
  if (!state.gearSeated) return "Lock 3 — give the gear back to the iron plate.";
  if (!state.gearIn) return "Lock 3 — turn the seated gear until its marker tooth points to XII.";
  return "All three locks are open. Push the door.";
}

function locksOpen() {
  return [state.dialSolved, state.padlockOpen, state.gearIn].filter(Boolean).length;
}

function render() {
  els.objective.textContent = objective();
  els.moves.textContent = String(state.moves);
  els.lockCount.textContent = `${locksOpen()} / 3 locks`;
  els.pips.dial.classList.toggle("open", state.dialSolved);
  els.pips.padlock.classList.toggle("open", state.padlockOpen);
  els.pips.keyhole.classList.toggle("open", state.gearIn);
  for (const [name, slot] of Object.entries(els.slots)) {
    const held = name === "key" ? state.keyHeld
      : name === "gear" ? state.gearHeld
      : true; // notebook is always at hand once seen; slot enables after reading
    slot.disabled = name === "note" ? !state.noteRead : !held;
    slot.classList.toggle("held", name === "note" ? Boolean(state.noteRead) : held);
    slot.classList.toggle("selected", state.selected === name);
  }
  document.querySelectorAll(".digit-face").forEach((face, i) => {
    face.textContent = String(state.digits[i]);
  });
}

function move() { state.moves += 1; render(); }

/* ---- combination dial ---- */
function buildDial() {
  CODE.forEach((_, i) => {
    const wheel = document.createElement("div");
    wheel.className = "digit-wheel";
    const up = document.createElement("button");
    up.type = "button"; up.textContent = "▲";
    up.setAttribute("aria-label", `Digit ${i + 1} up`);
    const face = document.createElement("span");
    face.className = "digit-face"; face.textContent = "0";
    const down = document.createElement("button");
    down.type = "button"; down.textContent = "▼";
    down.setAttribute("aria-label", `Digit ${i + 1} down`);
    up.addEventListener("click", () => turnDigit(i, 1));
    down.addEventListener("click", () => turnDigit(i, -1));
    wheel.append(up, face, down);
    els.dialDigits.appendChild(wheel);
  });
}

let dialFeedbackTimer = null;
function turnDigit(i, delta) {
  if (state.dialSolved || state.escaped) return;
  state.digits[i] = (state.digits[i] + delta + 10) % 10;
  move();
  clearTimeout(dialFeedbackTimer);
  if (!state.digits.every((d, j) => d === CODE[j])) {
    // Wrong-code feedback: a shake now, a hint once the player pauses.
    els.dialPlate.classList.remove("wrong");
    void els.dialPlate.offsetWidth;
    els.dialPlate.classList.add("wrong");
    dialFeedbackTimer = setTimeout(() => {
      if (!state.dialSolved && state.digits.some((d) => d !== 0)) {
        toast("The dial turns, but nothing clicks. When did the tower clock stop?");
      }
    }, 1100);
  }
  if (state.digits.every((d, j) => d === CODE[j])) {
    state.dialSolved = true; if (window.__sfx) window.__sfx("lock");
    els.dialPlate.classList.add("solved");
    els.drawer.classList.add("open");
    toast("Click — 11:47. Somewhere left, a drawer springs open.");
    render();
  }
}

/* ---- inventory selection ---- */
for (const [name, slot] of Object.entries(els.slots)) {
  slot.addEventListener("click", () => {
    if (name === "note") { openNotebook(); return; }
    state.selected = state.selected === name ? null : name;
    toast(state.selected ? `Selected: ${name === "key" ? "brass key" : "door gear"}. Now click where it belongs.` : "Put away.");
    render();
  });
}

/* ---- hotspots ---- */
function openNotebook() {
  state.noteRead = true;
  els.modal.hidden = false;
  render();
}
$("notebook").addEventListener("click", () => { move(); openNotebook(); });
$("notebook-close").addEventListener("click", () => { els.modal.hidden = true; });
els.modal.addEventListener("click", (e) => { if (e.target === els.modal) els.modal.hidden = true; });

$("wall-clock").addEventListener("click", () => {
  move();
  toast("The tower clock stopped at 11:47. Its hands have not moved since.");
});

els.drawer.addEventListener("click", () => {
  move();
  if (!state.dialSolved) { toast("Locked fast. Something else in the room must release it."); return; }
  if (state.keyHeld) { toast("Empty now, but for a smell of cedar and machine oil."); return; }
  state.keyHeld = true;
  state.selected = "key";
  els.drawer.classList.add("key-taken");
  toast("Taken: a heavy brass key, dry and stiff from sleeping so long.");
  render();
});

$("candle").addEventListener("click", () => {
  move();
  if (!state.keyHeld) { toast("Warm wax pools under the flame. Useful, for something dry."); return; }
  if (state.keyOiled) { toast("The key already gleams with wax."); return; }
  if (state.selected !== "key") { toast("Select the brass key first, then dip it in the warm wax."); return; }
  state.keyOiled = true;
  toast("You dip the key's teeth in warm wax. Now it will turn.");
  render();
});

els.padlock.addEventListener("click", () => {
  if (state.padlockOpen) return;
  move();
  if (!state.keyHeld) { toast("A brass padlock, chained across the door. It wants its key."); return; }
  if (state.selected !== "key") { toast("Select the brass key in your inventory first."); return; }
  if (!state.keyOiled) { toast("The dry key grinds and will not turn. Wake it with warm candle wax."); return; }
  state.padlockOpen = true; if (window.__sfx) window.__sfx("lock");
  state.selected = null;
  els.padlock.classList.add("open");
  els.chain.classList.add("fallen");
  toast("The padlock snaps open and the chain slithers to the floor.");
  render();
});

els.portrait.addEventListener("click", () => {
  move();
  if (!state.padlockOpen) {
    toast("The portrait will not budge while the chain still holds the room shut.");
    return;
  }
  if (!state.portraitSlid) {
    state.portraitSlid = true;
    els.portrait.classList.add("slid");
    toast("The portrait slides aside on hidden runners…");
    render();
    return;
  }
  if (!state.gearHeld) takeGear();
});

els.niche.addEventListener("click", () => { if (state.portraitSlid && !state.gearHeld) { move(); takeGear(); } });

function takeGear() {
  state.gearHeld = true;
  state.selected = "gear";
  els.niche.classList.add("gear-taken");
  toast("Taken: the door's spare heart — a brass gear, teeth unworn.");
  render();
}

const GEAR_TARGET_TURNS = 3; // marker tooth starts pointing right; 3 clicks bring it to XII
els.keyholePlate.addEventListener("click", () => {
  move();
  if (state.gearIn) { toast("The gear turns, patient as a heartbeat. The plate has let go."); return; }
  if (!state.gearHeld) { toast("An iron plate with an empty gear socket. Something round is missing."); return; }
  if (!state.gearSeated) {
    if (state.selected !== "gear") { toast("Select the door gear in your inventory first."); return; }
    state.gearSeated = true;
    state.selected = null;
    els.keyholePlate.classList.add("gear-seated");
    $("socket-gear").style.transform = "rotate(90deg)";
    toast("The gear seats with a deep clunk, marker tooth pointing right. Turn it to XII.");
    render();
    return;
  }
  state.gearTurns += 1;
  $("socket-gear").style.transform = `rotate(${90 + state.gearTurns * 90}deg)`;
  if (state.gearTurns % 4 === GEAR_TARGET_TURNS) {
    state.gearIn = true; if (window.__sfx) window.__sfx("lock");
    els.keyholePlate.classList.add("gear-in", "released");
    toast("Click — marker tooth to XII. The plate lets go. Three locks, all open.");
  } else {
    toast(`Click. The marker tooth points ${["right", "down", "left", "up"][state.gearTurns % 4]} — not XII yet.`);
  }
  render();
});

$("door").addEventListener("click", () => {
  move();
  if (state.escaped) return;
  if (locksOpen() < 3) {
    toast(`The door holds fast — ${3 - locksOpen()} lock${locksOpen() === 2 ? "" : "s"} still shut.`);
    return;
  }
  state.escaped = true; if (window.__sfx) window.__sfx("door");
  state.finishedMs = Date.now() - state.startedAt;
  els.doorArch.classList.add("escaped");
  els.escapedLine.textContent =
    `Out in ${state.moves} moves. The door swings into the cold, clean night.`;
  setTimeout(() => { els.banner.hidden = false; }, 900);
  render();
});

/* ---- Christmas / Classic look toggle (visual only, no game state) ---- */
$("mode-btn").addEventListener("click", () => {
  const on = document.body.classList.toggle("christmas");
  for (const id of ["mode-btn", "garden-mode-btn", "hex-mode-btn"]) {
    const btn = $(id);
    if (!btn) continue;
    btn.innerHTML = on ? "\u{1F384} Christmas" : "\u{1F319} Classic";
    btn.setAttribute("aria-pressed", String(on));
  }
  toast(on ? "Merry Midnight — the workshop dresses for Christmas." : "Back to the classic midnight workshop.");
});

/* ---- chrome ---- */
$("hint-btn").addEventListener("click", () => {
  move();
  if (!state.dialSolved) toast("Hint: read the notebook, then look at the tower clock. Hour first, then minute.");
  else if (!state.keyHeld) toast("Hint: the desk drawer is open now.");
  else if (!state.keyOiled) toast("Hint: select the dry key, then click the lit candle to wax its teeth.");
  else if (!state.padlockOpen) toast("Hint: select the waxed brass key, then click the padlock.");
  else if (!state.gearHeld) toast("Hint: the portrait is not fixed to the wall.");
  else if (!state.gearSeated) toast("Hint: select the gear, then click the iron plate under the dial.");
  else if (!state.gearIn) toast("Hint: click the seated gear to turn it; its bright marker tooth must point up, to XII.");
  else toast("Hint: push the door.");
});

function reset() { window.location.reload(); }
$("reset-btn").addEventListener("click", reset);
$("again-btn").addEventListener("click", reset);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") els.modal.hidden = true;
});

setInterval(() => {
  const ms = state.finishedMs ?? (Date.now() - state.startedAt);
  const secs = Math.floor(ms / 1000);
  els.elapsed.textContent = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
}, 500);

buildDial();
render();
window.__level3Start = () => { state.startedAt = Date.now(); render(); };
window.__level2Start = window.__level3Start;

/* Screenshot / playtest hook: ?state=dial|mid|escaped poses the room
   exactly as a player would reach it, for honest screenshots. */
(function poseFromQuery() {
  const pose = new URLSearchParams(window.location.search).get("state");
  if (!["dial", "mid", "escaped"].includes(pose)) return;
  document.body.classList.remove("level-1");
  document.body.classList.add("level-3");
  const clickDigit = (i, times) => {
    const btn = els.dialDigits.children[i].querySelector("button");
    for (let n = 0; n < times; n += 1) btn.click();
  };
  if (pose === "dial") { clickDigit(0, 1); clickDigit(1, 1); clickDigit(2, 4); return; }
  clickDigit(0, 1); clickDigit(1, 1); clickDigit(2, 4); clickDigit(3, 7);
  els.drawer.click();
  $("candle").click();        // wax the dry key
  els.padlock.click();
  if (pose === "mid") return;
  els.portrait.click();       // slide
  els.niche.click();          // take gear
  els.keyholePlate.click();   // seat gear
  els.keyholePlate.click();   // turn x3: marker tooth to XII
  els.keyholePlate.click();
  els.keyholePlate.click();
  $("door").click();          // escape
  if (pose === "escaped") {
    state.startedAt = Date.now() - 401000; // honest mid-game clock for the still
    state.finishedMs = 401000;
    render();
    els.banner.hidden = false; // do not wait for the swing in a still
  }
})();
