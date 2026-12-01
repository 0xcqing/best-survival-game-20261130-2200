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

const canvasElement = document.getElementById('gameCanvas');
const drawingContext = canvasElement.getContext('2d');

function fitCanvas() {
  canvasElement.width = window.innerWidth;
  canvasElement.height = window.innerHeight;
  CONFIG.CANVAS_WIDTH = canvasElement.width;
  CONFIG.CANVAS_HEIGHT = canvasElement.height;
}

fitCanvas();
window.addEventListener('resize', fitCanvas);

const simulationSeed = 1;
const gameWorld = new World(simulationSeed);
const playerEntity = new Player(CONFIG.WORLD_WIDTH / 2, CONFIG.WORLD_HEIGHT / 2);
const creatureSys = new CreatureManager(simulationSeed);
const sunCycle = new DayCycle();
const viewCamera = new Camera();

input.init(canvasElement);

let currentGameState = 'title';
let isCraftingActive = false;

const queryParameters = new URLSearchParams(window.location.search);
setupShotScene(queryParameters, playerEntity, gameWorld, creatureSys, sunCycle, viewCamera, (newState) => {
  currentGameState = newState;
});

if (queryParameters.has('shot')) {
  writeShotStats(drawingContext, gameWorld, playerEntity, creatureSys, sunCycle, viewCamera, currentGameState, isCraftingActive, queryParameters);
}

let previousTimestamp = performance.now();

function runGameLoop(timestamp) {
  const deltaTime = Math.min(0.1, (timestamp - previousTimestamp) / 1000);
  previousTimestamp = timestamp;

  if (input.keysPressed['Enter'] || input.mouse.clicked) {
    initAudio();
    if (currentGameState === 'title') {
      currentGameState = 'playing';
    }
  }

  if (input.keysPressed['KeyR'] && currentGameState === 'gameover') {
    window.location.reload();
  }

  if (input.keysPressed['KeyE']) {
    isCraftingActive = !isCraftingActive;
  }

  for (let slotIdx = 1; slotIdx <= 9; slotIdx++) {
    if (input.keysPressed[`Digit${slotIdx}`]) {
      playerEntity.inventory.selectedSlot = slotIdx - 1;
    }
  }

  if (isCraftingActive) {
    for (let recipeIdx = 1; recipeIdx <= RECIPES.length; recipeIdx++) {
      if (input.keysPressed[`Digit${recipeIdx}`] || input.keysPressed[`Numpad${recipeIdx}`]) {
        craftItem(playerEntity.inventory, RECIPES[recipeIdx - 1]);
        playSound('craft');
      }
    }
  }

  if (input.mouse.clicked && currentGameState === 'playing' && !isCraftingActive) {
    const worldCoords = viewCamera.toWorld(input.mouse.x, input.mouse.y);
    playerEntity.interact(gameWorld, worldCoords);
  }

  if (currentGameState === 'playing') {
    if (!queryParameters.has('shot')) {
      sunCycle.update(deltaTime);
      playerEntity.update(input, deltaTime, gameWorld, creatureSys.creatures);
      creatureSys.update(deltaTime, playerEntity, sunCycle, gameWorld);
    }
    viewCamera.update(playerEntity, input.mouse, deltaTime);

    if (playerEntity.health <= 0) {
      currentGameState = 'gameover';
    }
  }

  renderGame(drawingContext, gameWorld, playerEntity, creatureSys, sunCycle, viewCamera);
  renderHUD(drawingContext, playerEntity, sunCycle, currentGameState, isCraftingActive);

  if (queryParameters.has('shot')) {
    writeShotStats(drawingContext, gameWorld, playerEntity, creatureSys, sunCycle, viewCamera, currentGameState, isCraftingActive, queryParameters);
  }

  input.clearFrame();
  requestAnimationFrame(runGameLoop);
}

function writeShotStats(ctx, world, player, creatureManager, dayCycle, camera, gameState, craftingOpen, urlParams) {
  renderGame(ctx, world, player, creatureManager, dayCycle, camera);
  renderHUD(ctx, player, dayCycle, gameState, craftingOpen);
  
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const regionX = Math.floor(width * 0.1);
  const regionY = Math.floor(height * 0.1);
  const regionW = Math.floor(width * 0.8);
  const regionH = Math.floor(height * 0.8);
  
  const pixelData = ctx.getImageData(regionX, regionY, regionW, regionH).data;
  let accumulatedLuma = 0;
  let brightPixelCount = 0;
  const totalPixels = pixelData.length / 4;

  for (let idx = 0; idx < pixelData.length; idx += 4) {
    const red = pixelData[idx];
    const green = pixelData[idx + 1];
    const blue = pixelData[idx + 2];
    const luminance = 0.299 * red + 0.587 * green + 0.114 * blue;
    accumulatedLuma += luminance;
    if (luminance >= 60) {
      brightPixelCount++;
    }
  }

  const meanLuma = accumulatedLuma / totalPixels;
  const pctAbove60 = brightPixelCount / totalPixels;

  const statsPayload = { meanLuma, pctAbove60, shot: urlParams.get('shot') };
  if (urlParams.get('fmt') === 'jpg') {
    const qualityParam = parseFloat(urlParams.get('q') || '0.85');
    const clampedQuality = Math.min(0.95, Math.max(0.3, qualityParam));
    statsPayload.jpeg = ctx.canvas.toDataURL('image/jpeg', clampedQuality);
  }

  let statsDom = document.getElementById('luma-stats');
  if (!statsDom) {
    statsDom = document.createElement('div');
    statsDom.id = 'luma-stats';
    statsDom.style.display = 'none';
    document.body.appendChild(statsDom);
  }
  statsDom.textContent = JSON.stringify(statsPayload);
}

requestAnimationFrame(runGameLoop);
