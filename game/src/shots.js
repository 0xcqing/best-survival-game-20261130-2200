import { CONFIG } from './config.js';

export function setupShotScene(urlParams, player, world, creatureManager, dayCycle, camera, setState) {
  const shot = urlParams.get('shot');
  const seedParam = urlParams.get('seed');
  const seed = seedParam ? parseInt(seedParam, 10) : 1;

  if (shot) {
    setState('playing');
    player.x = 1600;
    player.y = 1600;
    camera.x = player.x;
    camera.y = player.y;

    if (shot === 'start') {
      setState('title');
      dayCycle.time = 90; // Midday backdrop behind title
    } else if (shot === 'day') {
      dayCycle.time = (12.5 / 24) * CONFIG.DAY_DURATION; // Bright midday (12:30)
      player.inventory.add('wood', 15);
      player.inventory.add('stone', 10);
      player.inventory.add('berry', 5);
      world.addStructure('campfire', player.x + 90, player.y);
      world.addStructure('wall', player.x - 70, player.y);
      // Add a couple of grazers around
      creatureManager.creatures.push({
        type: 'grazer',
        x: player.x + 200,
        y: player.y - 120,
        radius: 20,
        speed: 80,
        health: 50,
        vx: 0,
        vy: 0,
        timer: 0
      });
      creatureManager.creatures.push({
        type: 'grazer',
        x: player.x - 180,
        y: player.y + 150,
        radius: 20,
        speed: 80,
        health: 50,
        vx: 0,
        vy: 0,
        timer: 0
      });
    } else if (shot === 'night') {
      dayCycle.time = (21 / 24) * CONFIG.DAY_DURATION; // Deep night (21:00)
      world.addStructure('campfire', player.x, player.y - 60);
      // Spawn 2-3 predators stalking at the edge of the light radius with glowing eyes
      creatureManager.creatures.push({
        type: 'predator',
        x: player.x + 180,
        y: player.y + 90,
        radius: 22,
        speed: 100,
        health: 60,
        vx: 0,
        vy: 0,
        timer: 0
      });
      creatureManager.creatures.push({
        type: 'predator',
        x: player.x - 170,
        y: player.y - 100,
        radius: 22,
        speed: 100,
        health: 60,
        vx: 0,
        vy: 0,
        timer: 0
      });
      creatureManager.creatures.push({
        type: 'predator',
        x: player.x + 40,
        y: player.y + 200,
        radius: 22,
        speed: 100,
        health: 60,
        vx: 0,
        vy: 0,
        timer: 0
      });
    } else if (shot === 'camp') {
      dayCycle.time = (19.5 / 24) * CONFIG.DAY_DURATION; // Dusk / night (19:30)
      world.addStructure('campfire', player.x, player.y);
      // Enclosed wall base built (several wall segments)
      const offsets = [
        [-70, -70], [0, -70], [70, -70],
        [-70, 0], [70, 0],
        [-70, 70], [0, 70], [70, 70]
      ];
      for (const [ox, oy] of offsets) {
        world.addStructure('wall', player.x + ox, player.y + oy);
      }
      player.inventory.add('wood', 25);
      player.inventory.add('stone', 20);
      // Predator outside the walls, visible through the light
      creatureManager.creatures.push({
        type: 'predator',
        x: player.x + 160,
        y: player.y - 30,
        radius: 22,
        speed: 100,
        health: 60,
        vx: 0,
        vy: 0,
        timer: 0
      });
    }
  }
}

// Error overlay for screenshots debugging
window.addEventListener('error', (e) => {
  const canvas = document.getElementById('gameCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = 'red';
      ctx.fillRect(0, 0, canvas.width, 100);
      ctx.fillStyle = 'white';
      ctx.font = '16px monospace';
      ctx.fillText(`ERROR: ${e.message}`, 20, 50);
    }
  }
});
