// LEXIFALL's rules: letters rain down five columns, the player catches
// them in a basket, and spells words from the caught letters. A word's
// letters must match the word book exactly, in any order. The twist is
// the chain: every word after the first scores double when it starts with
// the last letter of the previous word, so the player hunts for the right
// opening letter while the rain keeps falling.
import { LETTER_VALUES, findWord, randomLetter, randomWord } from "./words.js";
import { freshSeed, makeRng } from "./rng.js";

export const FIELD = { width: 960, height: 600 };
export const COLUMNS = 5;
export const COLUMN_WIDTH = FIELD.width / COLUMNS;
export const TRAY_MAX = 8;
export const START_LIVES = 3;
export const ROUND_SECONDS = 90;
export const BASKET_Y = 452;
export const BASKET_WIDTH = 132;
export const BASKET_SPEED = 520;
export const TILE = 62;

export const SCREEN_TITLE = "title";
export const SCREEN_PLAY = "play";
export const SCREEN_OVER = "over";

export const EVENT_SPELLED = 1;
export const EVENT_MISSED = 2;
export const EVENT_OVER = 4;
export const EVENT_INVALID = 8;

/** Fall speed in px/s at a level: faster rain as the player levels up. */
function fallSpeed(level) {
  return 95 + (level - 1) * 16;
}

/** Seconds between new falling letters at a level. */
function spawnGap(level) {
  return Math.max(0.55, 1.25 - (level - 1) * 0.12);
}

/** Points for a word: letter values summed, times the word's length. */
export function wordPoints(word) {
  let sum = 0;
  for (const letter of word) sum += LETTER_VALUES[letter] ?? 1;
  return sum * word.length;
}

export function newGame(seed) {
  const rng = makeRng(seed);
  return {
    rng,
    seed,
    pinnedSeed: null,
    screen: SCREEN_TITLE,
    paused: false,
    time: ROUND_SECONDS,
    score: 0,
    lives: START_LIVES,
    level: 1,
    wordsSpelled: 0,
    words: [],
    bestWord: "",
    bestPoints: 0,
    basketX: FIELD.width / 2 - BASKET_WIDTH / 2,
    falling: [],
    tray: [],
    shower: [],
    spawnIn: 1.0,
    chainLetter: null,
    chainReady: false,
    message: "",
    messageKind: "",
    messageIn: 0,
    shakeIn: 0,
    flashIn: 0,
    caught: 0,
    missed: 0,
    elapsed: 0,
  };
}

function say(state, text, kind) {
  state.message = text;
  state.messageKind = kind;
  state.messageIn = 2.2;
}

function spawnLetter(state, forcedLetter, gold) {
  const column = Math.floor(state.rng() * COLUMNS);
  const letter = forcedLetter ?? randomLetter(state.rng);
  state.falling.push({
    column,
    x: column * COLUMN_WIDTH + (COLUMN_WIDTH - TILE) / 2,
    y: -TILE,
    letter,
    value: LETTER_VALUES[letter] ?? 1,
    speed: fallSpeed(state.level) * (0.9 + state.rng() * 0.25),
    wobble: state.rng() * Math.PI * 2,
    gold: gold === true,
  });
}

function catchLetter(state, tile) {
  if (state.tray.length >= TRAY_MAX) {
    say(state, "Tray full — spell a word or drop a letter!", "warn");
    return;
  }
  state.tray.push(tile.letter);
  state.caught += 1;
}

function dropToFloor(state, tile) {
  state.lives -= 1;
  state.missed += 1;
  state.flashIn = 0.35;
  say(state, `'${tile.letter.toUpperCase()}' hit the floor — one life lost!`, "bad");
  if (state.lives <= 0) {
    state.screen = SCREEN_OVER;
    return EVENT_OVER;
  }
  return EVENT_MISSED;
}

/**
 * Try to spell the tray as a word. A valid word banks its points (doubled
 * when it chains from the previous word's last letter), clears the tray
 * and sets the next chain letter; anything else shakes the tray and stays.
 */
export function spellTray(state) {
  if (state.screen !== SCREEN_PLAY || state.paused) return 0;
  if (state.tray.length < 3) {
    say(state, "Catch at least 3 letters first!", "warn");
    state.shakeIn = 0.3;
    return EVENT_INVALID;
  }
  const word = findWord(state.tray);
  if (word === null) {
    say(state, `"${state.tray.join("").toUpperCase()}" is not in the Lexifall book — try another word!`, "bad");
    state.shakeIn = 0.4;
    return EVENT_INVALID;
  }
  let points = wordPoints(word);
  const chained = state.chainLetter !== null && word[0] === state.chainLetter;
  if (chained) points *= 2;
  state.score += points;
  state.wordsSpelled += 1;
  state.words.push(word);
  if (points > state.bestPoints) {
    state.bestPoints = points;
    state.bestWord = word;
  }
  state.chainLetter = word[word.length - 1];
  state.chainReady = true;
  state.tray = [];
  const levelBefore = state.level;
  state.level = 1 + Math.floor(state.wordsSpelled / 3);
  const levelUp = state.level > levelBefore;
  say(
    state,
    `+${points}  ${word.toUpperCase()}!${chained ? "  CHAIN x2!" : ""}${levelUp ? "  Level up — the rain falls faster!" : ""}`,
    "good",
  );
  return EVENT_SPELLED;
}

/** Throw the tray away (the letters are lost) and keep playing. */
export function dropTray(state) {
  if (state.screen !== SCREEN_PLAY || state.paused) return;
  if (state.tray.length === 0) return;
  state.tray = [];
  say(state, "Tray dropped — catch fresh letters!", "warn");
}

/** Take one letter back out of the tray (clicked or backspaced). */
export function removeTrayLetter(state, index) {
  if (state.screen !== SCREEN_PLAY || state.paused) return;
  if (index < 0 || index >= state.tray.length) return;
  state.tray.splice(index, 1);
}

export function startGame(state, seed) {
  // A fresh run: a pinned seed (screenshots) replays the same rain, any
  // other start draws a new seed from the clock.
  const fresh = newGame(seed ?? freshSeed());
  fresh.pinnedSeed = seed ?? null;
  Object.assign(state, fresh, { screen: SCREEN_PLAY });
}

export function update(state, dt, input) {
  if (state.screen !== SCREEN_PLAY || state.paused) return 0;
  let events = 0;
  state.elapsed += dt;
  state.time -= dt;
  if (state.messageIn > 0) state.messageIn -= dt;
  if (state.shakeIn > 0) state.shakeIn -= dt;
  if (state.flashIn > 0) state.flashIn -= dt;
  if (state.time <= 0) {
    state.time = 0;
    state.screen = SCREEN_OVER;
    return EVENT_OVER;
  }

  // Move the basket: keys give a direction, the mouse gives a target.
  if (input.direction !== 0) {
    state.basketX += input.direction * BASKET_SPEED * dt;
  } else if (input.targetX !== null) {
    const target = input.targetX - BASKET_WIDTH / 2;
    const diff = target - state.basketX;
    const step = BASKET_SPEED * 1.4 * dt;
    state.basketX += Math.abs(diff) <= step ? diff : Math.sign(diff) * step;
  }
  state.basketX = Math.max(0, Math.min(FIELD.width - BASKET_WIDTH, state.basketX));

  // Rain a new letter on schedule. Often the rain carries a word shower:
  // the letters of one word from the book, one after another, in gold —
  // catch the whole golden shower and you can always spell a real word.
  state.spawnIn -= dt;
  if (state.spawnIn <= 0) {
    if (state.shower.length > 0) {
      spawnLetter(state, state.shower.shift(), true);
    } else if (state.rng() < 0.7) {
      const word = randomWord(state.rng);
      state.shower = [...word];
      for (let i = state.shower.length - 1; i > 0; i -= 1) {
        const j = Math.floor(state.rng() * (i + 1));
        [state.shower[i], state.shower[j]] = [state.shower[j], state.shower[i]];
      }
      spawnLetter(state, state.shower.shift(), true);
    } else {
      spawnLetter(state);
    }
    state.spawnIn = spawnGap(state.level);
  }

  // Fall, catch, or lose every letter.
  const basketTop = BASKET_Y;
  const basketLeft = state.basketX;
  const basketRight = state.basketX + BASKET_WIDTH;
  for (let i = state.falling.length - 1; i >= 0; i -= 1) {
    const tile = state.falling[i];
    tile.y += tile.speed * dt;
    tile.wobble += dt * 2;
    const tileBottom = tile.y + TILE;
    const tileLeft = tile.x;
    const tileRight = tile.x + TILE;
    const overlapsBasket =
      tileBottom >= basketTop && tile.y <= basketTop + 26 &&
      tileRight > basketLeft + 6 && tileLeft < basketRight - 6;
    if (overlapsBasket) {
      catchLetter(state, tile);
      state.falling.splice(i, 1);
      continue;
    }
    if (tile.y > BASKET_Y + 48) {
      // Clearly past the basket: the letter is lost to the floor.
      state.falling.splice(i, 1);
      events |= dropToFloor(state, tile);
      if (state.screen === SCREEN_OVER) return events | EVENT_OVER;
    }
  }
  return events;
}
