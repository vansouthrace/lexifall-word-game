// A tiny seeded random generator (mulberry32) so a game can be replayed
// exactly: screenshots take the same seed every time and show the same
// letters falling in the same columns.
export function makeRng(seed) {
  let state = seed >>> 0;
  return function rng() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** A seed from the clock for a fresh, unrepeatable game. */
export function freshSeed() {
  return (Date.now() ^ (Math.random() * 0xffffffff)) >>> 0;
}

/** Pick one item from an array with the seeded generator. */
export function pick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}
