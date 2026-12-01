import { CONFIG } from './config.js';
import { createRng } from './random.js';
import { playSound } from './audio.js';

export class CreatureManager {
  constructor(seed = 1) {
    this.rng = createRng(seed + 99);
    this.creatures = [];
    this.spawnInitial();
  }

  spawnInitial() {
    // Day grazers (Hoppers)
    for (let i = 0; i < 15; i++) {
      this.creatures.push({
        type: 'grazer',
        x: this.rng.range(200, CONFIG.WORLD_WIDTH - 200),
        y: this.rng.range(200, CONFIG.WORLD_HEIGHT - 200),
        radius: 16,
        speed: 80,
        health: 30,
        vx: 0,
        vy: 0,
        timer: this.rng.range(0, 5)
      });
    }

    // Night predators (Gloomstalkers)
    for (let i = 0; i < 12; i++) {
      this.creatures.push({
        type: 'predator',
        x: this.rng.range(300, CONFIG.WORLD_WIDTH - 300),
        y: this.rng.range(300, CONFIG.WORLD_HEIGHT - 300),
        radius: 22,
        speed: 130,
        health: 60,
        vx: 0,
        vy: 0,
        timer: this.rng.range(0, 5)
      });
    }
  }

  update(dt, player, dayCycle, world) {
    const isNight = dayCycle.isNight();

    for (let c of this.creatures) {
      if (c.type === 'grazer') {
        // Harmless day critters wander around
        c.timer -= dt;
        if (c.timer <= 0) {
          c.timer = this.rng.range(2, 6);
          const angle = this.rng.range(0, Math.PI * 2);
          c.vx = Math.cos(angle) * c.speed;
          c.vy = Math.sin(angle) * c.speed;
        }
        c.x += c.vx * dt;
        c.y += c.vy * dt;
      } else if (c.type === 'predator') {
        // Night predators chase player when night falls, avoid campfires
        let targetX = player.x;
        let targetY = player.y;

        // Check nearest campfire
        for (const st of world.structures) {
          if (st.type === 'campfire' && st.lit) {
            const distToFire = Math.hypot(c.x - st.x, c.y - st.y);
            if (distToFire < 220) {
              // Flee from fire slightly
              targetX = c.x + (c.x - st.x);
              targetY = c.y + (c.y - st.y);
            }
          }
        }

        const distToPlayer = Math.hypot(player.x - c.x, player.y - c.y);
        if (isNight || distToPlayer < 400) {
          const angle = Math.atan2(targetY - c.y, targetX - c.x);
          c.x += Math.cos(angle) * c.speed * dt;
          c.y += Math.sin(angle) * c.speed * dt;

          // Attack player if close
          if (distToPlayer < c.radius + player.radius) {
            player.health -= 15 * dt;
            playSound('hurt');
          }
        } else {
          // Wander during day
          c.timer -= dt;
          if (c.timer <= 0) {
            c.timer = this.rng.range(3, 7);
            const angle = this.rng.range(0, Math.PI * 2);
            c.vx = Math.cos(angle) * (c.speed * 0.5);
            c.vy = Math.sin(angle) * (c.speed * 0.5);
          }
          c.x += c.vx * dt;
          c.y += c.vy * dt;
        }
      }

      // Clamp to world
      c.x = Math.max(c.radius, Math.min(CONFIG.WORLD_WIDTH - c.radius, c.x));
      c.y = Math.max(c.radius, Math.min(CONFIG.WORLD_HEIGHT - c.radius, c.y));
    }
  }
}
