import { CONFIG } from './config.js';

export function setupShotScene(urlParams, player, world, creatureManager, dayCycle, camera, setState) {
  const shotType = urlParams.get('shot');
  const seedParam = urlParams.get('seed');
  const seedVal = seedParam ? parseInt(seedParam, 10) : 1;

  if (!shotType) return;

  setState('playing');
  player.x = 1600;
  player.y = 1600;
  camera.x = player.x;
  camera.y = player.y;

  switch (shotType) {
    case 'start':
      setState('title');
      dayCycle.time = 90;
      break;

    case 'day':
      dayCycle.time = (12.5 / 24) * CONFIG.DAY_DURATION;
      player.inventory.add('wood', 15);
      player.inventory.add('stone', 10);
      player.inventory.add('berry', 5);
      world.addStructure('campfire', player.x + 90, player.y);
      world.addStructure('wall', player.x - 70, player.y);
      creatureManager.creatures.push(
        { type: 'grazer', x: player.x + 200, y: player.y - 120, radius: 20, speed: 80, health: 50, vx: 0, vy: 0, timer: 0 },
        { type: 'grazer', x: player.x - 180, y: player.y + 150, radius: 20, speed: 80, health: 50, vx: 0, vy: 0, timer: 0 }
      );
      break;

    case 'night':
      dayCycle.time = (21 / 24) * CONFIG.DAY_DURATION;
      world.addStructure('campfire', player.x, player.y - 60);
      creatureManager.creatures.push(
        { type: 'predator', x: player.x + 180, y: player.y + 90, radius: 22, speed: 100, health: 60, vx: 0, vy: 0, timer: 0 },
        { type: 'predator', x: player.x - 170, y: player.y - 100, radius: 22, speed: 100, health: 60, vx: 0, vy: 0, timer: 0 },
        { type: 'predator', x: player.x + 40, y: player.y + 200, radius: 22, speed: 100, health: 60, vx: 0, vy: 0, timer: 0 }
      );
      break;

    case 'camp':
      dayCycle.time = (19.5 / 24) * CONFIG.DAY_DURATION;
      world.addStructure('campfire', player.x, player.y);
      const wallOffsets = [
        [-70, -70], [0, -70], [70, -70],
        [-70, 0], [70, 0],
        [-70, 70], [0, 70], [70, 70]
      ];
      for (const [offsetX, offsetY] of wallOffsets) {
        world.addStructure('wall', player.x + offsetX, player.y + offsetY);
      }
      player.inventory.add('wood', 25);
      player.inventory.add('stone', 20);
      creatureManager.creatures.push(
        { type: 'predator', x: player.x + 160, y: player.y - 30, radius: 22, speed: 100, health: 60, vx: 0, vy: 0, timer: 0 }
      );
      break;
  }
}

window.addEventListener('error', (event) => {
  const canvasElem = document.getElementById('gameCanvas');
  if (!canvasElem) return;
  const ctx2d = canvasElem.getContext('2d');
  if (!ctx2d) return;
  ctx2d.fillStyle = 'red';
  ctx2d.fillRect(0, 0, canvasElem.width, 100);
  ctx2d.fillStyle = 'white';
  ctx2d.font = '16px monospace';
  ctx2d.fillText(`ERROR: ${event.message}`, 20, 50);
});
