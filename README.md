[![make.fun · best-maze-game-20261212-1200](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/Zentium-404/best-maze-game-20261212-1200/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200/leaderboard)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/Zentium-404/best-maze-game-20261212-1200/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200)

# Gloam Cartographer

Chart the dark. Carry the light.

An original top-down maze exploration game: cross five shifting chambers, recover their diamond seals, and find your way home by the glowing cyan exit. Built with HTML canvas, vanilla JavaScript ES modules, and locally synthesized sound. No libraries, downloads, or network requests are needed to play.

## Features

- **Procedural mazes:** five increasingly large chambers, from 13 × 13 to 29 × 29, with a fresh layout each expedition.
- **Fog-of-war exploration map:** unknown corridors stay hidden; your minimap fills as you explore, and your footsteps leave a persistent trail.
- **Lantern oil:** collect oil bottles to replenish your light. Low oil reduces sight; an empty lantern ends the expedition.
- **Seals and exits:** recover every diamond seal in a chamber to unlock its glowing exit beacon.
- **Timer and step counter:** track each chamber’s elapsed time, remaining time, steps, seals, and completed levels. Triangle snares cost eight seconds and eighteen oil.
- **Synthesized audio:** oscillator-generated movement, pickup, hazard, and completion sounds, with immediate mute controls.
- **Smooth movement and effects:** interpolated grid movement, particles, subtle screen shake, responsive layout, and touch controls on mobile.
- **Complete expedition flow:** instructions, level-complete and victory screens, automatic pause when the tab is hidden, and one-click restart from pause or game over.

## Controls

| Action | Control |
| --- | --- |
| Move | **WASD** or **arrow keys**; hold to keep walking |
| Pause / resume | **Esc** or **P**, or the Pause / Resume button |
| Toggle sound | **M** or the visible Sound button |
| Begin / continue | The main overlay button, or **Enter** |
| Restart | **Restart expedition** on the pause or game-over overlay |
| Mobile movement | On-screen directional buttons |

Sound is unlocked by your first keypress or a play-button/touch interaction. Returning to a hidden tab leaves the expedition paused until you resume.

## Run locally

Requires **Node.js 22** or newer. From the repository root:

```sh
node serve.ts
```

Open **http://localhost:8080**. The included static server serves `game/` directly at that address; no installation or build step is required.

## Screenshots

### The expedition begins
![Gloam Cartographer title screen and expedition instructions](screenshots/01_cover_title.png)

### Exploring the fog
![Lantern-lit maze exploration with hidden corridors](screenshots/02_fog_exploration.png)

### A growing atlas
![Exploration map and expedition HUD](screenshots/03_map_and_hud.png)

### Deeper chambers
![A larger maze later in the expedition](screenshots/04_deep_chambers.png)

## Source layout

`game/index.html` contains the interface, and `game/style.css` defines its responsive presentation. Modules in `game/src/` separate maze generation, level setup, player movement, fog, rendering, HUD, input, audio, effects, and the main game loop. Every runtime asset and import stays inside `game/`.
