// The screenshot scenes behind ?shot=start|play|end. Each one plays the
// real rules forward from a fresh game with a fixed seed, steered by a
// simple autopilot, so the frame is what a short game really looks like
// and the same seed always gives the same frame.
import { BASKET_WIDTH, COLUMN_WIDTH, FIELD, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, TILE, TRAY_MAX, newGame, spellTray, startGame, update } from "./game.js";
import { LETTER_VALUES, WORDS, couldBecomeWord, findWord, randomLetter } from "./words.js";

const STEP = 1 / 30;
const START_SECONDS = 6;
const PLAY_SECONDS = 26;
const END_LIMIT_SECONDS = 95;

/** Steer the basket toward the lowest falling letter; null when none falls. */
function chaseLowest(state) {
  let lowest = null;
  for (const tile of state.falling) {
    if (lowest === null || tile.y > lowest.y) lowest = tile;
  }
  if (lowest === null) return 0;
  const centre = state.basketX + BASKET_WIDTH / 2;
  const target = lowest.x + 31;
  if (target > centre + 10) return 1;
  if (target < centre - 10) return -1;
  return 0;
}

/** True when catching `letter` keeps the tray on the way to a real word. */
function keepsWordAlive(state, letter) {
  if (state.tray.length >= TRAY_MAX) return false;
  const next = [...state.tray, letter];
  return findWord(next) !== null || couldBecomeWord(next);
}

/**
 * Chase the lowest falling letter that keeps a word alive, golden shower
 * letters first (they are guaranteed to spell a word together); when none
 * is useful, chase the lowest letter at all so it does not hit the floor.
 */
function chaseUseful(state) {
  let best = null;
  let lowest = null;
  for (const tile of state.falling) {
    if (lowest === null || tile.y > lowest.y) lowest = tile;
    const useful = tile.gold || keepsWordAlive(state, tile.letter);
    if (useful && (best === null || tile.y > best.y)) best = tile;
  }
  const target = best ?? lowest;
  if (target === null) return 0;
  const centre = state.basketX + BASKET_WIDTH / 2;
  const x = target.x + 31;
  if (x > centre + 10) return 1;
  if (x < centre - 10) return -1;
  return 0;
}

/** Count each letter in a list, for multiset overlap checks. */
function countLetters(letters) {
  const counts = {};
  for (const letter of letters) counts[letter] = (counts[letter] ?? 0) + 1;
  return counts;
}

/**
 * Drop the tray letters that no word in the book wants: keep the largest
 * overlap with one word and throw the rest away, so the tray stays on the
 * way to a real word instead of filling up with junk.
 */
function pruneTray(state) {
  const trayCounts = countLetters(state.tray);
  let bestWord = null;
  let bestScore = -1;
  for (const word of WORDS) {
    if (word.length < 3 || word.length > TRAY_MAX) continue;
    const wordCounts = countLetters(word);
    let overlap = 0;
    for (const letter in trayCounts) overlap += Math.min(trayCounts[letter], wordCounts[letter] ?? 0);
    if (overlap < 3) continue;
    const score = overlap * 10 - Math.abs(word.length - state.tray.length);
    if (score > bestScore) {
      bestScore = score;
      bestWord = word;
    }
  }
  if (bestWord === null) {
    state.tray = [];
    return;
  }
  const need = countLetters(bestWord);
  const kept = [];
  for (const letter of state.tray) {
    if ((need[letter] ?? 0) > 0) {
      kept.push(letter);
      need[letter] -= 1;
    }
  }
  state.tray = kept;
}

/** The play scene's pilot: chase letters, spell real words, drop dead trays. */
function playPilot(state) {
  if (state.tray.length >= 3 && findWord(state.tray) !== null) {
    spellTray(state);
    return 0;
  }
  if (state.tray.length >= TRAY_MAX) {
    // A full tray that spells nothing is dead weight: prune it back to the
    // letters of the word it overlaps most, and keep catching.
    pruneTray(state);
  } else if (state.tray.length >= 4 && !couldBecomeWord(state.tray) && findWord(state.tray) === null) {
    pruneTray(state);
  }
  return chaseUseful(state);
}

/**
 * The end scene's pilot: it drifts toward the wrong side of the field and
 * never spells, so letters keep hitting the floor until the lives run out,
 * as a hurried player would.
 */
function endPilot(state) {
  const centre = state.basketX + BASKET_WIDTH / 2;
  if (centre < FIELD.width * 0.25) return 1;
  if (centre > FIELD.width * 0.75) return -1;
  return state.rng() < 0.5 ? -1 : 1;
}

/**
 * Set `state` to the named scene (start, play or end; any other name is
 * start) and return the screen to show.
 */
export function stageShot(name, state, seed) {
  if (name !== "play" && name !== "end") {
    // Title screen with rain already falling behind it.
    const fresh = newGame(seed);
    Object.assign(state, fresh, { screen: SCREEN_TITLE });
    let spawnIn = 0.4;
    for (let i = 0; i < START_SECONDS / STEP; i += 1) {
      spawnIn -= STEP;
      if (spawnIn <= 0) {
        const column = Math.floor(state.rng() * 5);
        const letter = randomLetter(state.rng);
        state.falling.push({
          column,
          x: column * COLUMN_WIDTH + (COLUMN_WIDTH - TILE) / 2,
          y: -TILE,
          letter,
          value: LETTER_VALUES[letter] ?? 1,
          speed: 95 * (0.9 + state.rng() * 0.25),
          wobble: state.rng() * Math.PI * 2,
        });
        spawnIn = 1.2;
      }
      for (const tile of state.falling) tile.y += tile.speed * STEP;
      state.falling = state.falling.filter((tile) => tile.y < FIELD.height);
    }
    return SCREEN_TITLE;
  }
  startGame(state, seed);
  const limit = name === "end" ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const pilot = name === "end" ? endPilot : playPilot;
  for (let i = 0; i < limit / STEP; i += 1) {
    const direction = pilot(state);
    update(state, STEP, { direction, targetX: null });
    if (state.screen === SCREEN_OVER) break;
  }
  return state.screen === SCREEN_OVER ? SCREEN_OVER : SCREEN_PLAY;
}
