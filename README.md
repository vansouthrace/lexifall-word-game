# LEXIFALL — Catch the rain. Spell the word. Chain the chain.

[![Competition](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/vansouthrace/lexifall-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/vansouthrace/lexifall-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

LEXIFALL is a small, complete browser word game built for the
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
bounty on make.fun. Letters rain down in five columns. You catch them in a
basket, and the letters you catch land in your tray. Spell a word from the
tray — any word in the Lexifall book, 3 letters or more — and bank its
points before the clock runs out or a letter hits the floor. One round
lasts 90 seconds and plays from the title screen to the final score with
nothing left half-built.

## The twist: the chain

After your first word, every next word scores **double (×2)** when it
starts with the **last letter of the word before it**. The chain letter is
always on screen, so every catch becomes a hunt: you need an opening
letter that keeps the chain alive while the rain keeps falling and your
lives keep draining. A long chain of doubled words is how big scores are
made.

## How to play

- **Move the basket** with `←` `→` (or `A` / `D`) or with the mouse.
  Catch falling letters; each one lands in your tray (8 letters max).
- **Spell a word** with `ENTER` (or `Space`). The tray must hold exactly
  one word from the Lexifall book, in any order — `CAT`, `TIGER`,
  `RAINBOW`, whatever you can build from what you caught.
- **Scoring:** a word pays its letter points × its length. Rare letters
  (`Q`, `Z`, `J`, `X`) are worth more. A chained word pays double.
- **Lives:** a letter that hits the floor costs one life. You have 3.
- **Clock:** 90 seconds. Level up every 3 words — the rain falls faster.
- **Tray tools:** `Backspace` drops the last letter, `X` drops the whole
  tray, click a tray letter to drop just that one, `P` pauses.
- The game ends when the clock runs out or the lives do. Press `ENTER`
  to play again.

## Run it locally

No install, no build step, no network — the game is plain static files:

```sh
node serve.ts
```

Then open <http://localhost:8080> in a desktop browser.

## Files

- `game/index.html` — the page; `game/style.css` — the page chrome.
- `game/src/main.js` — input, loop, screenshot staging hook.
- `game/src/game.js` — the rules: rain, catching, spelling, chain, lives.
- `game/src/render.js` — all canvas drawing: title, HUD, tray, game over.
- `game/src/words.js` — the 449-word Lexifall book, letter values, word checks.
- `game/src/rng.js` — seeded random generator (replays for screenshots).
- `game/src/shots.js` — `?shot=start|play|end` scenes: the game played
  forward by an autopilot from a fixed seed.
- `main.ts` — the hand-in: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — 3 real renders of the game in a browser (title, play,
  game over). The first by name is the cover.

## License

MIT — see [LICENSE](LICENSE).
