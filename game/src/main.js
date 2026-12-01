import { CONFIG } from './config.js';
import { input } from './input.js';
import { Camera } from './camera.js';
import { World } from './world.js';
import { Player } from './player.js';
import { CreatureManager } from './creatures.js';
import { DayCycle } from './daycycle.js';
import { renderGame } from './render.js';
import { renderHUD } from './hud.js';
import { setupShotScene } from './shots.js';
import { initAudio, playSound } from './audio.js';
import { RECIPES, craftItem } from './crafting.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Fit the canvas to the window so HUD and camera adapt to any capture size.
function fitCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  CONFIG.CANVAS_WIDTH = canvas.width;
  CONFIG.CANVAS_HEIGHT = canvas.height;
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

const seed = 1;
const world = new World(seed);
const player = new Player(CONFIG.WORLD_WIDTH / 2, CONFIG.WORLD_HEIGHT / 2);
const creatureManager = new CreatureManager(seed);
const dayCycle = new DayCycle();
const camera = new Camera();

input.init(canvas);

let gameState = 'title'; // 'title' | 'playing' | 'gameover'
let craftingOpen = false;

// Handle shot setup
const urlParams = new URLSearchParams(window.location.search);
setupShotScene(urlParams, player, world, creatureManager, dayCycle, camera, (state) => {
  gameState = state;
});

if (urlParams.has('shot')) {
  writeShotStats(ctx, world, player, creatureManager, dayCycle, camera, gameState, craftingOpen, urlParams);
}

let lastTime = performance.now();

function gameLoop(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;

  // Handle inputs
  if (input.keysPressed['Enter'] || input.mouse.clicked) {
    initAudio();
    if (gameState === 'title') {
      gameState = 'playing';
    }
  }

  if (input.keysPressed['KeyR'] && gameState === 'gameover') {
    window.location.reload();
  }

  if (input.keysPressed['KeyE']) {
    craftingOpen = !craftingOpen;
  }

  // Hotbar selection 1-9
  for (let i = 1; i <= 9; i++) {
    if (input.keysPressed[`Digit${i}`]) {
      player.inventory.selectedSlot = i - 1;
    }
  }

  // Crafting via 1-4 keys when crafting menu open
  if (craftingOpen) {
    for (let i = 1; i <= RECIPES.length; i++) {
      if (input.keysPressed[`Digit${i}`] || input.keysPressed[`Numpad${i}`]) {
        craftItem(player.inventory, RECIPES[i - 1]);
        playSound('craft');
      }
    }
  }

  // Mouse click interaction (gather / attack / place)
  if (input.mouse.clicked && gameState === 'playing' && !craftingOpen) {
    const mouseWorld = camera.toWorld(input.mouse.x, input.mouse.y);
    player.interact(world, mouseWorld);
  }

  // Game updates
  if (gameState === 'playing') {
    dayCycle.update(dt);
    player.update(input, dt, world, creatureManager.creatures);
    creatureManager.update(dt, player, dayCycle, world);
    camera.update(player, input.mouse, dt);

    if (player.health <= 0) {
      gameState = 'gameover';
    }
  }

  // Rendering
  renderGame(ctx, world, player, creatureManager, dayCycle, camera);
  renderHUD(ctx, player, dayCycle, gameState, craftingOpen);

  if (urlParams.has('shot')) {
    writeShotStats(ctx, world, player, creatureManager, dayCycle, camera, gameState, craftingOpen, urlParams);
  }

  input.clearFrame();
  requestAnimationFrame(gameLoop);
}

// Render the current frame into the stats div: luminance of the central 80%,
// plus a JPEG data URL of the frame when fmt=jpg (for the screenshot tool).
function writeShotStats(ctx, world, player, creatureManager, dayCycle, camera, gameState, craftingOpen, urlParams) {
  renderGame(ctx, world, player, creatureManager, dayCycle, camera);
  renderHUD(ctx, player, dayCycle, gameState, craftingOpen);
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const sx = Math.floor(w * 0.1);
  const sy = Math.floor(h * 0.1);
  const sw = Math.floor(w * 0.8);
  const sh = Math.floor(h * 0.8);
  const imgData = ctx.getImageData(sx, sy, sw, sh);
  const data = imgData.data;
  let totalLuma = 0;
  let countAbove60 = 0;
  const totalPixels = data.length / 4;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i+1];
    const b = data[i+2];
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    totalLuma += luma;
    if (luma >= 60) countAbove60++;
  }
  const meanLuma = totalLuma / totalPixels;
  const pctAbove60 = countAbove60 / totalPixels;

  const stats = { meanLuma, pctAbove60, shot: urlParams.get('shot') };
  if (urlParams.get('fmt') === 'jpg') {
    const q = Math.min(0.95, Math.max(0.3, parseFloat(urlParams.get('q') || '0.85')));
    stats.jpeg = ctx.canvas.toDataURL('image/jpeg', q);
  }

  let statsEl = document.getElementById('luma-stats');
  if (!statsEl) {
    statsEl = document.createElement('div');
    statsEl.id = 'luma-stats';
    statsEl.style.display = 'none';
    document.body.appendChild(statsEl);
  }
  statsEl.textContent = JSON.stringify(stats);
}

requestAnimationFrame(gameLoop);
