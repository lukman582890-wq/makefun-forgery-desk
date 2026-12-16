# makefun-forgery-desk

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/lukman582890-wq/makefun-forgery-desk/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/lukman582890-wq/makefun-forgery-desk/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**FORGERY DESK — Spot the Difference.** You run the museum's authentication
unit. Five seized paintings sit on your desk next to their verified
originals: the Clockmaker's Shelf, a Greenhouse, a Night Train platform, a
Bakery Window, an Astronomer's Observatory. Each suspect copy hides
alterations — an object repainted, painted out, grown, shrunk, shifted, or
given an extra mark. Stamp every one as numbered evidence before the
gallery clock runs out.

- Magnifier lens follows your cursor at 2.2× zoom over either painting
- Three inspector ranks (Apprentice 5 / Inspector 7 / Master 9 alterations)
- Evidence log names each find ("the rose teacup — repainted"), combo
  scoring, time bonus, star ratings, persistent best score
- Wrong stamps cost 8 seconds; three hints per case pulse a gold ring
- Keyboard play: arrow keys move twin reticles, Enter stamps, H hint,
  P pause, M mute, 1–5 open case files
- Every painting is procedural canvas art — zero images, zero dependencies,
  zero network; procedural WebAudio stamps and chimes

## Run it

```sh
node serve.ts   # then open http://localhost:8080
# or simply open game/index.html in a browser
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes the judging dossier
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
