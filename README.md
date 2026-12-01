# AETHELGARD — Survival in the Untamed Wilds

An original 2D top-down survival game, built for the
[make.fun best-survival-game bounty](https://make.fun/c/best-survival-game-20261130-2200).

Gather wood, stone and berries by day, craft campfires, walls and torches,
and hold the line against the night predators that come with the dark.
Health and hunger drain in real time; the day-night cycle changes what is safe;
the campfire light is the only thing between you and the eyes in the dark.

## Play

```bash
node serve.ts          # serves game/ on http://localhost:8080
```

Open http://localhost:8080 in desktop Chrome.

- **WASD / arrows** — move
- **Mouse** — gather, attack, place structures
- **E** — crafting menu
- **1–9** — hotbar

## Hand-in

`main.ts` copies `game/` and `screenshots/` into `$MAKEFUN_OUTPUT_DIR` and writes
`dossier.json` with the vendored make.fun library (`vendor/makefun-game.ts`):

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Structure

| File | Job |
| --- | --- |
| `game/index.html` | page shell, module bootstrap |
| `game/src/main.js` | game loop, state machine, shot-mode stats |
| `game/src/config.js` | balance constants |
| `game/src/world.js` | procedural terrain and resources |
| `game/src/player.js` | movement, stats, interactions |
| `game/src/creatures.js` | grazers and night predators |
| `game/src/daycycle.js` | day-night cycle and lighting |
| `game/src/items.js` | item definitions |
| `game/src/inventory.js` | hotbar and inventory |
| `game/src/crafting.js` | recipes |
| `game/src/hud.js` | bars, clock, hotbar, crafting UI |
| `game/src/render.js` | world, entities, light rendering |
| `game/src/camera.js` | follow camera with lookahead |
| `game/src/input.js` | keyboard and mouse |
| `game/src/random.js` | seeded PRNG |
| `game/src/audio.js` | WebAudio sound synthesis |
| `game/src/shots.js` | deterministic screenshot scenes |

## License

MIT
