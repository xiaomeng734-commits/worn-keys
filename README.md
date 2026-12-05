# Worn Keys — a word game on a dying telegraph

[![competition](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/xiaomeng734-commits/worn-keys/rank.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/xiaomeng734-commits/worn-keys/reward.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A storm night on Gullstone Island. You keep the lighthouse telegraph, and the islanders need
words wired to the mainland: 2 FRUIT, 3 ANIMALS, 3 SEA WORDS… Six telegrams before dawn.

**The twist: the keys wear out.** Every letter you *send* spends one charge on its key, and a key
at 0 cracks for good. BANANA burns three As. Each word is a budget, and the longer the night goes
the more you write around a dying keyboard. Wire rules bend some telegrams (a censored letter,
long words only, short words only), and between telegrams you pick one repair at the workbench.

**The wordplay: hidden code words.** Every telegram hides a code word such as S·O·S. If the first
letters of the words you wire spell it in order (SALMON, OTTER, SEAL) you score +30 a letter and +150
when it is decoded, but the code decides which keys you must wear down.

- Type letters, `Enter` sends, `Backspace` erases, `1` types the ★ wild key, `Esc` twice abandons a telegram (−1 lamp).
- Between telegrams: `1` `2` `3` picks a repair. Or click keys and cards.

Run: `node serve.ts` and open http://localhost:8080 (static files under `game/`, no network).
Screenshots: `node shoot.ts --port 8080` while the server runs (headless Chrome, scenes from `shots.json`).
Hand-in: `node main.ts` (writes `/output`, or `MAKEFUN_OUTPUT_DIR`).
