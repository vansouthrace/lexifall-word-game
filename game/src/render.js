// LEXIFALL's drawing: one canvas, flat cheerful colours, everything the
// player needs to read at a glance — score, lives, time, the chain letter,
// the tray and the rain itself. The title screen carries the full rules
// so a screenshot of it teaches the game.
import { BASKET_WIDTH, BASKET_Y, COLUMNS, COLUMN_WIDTH, FIELD, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, TILE, TRAY_MAX } from "./game.js";
import { LETTER_VALUES, couldBecomeWord, findWord } from "./words.js";

const INK = "#20242e";
const PAPER = "#fff7e6";
const SKY_TOP = "#7ec8f7";
const SKY_BOTTOM = "#e8f7ff";
const TILE_FACE = "#ffffff";
const TILE_EDGE = "#d9a441";
const BASKET_BODY = "#e2574c";
const BASKET_RIM = "#b73a30";
const GOOD = "#1e7d46";
const BAD = "#c0392b";
const WARN = "#b7791f";
const ACCENT = "#2b6cb0";

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  sky.addColorStop(0, SKY_TOP);
  sky.addColorStop(1, SKY_BOTTOM);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Soft clouds drifting across the top.
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  for (const [cx, cy, s] of [[120, 70, 1], [430, 46, 0.7], [760, 84, 1.2], [900, 40, 0.6]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 26 * s, 0, Math.PI * 2);
    ctx.arc(cx + 30 * s, cy + 6 * s, 20 * s, 0, Math.PI * 2);
    ctx.arc(cx - 32 * s, cy + 8 * s, 18 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  // Faint column guides so the player reads where letters fall.
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 2;
  for (let i = 1; i < COLUMNS; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * COLUMN_WIDTH, 110);
    ctx.lineTo(i * COLUMN_WIDTH, FIELD.height - 90);
    ctx.stroke();
  }
}

function drawTile(ctx, x, y, letter, value, wobble, gold) {
  const tilt = Math.sin(wobble) * 0.06;
  ctx.save();
  ctx.translate(x + TILE / 2, y + TILE / 2);
  ctx.rotate(tilt);
  ctx.translate(-TILE / 2, -TILE / 2);
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  roundRect(ctx, 3, 5, TILE, TILE, 12);
  ctx.fill();
  // Golden shower letters glow so the player can spot the word to catch.
  ctx.fillStyle = gold ? "#ffe08a" : TILE_FACE;
  ctx.strokeStyle = gold ? "#b7791f" : TILE_EDGE;
  ctx.lineWidth = gold ? 4 : 3;
  roundRect(ctx, 0, 0, TILE, TILE, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = "bold 34px Trebuchet MS, Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(letter.toUpperCase(), TILE / 2, TILE / 2 + 2);
  ctx.fillStyle = ACCENT;
  ctx.font = "bold 13px Trebuchet MS, Verdana, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(String(value), TILE - 8, TILE - 10);
  ctx.restore();
}

function drawBasket(ctx, state) {
  const x = state.basketX;
  const y = BASKET_Y;
  ctx.fillStyle = "rgba(0,0,0,0.15)";
  ctx.beginPath();
  ctx.ellipse(x + BASKET_WIDTH / 2, y + 30, BASKET_WIDTH / 2, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = BASKET_BODY;
  ctx.strokeStyle = BASKET_RIM;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 10, y + 30);
  ctx.lineTo(x + BASKET_WIDTH - 10, y + 30);
  ctx.lineTo(x + BASKET_WIDTH, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = BASKET_RIM;
  roundRect(ctx, x - 4, y - 8, BASKET_WIDTH + 8, 12, 6);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 13px Trebuchet MS, Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("CATCH HERE", x + BASKET_WIDTH / 2, y + 22);
}

function drawHud(ctx, state) {
  ctx.fillStyle = "rgba(255,247,230,0.94)";
  roundRect(ctx, 10, 8, FIELD.width - 20, 52, 12);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = "bold 24px Trebuchet MS, Verdana, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(`SCORE ${state.score}`, 26, 35);
  ctx.font = "bold 18px Trebuchet MS, Verdana, sans-serif";
  ctx.fillText(`LEVEL ${state.level}`, 250, 35);
  ctx.fillText(`WORDS ${state.wordsSpelled}`, 370, 35);
  // Lives as hearts.
  for (let i = 0; i < 3; i += 1) {
    const hx = 520 + i * 30;
    ctx.fillStyle = i < state.lives ? "#e2574c" : "#cbbfa8";
    ctx.font = "22px Trebuchet MS, Verdana, sans-serif";
    ctx.fillText("♥", hx, 35);
  }
  // Time bar.
  const timeFrac = Math.max(0, state.time / 90);
  ctx.fillStyle = "#e5d9bd";
  roundRect(ctx, 640, 22, 150, 16, 8);
  ctx.fill();
  ctx.fillStyle = timeFrac > 0.25 ? GOOD : BAD;
  roundRect(ctx, 640, 22, 150 * timeFrac, 16, 8);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = "bold 16px Trebuchet MS, Verdana, sans-serif";
  ctx.fillText(`${Math.ceil(state.time)}s`, 800, 35);
}

/** The chain note as its own pill under the HUD, so it never crowds the timer. */
function drawChainPill(ctx, state) {
  const text = state.chainLetter
    ? `CHAIN: next word starts with '${state.chainLetter.toUpperCase()}' = x2 points`
    : "Spell any word to start a chain!";
  ctx.font = "bold 16px Trebuchet MS, Verdana, sans-serif";
  const w = ctx.measureText(text).width + 28;
  const x = FIELD.width - w - 10;
  ctx.fillStyle = state.chainLetter ? "rgba(43,108,176,0.92)" : "rgba(32,36,46,0.75)";
  roundRect(ctx, x, 68, w, 30, 15);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + w / 2, 84);
}

function drawTray(ctx, state) {
  const trayY = FIELD.height - 92;
  const slot = 56;
  const total = TRAY_MAX * slot + (TRAY_MAX - 1) * 6;
  const startX = (FIELD.width - total) / 2;
  ctx.fillStyle = "rgba(32,36,46,0.85)";
  roundRect(ctx, 8, trayY - 8, FIELD.width - 16, 72, 12);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = "bold 14px Trebuchet MS, Verdana, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("YOUR TRAY  —  click a letter to drop it", 24, trayY - 18);
  const word = state.tray.length >= 3 ? findWord(state.tray) : null;
  const possible = state.tray.length > 0 && state.tray.length < 3 && couldBecomeWord(state.tray);
  ctx.textAlign = "right";
  if (word) {
    ctx.fillStyle = "#0d6e32";
    ctx.font = "bold 16px Trebuchet MS, Verdana, sans-serif";
    ctx.fillText(`✓ "${word.toUpperCase()}" — press ENTER to spell it!`, FIELD.width - 24, trayY - 18);
  } else if (possible) {
    ctx.fillStyle = "#7a5c00";
    ctx.font = "bold 14px Trebuchet MS, Verdana, sans-serif";
    ctx.fillText("Keep catching — this could become a word…", FIELD.width - 24, trayY - 18);
  }
  const shake = state.shakeIn > 0 ? Math.sin(state.shakeIn * 60) * 5 : 0;
  for (let i = 0; i < TRAY_MAX; i += 1) {
    const x = startX + i * (slot + 6) + shake;
    const y = trayY + 6;
    ctx.fillStyle = i < state.tray.length ? "#ffffff" : "rgba(255,255,255,0.16)";
    ctx.strokeStyle = i < state.tray.length ? TILE_EDGE : "rgba(255,255,255,0.35)";
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, slot, slot, 10);
    ctx.fill();
    ctx.stroke();
    if (i < state.tray.length) {
      const letter = state.tray[i];
      ctx.fillStyle = INK;
      ctx.font = "bold 28px Trebuchet MS, Verdana, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(letter.toUpperCase(), x + slot / 2, y + slot / 2 + 2);
      ctx.fillStyle = ACCENT;
      ctx.font = "bold 11px Trebuchet MS, Verdana, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(String(LETTER_VALUES[letter] ?? 1), x + slot - 6, y + slot - 8);
    }
  }
  // Buttons under the tray, drawn as labels the player can read at a glance.
  ctx.fillStyle = INK;
  ctx.font = "bold 13px Trebuchet MS, Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("[ENTER] SPELL WORD      [BACKSPACE] DROP LAST      [X] DROP TRAY      [P] PAUSE", FIELD.width / 2, FIELD.height - 8);
}

function drawMessage(ctx, state) {
  if (state.messageIn <= 0 || !state.message) return;
  const color = state.messageKind === "good" ? GOOD : state.messageKind === "bad" ? BAD : WARN;
  ctx.fillStyle = "rgba(255,247,230,0.95)";
  const w = Math.min(FIELD.width - 120, ctx.measureText(state.message).width + 260);
  // Low enough to clear the chain pill under the HUD.
  roundRect(ctx, (FIELD.width - w) / 2, 130, w, 44, 12);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  roundRect(ctx, (FIELD.width - w) / 2, 130, w, 44, 12);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = "bold 20px Trebuchet MS, Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(state.message, FIELD.width / 2, 152);
}

function drawTitle(ctx, state) {
  ctx.fillStyle = "rgba(32,36,46,0.55)";
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PAPER;
  roundRect(ctx, 90, 40, FIELD.width - 180, FIELD.height - 80, 20);
  ctx.fill();
  ctx.strokeStyle = TILE_EDGE;
  ctx.lineWidth = 4;
  roundRect(ctx, 90, 40, FIELD.width - 180, FIELD.height - 80, 20);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#e2574c";
  ctx.font = "bold 64px Trebuchet MS, Verdana, sans-serif";
  ctx.fillText("LEXIFALL", FIELD.width / 2, 125);
  ctx.fillStyle = INK;
  ctx.font = "bold 22px Trebuchet MS, Verdana, sans-serif";
  ctx.fillText("Catch the rain. Spell the word. Chain the chain.", FIELD.width / 2, 162);
  const lines = [
    ["HOW TO PLAY", "#2b6cb0", 20],
    ["Letters rain down — move the basket with ← → or the mouse and catch them.", INK, 17],
    ["Caught letters land in your tray (8 max). ENTER spells a word from the book (3+ letters).", INK, 17],
    ["THE TWIST — THE CHAIN: the next word scores DOUBLE (x2) when it starts with", "#1e7d46", 17],
    ["the last letter of the word before it. Watch the CHAIN note at the top!", "#1e7d46", 17],
    ["Golden word showers: the rain drops one real word's letters, one by one — catch them all.", INK, 17],
    ["A letter on the floor costs a life (3 lives). 90 seconds. Level up every 3 words.", INK, 17],
    ["Controls: ← → / mouse · ENTER spell · BACKSPACE drop a letter · X drop tray · P pause", "#6b6252", 15],
  ];
  let y = 200;
  for (const [text, color, size] of lines) {
    ctx.fillStyle = color;
    ctx.font = `bold ${size}px Trebuchet MS, Verdana, sans-serif`;
    ctx.fillText(text, FIELD.width / 2, y);
    y += size === 20 ? 34 : 27;
  }
  ctx.fillStyle = "#e2574c";
  roundRect(ctx, FIELD.width / 2 - 150, FIELD.height - 118, 300, 52, 14);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px Trebuchet MS, Verdana, sans-serif";
  ctx.fillText("▶  START  (press ENTER)", FIELD.width / 2, FIELD.height - 91);
}

function drawOver(ctx, state) {
  ctx.fillStyle = "rgba(32,36,46,0.6)";
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PAPER;
  roundRect(ctx, 180, 90, FIELD.width - 360, FIELD.height - 180, 20);
  ctx.fill();
  ctx.strokeStyle = TILE_EDGE;
  ctx.lineWidth = 4;
  roundRect(ctx, 180, 90, FIELD.width - 360, FIELD.height - 180, 20);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = state.lives <= 0 ? BAD : ACCENT;
  ctx.font = "bold 44px Trebuchet MS, Verdana, sans-serif";
  ctx.fillText(state.lives <= 0 ? "OUT OF LIVES!" : "TIME'S UP!", FIELD.width / 2, 170);
  ctx.fillStyle = INK;
  ctx.font = "bold 30px Trebuchet MS, Verdana, sans-serif";
  ctx.fillText(`FINAL SCORE  ${state.score}`, FIELD.width / 2, 225);
  const rows = [
    `Words spelled: ${state.wordsSpelled}`,
    state.bestWord ? `Best word: ${state.bestWord.toUpperCase()}  (+${state.bestPoints})` : "Best word: —",
    `Letters caught: ${state.caught}   ·   Letters lost: ${state.missed}`,
    `Level reached: ${state.level}`,
  ];
  ctx.font = "20px Trebuchet MS, Verdana, sans-serif";
  let y = 275;
  for (const row of rows) {
    ctx.fillText(row, FIELD.width / 2, y);
    y += 34;
  }
  if (state.words.length > 0) {
    ctx.fillStyle = "#6b6252";
    ctx.font = "17px Trebuchet MS, Verdana, sans-serif";
    ctx.fillText(`Your words: ${state.words.slice(-8).map((w) => w.toUpperCase()).join(" · ")}`, FIELD.width / 2, y + 6);
  }
  ctx.fillStyle = "#e2574c";
  roundRect(ctx, FIELD.width / 2 - 150, FIELD.height - 148, 300, 52, 14);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px Trebuchet MS, Verdana, sans-serif";
  ctx.fillText("↻  PLAY AGAIN  (ENTER)", FIELD.width / 2, FIELD.height - 121);
}

function drawPaused(ctx) {
  ctx.fillStyle = "rgba(32,36,46,0.55)";
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PAPER;
  roundRect(ctx, FIELD.width / 2 - 170, FIELD.height / 2 - 50, 340, 100, 16);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = "bold 30px Trebuchet MS, Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("PAUSED — press P", FIELD.width / 2, FIELD.height / 2);
}

export function render(ctx, state) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawSky(ctx);
  if (state.screen === SCREEN_TITLE) {
    // A few letters drift behind the title so the cover shows the rain.
    for (const tile of state.falling) drawTile(ctx, tile.x, tile.y, tile.letter, tile.value, tile.wobble, tile.gold);
    drawTitle(ctx, state);
    return;
  }
  for (const tile of state.falling) drawTile(ctx, tile.x, tile.y, tile.letter, tile.value, tile.wobble, tile.gold);
  drawBasket(ctx, state);
  drawHud(ctx, state);
  drawChainPill(ctx, state);
  drawTray(ctx, state);
  drawMessage(ctx, state);
  if (state.flashIn > 0) {
    ctx.fillStyle = `rgba(192,57,43,${Math.min(0.25, state.flashIn)})`;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }
  if (state.screen === SCREEN_OVER) drawOver(ctx, state);
  if (state.paused) drawPaused(ctx);
}
