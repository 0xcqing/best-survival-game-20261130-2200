# AETHELGARD: Survival in the Untamed Wilds

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/0xcqing/best-survival-game-20261130-2200/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/0xcqing/best-survival-game-20261130-2200/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

A top-down 2D survival experience crafted for the [make.fun best-survival-game bounty](https://make.fun/c/best-survival-game-20261130-2200).

Survive the harsh wilderness by gathering vital resources (wood, stone, berries) by day, establishing defensive structures and campfires, and fighting off relentless predators when night falls. Manage health, hunger, and lighting to stay alive.

## How to Play

Start the local server:
```bash
node serve.ts
```
Then navigate to `http://localhost:8080` in your desktop browser.

### Controls
- **WASD / Arrow Keys** — Movement
- **Mouse** — Gather resources, attack, and place structures
- **E** — Toggle crafting menu
- **1–9** — Select hotbar items / craft recipes

## Hand-In & Packaging

Package the game and generate submission dossiers via `main.ts`:
```bash
$env:MAKEFUN_OUTPUT_DIR="out"; node main.ts
```

## Project Architecture

| File Path | Description |
| --- | --- |
| `game/index.html` | HTML document shell and ES module entrypoint |
| `game/src/main.js` | Main game loop, state management, and luma statistics extraction |
| `game/src/config.js` | Global tuning constants and game balance parameters |
| `game/src/world.js` | Procedural terrain generation and resource placement |
| `game/src/player.js` | Player movement, stats, and interaction handling |
| `game/src/creatures.js` | AI behavior for grazers and nocturnal predators |
| `game/src/daycycle.js` | Day-night progression and ambient lighting |
| `game/src/items.js` | Item definitions and registry |
| `game/src/inventory.js` | Player inventory and hotbar logic |
| `game/src/crafting.js` | Crafting recipes and item creation |
| `game/src/hud.js` | User interface (bars, clock, hotbar, crafting overlay) |
| `game/src/render.js` | Canvas rendering for world, entities, and lights |
| `game/src/camera.js` | Smooth follow camera |
| `game/src/input.js` | Keyboard and mouse input polling |
| `game/src/random.js` | Seeded pseudo-random number generator |
| `game/src/audio.js` | Procedural WebAudio sound synthesizer |
| `game/src/shots.js` | Deterministic scenario setup for screenshot capture |

## License

MIT License.
