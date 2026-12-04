[![make.fun bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Word Reactor rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dyqdiandian-create/word-reactor/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Word Reactor reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dyqdiandian-create/word-reactor/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An entry in [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) on make.fun.

# Word Reactor

**Catch falling letters, forge words, and don't let the tray overflow.**
A fast, tactile word game that runs as a single static page — no build
step, no server, no network.

![Start screen](screenshots/01-start.png)
![Gameplay](screenshots/02-gameplay.png)
![Game over](screenshots/03-game-over.png)

## How to play

- Letter tiles rain from the top of the reactor and dock into your
  **tray**, which holds at most **10 tiles**. If a tile lands while the
  tray is full, the reactor overloads and the run ends.
- Click tray tiles (or type the letters) to load a word of **3 or more
  letters** into the reactor chamber. The chamber previews live whether
  the word is valid and exactly what it will score.
- Press **Enter** (or the FIRE button) to submit. A valid word scores,
  consumes its tiles and frees tray space. An invalid word is rejected
  with a buzz — your selection stays in place so you can edit it.
- Difficulty ramps: every 300 points raises the level (letters spawn
  and fall faster), and at 1:00 a **SURGE** permanently increases the
  drop rate. Pause with `P`, restart any time.

**Controls:** mouse click / tap to select · `A`–`Z` type from the tray ·
`Enter` submit · `Backspace` undo letter · `Esc` clear · `P` pause.

## Scoring

```
score = round( (letterSum + rareBonus) x lengthMultiplier x comboMultiplier )
```

- **Letter values** follow the classic Scrabble table (Q and Z are 10).
- **Rare bonus:** +15 for every J, X, Q or Z in the word.
- **Length multiplier:** x1.00 for 3 letters, +0.5 per extra letter
  (a 7-letter word scores x3.00 before combo).
- **Combo multiplier:** submit another word within 6 seconds to chain:
  +0.25 per chained word, up to x3.00. The combo meter in the HUD shows
  the time left to keep the chain alive.

Letters are drawn from a Scrabble-style weighted bag with two fairness
guarantees: a vowel appears at least once in every five draws, and the
same letter never appears three times in a row.

## Run the game

Open `game/index.html` in any desktop browser (double-click works), or
serve the `game/` folder with any static file server. The game makes
**zero network requests** — the 6,386-word dictionary, all art and all
sound (synthesized live with WebAudio) are embedded in the page files.

## Package the entry (make.fun)

```
node main.ts            # Node >= 22, standard library only
```

`main.ts` copies `game/` and `screenshots/` into `/output` (override
with the `MAKEFUN_OUTPUT_DIR` environment variable) and writes
`/output/dossier.json` with `buildDossier` from
`vendor/makefun-game.ts` — the dossier (makefun/dossier/v1) the judge
reads: the screenshots plus a capped text of the game's source. It runs
offline in well under 10 seconds.

## Repository layout

| Path | What it is |
| --- | --- |
| `main.ts` | Entry packager: copies the game + screenshots to the output dir, writes the dossier. |
| `vendor/makefun-game.ts` | make.fun's official dossier library, copied unchanged from the bounty kit (see the note below). |
| `game/index.html` | The game page; its start screen is the in-game rulebook. |
| `game/css/style.css` | All styling and animation. |
| `game/js/dictionary.js` | The 6,386-word vocabulary and validator. |
| `game/js/scoring.js` | Pure scoring math (letter values, multipliers, combo). |
| `game/js/board.js` | Falling-tile physics, letter bag, tray and selection model. |
| `game/js/audio.js` | WebAudio-synthesized sound effects (no audio files). |
| `game/js/ui.js` | DOM rendering: tiles, HUD, popups, particles, overlays. |
| `game/js/main.js` | Game controller: loop, input, difficulty, state machine. |
| `screenshots/` | Real renders of the start screen, live gameplay and results screen. |

## Word list

The dictionary in `game/js/dictionary.js` (6,386 entries, 3–10 letters)
was compiled for this game from common everyday English vocabulary,
including regular inflected forms (plurals, `-ed`/`-ing`, comparatives)
and common irregular forms. Single words are facts, not copyrightable
text; no dictionary text was copied.

## Design highlights

- **Pressure you can see coming.** The tray is the life bar: it fills
  one glowing slot at a time, turns amber at 8 and blinks red at 10,
  while letters keep falling. Every decision is "spend tiles now or
  gamble on a longer word".
- **A chamber that coaches.** The build area validates and prices your
  word *as you assemble it*, so the fun is in spotting words, not in
  guessing whether they exist.
- **Combos with a visible fuse.** The 6-second chain window is a
  draining meter, not a hidden rule — near-misses feel fair, and
  comebacks feel earned.
- **Fair randomness.** Weighted letter bag plus a vowel guarantee means
  a dead tray is (almost) always the player's own doing.

## A note on `vendor/makefun-game.ts`

This is make.fun's official dossier library, copied **unchanged** from
the starter in this bounty's official kit
(`starter/vendor/makefun-game.ts`, sha256
`dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`),
as the kit's RULES.txt instructs. An earlier draft of this entry carried
a local clean-room stand-in; it has been replaced by the official file,
and `main.ts` follows the kit starter's hand-in program.

## License

MIT — see [LICENSE](LICENSE).
