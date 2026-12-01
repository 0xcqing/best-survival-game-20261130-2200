import { CONFIG } from './config.js';
import { Inventory } from './inventory.js';
import { playSound } from './audio.js';

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 20;
    this.speed = CONFIG.PLAYER_SPEED;
    this.health = CONFIG.PLAYER_MAX_HEALTH;
    this.maxHealth = CONFIG.PLAYER_MAX_HEALTH;
    this.hunger = CONFIG.PLAYER_MAX_HUNGER;
    this.maxHunger = CONFIG.PLAYER_MAX_HUNGER;
    this.inventory = new Inventory(9);
    this.facing = { x: 1, y: 0 };
    this.attackCooldown = 0;
    this.isAttacking = false;
    this.attackAnimTimer = 0;
  }

  update(input, dt, world, creatures) {
    // Movement
    let dx = 0;
    let dy = 0;
    if (input.keys['KeyW'] || input.keys['ArrowUp']) dy -= 1;
    if (input.keys['KeyS'] || input.keys['ArrowDown']) dy += 1;
    if (input.keys['KeyA'] || input.keys['ArrowLeft']) dx -= 1;
    if (input.keys['KeyD'] || input.keys['ArrowRight']) dx += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      this.facing.x = dx;
      this.facing.y = dy;

      this.x += dx * this.speed * dt;
      this.y += dy * this.speed * dt;

      // World bounds collision
      this.x = Math.max(this.radius, Math.min(CONFIG.WORLD_WIDTH - this.radius, this.x));
      this.y = Math.max(this.radius, Math.min(CONFIG.WORLD_HEIGHT - this.radius, this.y));

      // Tree / Rock collision
      for (const tree of world.trees) {
        const dist = Math.hypot(this.x - tree.x, this.y - tree.y);
        if (dist < this.radius + tree.radius) {
          const overlap = (this.radius + tree.radius) - dist;
          const nx = (this.x - tree.x) / dist;
          const ny = (this.y - tree.y) / dist;
          this.x += nx * overlap;
          this.y += ny * overlap;
        }
      }

      for (const rock of world.rocks) {
        const dist = Math.hypot(this.x - rock.x, this.y - rock.y);
        if (dist < this.radius + rock.radius) {
          const overlap = (this.radius + rock.radius) - dist;
          const nx = (this.x - rock.x) / dist;
          const ny = (this.y - rock.y) / dist;
          this.x += nx * overlap;
          this.y += ny * overlap;
        }
      }

      for (const st of world.structures) {
        if (st.type === 'wall') {
          const dist = Math.hypot(this.x - st.x, this.y - st.y);
          if (dist < this.radius + st.radius) {
            const overlap = (this.radius + st.radius) - dist;
            const nx = (this.x - st.x) / dist;
            const ny = (this.y - st.y) / dist;
            this.x += nx * overlap;
            this.y += ny * overlap;
          }
        }
      }
    }

    // Hunger drain
    this.hunger -= CONFIG.HUNGER_DRAIN_RATE * dt;
    if (this.hunger <= 0) {
      this.hunger = 0;
      this.health -= 5 * dt; // Starve damage
    }

    if (this.health <= 0) {
      this.health = 0;
    }

    // Attack cooldown
    if (this.attackCooldown > 0) {
      this.attackCooldown -= dt;
    }
    if (this.attackAnimTimer > 0) {
      this.attackAnimTimer -= dt;
    }
  }

  interact(world, mouseWorldPos) {
    const activeSlot = this.inventory.getSelectedItem();

    // If structure selected in hotbar
    if (activeSlot && activeSlot.item && (activeSlot.item === 'campfire' || activeSlot.item === 'wall')) {
      const dist = Math.hypot(this.x - mouseWorldPos.x, this.y - mouseWorldPos.y);
      if (dist < 180) {
        world.addStructure(activeSlot.item, mouseWorldPos.x, mouseWorldPos.y);
        this.inventory.remove(activeSlot.item, 1);
        playSound('craft');
        return;
      }
    }

    // If consumable selected
    if (activeSlot && activeSlot.item === 'berry') {
      this.hunger = Math.min(this.maxHunger, this.hunger + 25);
      this.health = Math.min(this.maxHealth, this.health + 10);
      this.inventory.remove('berry', 1);
      playSound('eat');
      return;
    }

    // Gather resources or attack
    let acted = false;

    // Check berry bushes
    for (const b of world.berries) {
      if (b.hasBerries && Math.hypot(this.x - b.x, this.y - b.y) < 65) {
        b.hasBerries = false;
        this.inventory.add('berry', 2);
        playSound('gather');
        acted = true;
        // respawn berries later
        setTimeout(() => { b.hasBerries = true; }, 30000);
        break;
      }
    }

    if (!acted) {
      // Check trees for wood
      for (const t of world.trees) {
        if (Math.hypot(this.x - t.x, this.y - t.y) < 70) {
          t.health -= 25;
          playSound('gather');
          if (t.health <= 0) {
            this.inventory.add('wood', 5);
            t.x = -9999; // remove
          }
          acted = true;
          break;
        }
      }
    }

    if (!acted) {
      // Check rocks for stone
      for (const r of world.rocks) {
        if (Math.hypot(this.x - r.x, this.y - r.y) < 70) {
          r.health -= 35;
          playSound('gather');
          if (r.health <= 0) {
            this.inventory.add('stone', 4);
            r.x = -9999; // remove
          }
          acted = true;
          break;
        }
      }
    }
  }
}
