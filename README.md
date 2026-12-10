# Gridiron Blitz

Gridiron Blitz is a pixel-art American football game built around the existing `game/GameEngine.ts` simulation, player sprites, playbook, teams, franchise, career, and save systems. Franchise, roster, era, and career logic remains in its existing focused modules; the new browser entry is only a responsive shell and input bridge.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite and choose **Play as Guest**. The full game engine is loaded only when you start, then every existing mode is available from the in-game menu.

The GitHub Pages workflow publishes the game at `https://ajbarford.github.io/test/` when the game changes are pushed to `main`.

## Controls

- **Move:** WASD or arrow keys
- **Sprint:** Shift
- **Snap / pass:** Space / Enter
- **Juke:** J or L
- **Pause:** Escape
- **Touch:** on-screen movement and action buttons appear on narrow screens

## Layout

- `game/GameEngine.ts` — the complete game simulation and in-game screens
- `game/main.ts` — browser input, rendering loop, and mobile-control bridge
- `game/app.css` — responsive app shell around the game canvas
- `game/v2/` — modular engine workbench; it is separate from the main game

Run `npm run build` to create the production bundle in `dist/`.
