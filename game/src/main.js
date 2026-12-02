// LEXIFALL's entry point: wires the canvas, the keyboard and the mouse
// to the game, runs the loop, and stages a screenshot scene when the page
// is opened with ?shot=start|play|end&seed=N.
import { FIELD, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, dropTray, newGame, removeTrayLetter, spellTray, startGame, update } from "./game.js";
import { render } from "./render.js";
import { stageShot } from "./shots.js";
import { freshSeed } from "./rng.js";

const canvas = document.getElementById("game");
const status = document.getElementById("status");
const ctx = canvas.getContext("2d");

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");
const seed = Number(params.get("seed") ?? "1") >>> 0;

const state = newGame(seed);
const input = { direction: 0, targetX: null };
const keys = new Set();

/** Fit the 960x600 field into the window, keeping its shape. */
function fitCanvas() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = Math.floor(FIELD.width * scale);
  canvas.height = Math.floor(FIELD.height * scale);
  canvas.style.width = `${canvas.width}px`;
  canvas.style.height = `${canvas.height}px`;
}

function announce(text) {
  if (status) status.textContent = text;
}

function startPlaying() {
  startGame(state);
  announce("Game started. Catch letters and spell a word!");
}

function handleAction(action) {
  if (state.screen === SCREEN_TITLE && action === "start") {
    startPlaying();
    return;
  }
  if (state.screen === SCREEN_OVER && action === "start") {
    startPlaying();
    return;
  }
  if (state.screen !== SCREEN_PLAY) return;
  if (action === "spell") {
    spellTray(state);
    announce(state.message || `Score ${state.score}`);
  } else if (action === "drop") {
    dropTray(state);
  } else if (action === "backspace") {
    removeTrayLetter(state, state.tray.length - 1);
  } else if (action === "pause") {
    state.paused = !state.paused;
    announce(state.paused ? "Paused." : "Resumed.");
  }
}

window.addEventListener("keydown", (event) => {
  if (event.repeat) return;
  const key = event.key;
  if (key === "ArrowLeft" || key === "a" || key === "A") keys.add("left");
  else if (key === "ArrowRight" || key === "d" || key === "D") keys.add("right");
  else if (key === "Enter" || key === " ") {
    event.preventDefault();
    handleAction(state.screen === SCREEN_PLAY ? "spell" : "start");
  } else if (key === "Backspace") {
    event.preventDefault();
    handleAction("backspace");
  } else if (key === "x" || key === "X") {
    handleAction("drop");
  } else if (key === "p" || key === "P") {
    handleAction("pause");
  }
});

window.addEventListener("keyup", (event) => {
  const key = event.key;
  if (key === "ArrowLeft" || key === "a" || key === "A") keys.delete("left");
  else if (key === "ArrowRight" || key === "d" || key === "D") keys.delete("right");
});

canvas.addEventListener("pointermove", (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * FIELD.width;
  input.targetX = Math.max(0, Math.min(FIELD.width, x));
});

canvas.addEventListener("pointerdown", (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * FIELD.width;
  const y = ((event.clientY - rect.top) / rect.height) * FIELD.height;
  if (state.screen !== SCREEN_PLAY) {
    handleAction("start");
    return;
  }
  // Clicking a tray letter drops it back out of the tray.
  const trayTop = FIELD.height - 92 + 6;
  const trayBottom = trayTop + 56;
  if (y >= trayTop && y <= trayBottom) {
    const slot = 56;
    const total = 8 * slot + 7 * 6;
    const startX = (FIELD.width - total) / 2;
    const index = Math.floor((x - startX) / (slot + 6));
    if (index >= 0 && index < state.tray.length) removeTrayLetter(state, index);
  }
});

window.addEventListener("resize", fitCanvas);
fitCanvas();

if (shot) {
  // A staged screenshot: play the game forward, draw one frame, stop.
  stageShot(shot, state, seed);
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  render(ctx, state);
  document.title = `LEXIFALL — ${shot} (seed ${seed})`;
} else {
  // The real game: a loop that steps the rules and redraws every frame.
  let last = performance.now();
  announce("LEXIFALL. Press Enter to start.");
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    input.direction = (keys.has("right") ? 1 : 0) - (keys.has("left") ? 1 : 0);
    if (input.direction !== 0) input.targetX = null;
    update(state, dt, input);
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    render(ctx, state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
