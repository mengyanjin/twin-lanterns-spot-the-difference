# twin-lanterns-spot-the-difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/mengyanjin/twin-lanterns-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/mengyanjin/twin-lanterns-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Lanterns** — a spot-the-difference game in six hand-drawn scenes: Harbor Dawn,
Bakery Morning, Forest Camp Night, Rooftop Garden, Coral Reef and Snow Village.
Two pictures side by side, 7–8 sneaky differences in each, and a lantern-lit HUD
that always shows how many remain.

- Click a difference in either picture (or move the crosshair with arrows/WASD and
  press Enter; Tab switches picture).
- Streaks build combo points; a wrong click costs 30 points and 5 seconds.
- Three lantern hints per scene, par times, star ratings and best scores saved locally.
- Every scene is original procedural canvas art with synchronized animation, and all
  sound is synthesized with WebAudio — no image, font or audio files, no network requests.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser — it plays fully offline.
`main.ts` is the make.fun entrypoint: it copies `game/` and `screenshots/` to
`/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the vendored
make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
