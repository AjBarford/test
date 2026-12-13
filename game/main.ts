import type { GameEngine } from './GameEngine';
import { MainMenuController } from './ui/mainMenuController';
import type { GamePhase } from './types';

const canvas = document.querySelector<HTMLCanvasElement>('#game-canvas');
const phaseBadge = document.querySelector<HTMLElement>('#phase-badge');
const phaseCaption = document.querySelector<HTMLElement>('#phase-caption');
const helpDialog = document.querySelector<HTMLDialogElement>('#help-dialog');
const launchCard = document.querySelector<HTMLElement>('#launch-card');
const launchButton = document.querySelector<HTMLButtonElement>('#launch-button');
const launchError = document.querySelector<HTMLElement>('#launch-error');
const mainMenuElement = document.querySelector<HTMLElement>('#main-menu');

if (!canvas || !phaseBadge || !phaseCaption || !helpDialog || !launchCard || !launchButton || !launchError || !mainMenuElement) {
  throw new Error('Gridiron Blitz could not initialize: a required page element is missing.');
}

canvas.width = 960;
canvas.height = 540;
canvas.tabIndex = 0;

const context = canvas.getContext('2d');
if (!context) throw new Error('Gridiron Blitz could not initialize a 2D canvas.');

let game: GameEngine | null = null;
let loading = false;
let frameId = 0;
let lastFrame = 0;
let lastPhase: GamePhase | null = null;
const mainMenu = new MainMenuController(mainMenuElement, (id) => {
  if (!game) return;
  if (id === 'highlights' || id === 'sign-out') game.activateMainMenuAction(id);
  else game.activateMainMenuOption(id);
});

function frame(timestamp: number): void {
  if (!game) return;
  const dt = lastFrame ? Math.min(0.05, (timestamp - lastFrame) / 1000) : 0;
  lastFrame = timestamp;
  game.update(dt);
  game.render();

  const phase = game.getPhase();
  mainMenu.update(game.getMainMenuView());
  if (phase !== lastPhase) {
    phaseBadge.textContent = phase.replaceAll('_', ' ').toUpperCase();
    phaseCaption.textContent = phase === 'main_menu'
      ? 'Choose Play Now, Franchise, Career, Practice, or another mode.'
      : phase === 'live' || phase === 'pass_mode' || phase === 'ball_in_air'
        ? 'LIVE PLAY · ESC TO PAUSE'
        : phase === 'game_over'
          ? 'FINAL WHISTLE · START ANOTHER GAME FROM THE MENU'
          : 'GRIDIRON BLITZ · PLAY NOW, FRANCHISE, CAREER & MORE';
    lastPhase = phase;
  }
  frameId = requestAnimationFrame(frame);
}

async function launchGame(): Promise<void> {
  if (loading || game) return;
  loading = true;
  launchButton.disabled = true;
  launchButton.textContent = 'LOADING GAME...';
  launchError.textContent = '';
  try {
    const [{ GameEngine }, context] = await Promise.all([
      import('./GameEngine'),
      Promise.resolve(canvas.getContext('2d')),
    ]);
    if (!context) throw new Error('Your browser could not create the game canvas.');
    game = new GameEngine(canvas, context);
    game.skipToMainMenu('COACH', true);
    launchCard.classList.add('is-hidden');
    frameId = requestAnimationFrame(frame);
  } catch (error) {
    launchButton.disabled = false;
    launchButton.textContent = 'TRY AGAIN';
    launchError.textContent = error instanceof Error ? error.message : 'The game failed to load.';
    console.error('Gridiron Blitz failed to load:', error);
  } finally {
    loading = false;
  }
}

function canvasPoint(event: PointerEvent): { x: number; y: number } {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - bounds.left) * canvas.width / bounds.width,
    y: (event.clientY - bounds.top) * canvas.height / bounds.height,
  };
}

canvas.addEventListener('pointermove', (event) => {
  if (!game) return;
  const point = canvasPoint(event);
  game.onMouseMove(point.x, point.y);
});
canvas.addEventListener('pointerdown', (event) => {
  if (!game || event.button !== 0) return;
  event.preventDefault();
  canvas.focus();
  canvas.setPointerCapture(event.pointerId);
  const point = canvasPoint(event);
  game.onMouseDown(point.x, point.y, 0);
});
canvas.addEventListener('pointerup', (event) => {
  if (!game || event.button !== 0) return;
  const point = canvasPoint(event);
  game.onMouseUp(point.x, point.y, 0);
});
canvas.addEventListener('pointercancel', () => game?.onMouseUp(0, 0, 0));
canvas.addEventListener('contextmenu', (event) => event.preventDefault());

const touchKeys = [...document.querySelectorAll<HTMLButtonElement>('[data-key]')];
for (const button of touchKeys) {
  const key = button.dataset.key;
  if (!key) continue;
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    game?.injectKeyDown(key);
  });
  const release = () => game?.injectKeyUp(key);
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);
}

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-action]')) {
  button.addEventListener('click', () => {
    if (!game) return;
    switch (button.dataset.action) {
      case 'snap':
        game.injectSnap();
        break;
      case 'pass':
        game.injectPassDown(790, 270);
        game.injectPassUp(790, 270);
        break;
      case 'juke':
        game.injectJuke(0);
        break;
      case 'switch':
        game.injectSwitchDefender();
        break;
    }
  });
}

document.querySelector<HTMLButtonElement>('#fullscreen-button')?.addEventListener('click', async () => {
  if (document.fullscreenElement) await document.exitFullscreen();
  else await document.querySelector<HTMLElement>('.game-shell')?.requestFullscreen();
});
launchButton.addEventListener('click', launchGame);
document.querySelector<HTMLButtonElement>('#help-button')?.addEventListener('click', () => helpDialog.showModal());
helpDialog.addEventListener('click', (event) => {
  if (event.target === helpDialog) helpDialog.close();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    game?.releaseAllInputs();
    for (const button of touchKeys) {
      const key = button.dataset.key;
      if (key) game?.injectKeyUp(key);
    }
  }
});
window.addEventListener('blur', () => game?.releaseAllInputs());

frameId = requestAnimationFrame(frame);
window.addEventListener('pagehide', () => {
  cancelAnimationFrame(frameId);
  game?.destroy();
}, { once: true });
