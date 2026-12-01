import { CONFIG } from './config.js';
import { createRng } from './random.js';

export class World {
  constructor(seed = 1) {
    this.rng = createRng(seed);
    this.trees = [];
    this.rocks = [];
    this.berries = [];
    this.structures = [];
    this.generate();
  }

  generate() {
    // Generate trees
    for (let i = 0; i < 180; i++) {
      this.trees.push({
        x: this.rng.range(100, CONFIG.WORLD_WIDTH - 100),
        y: this.rng.range(100, CONFIG.WORLD_HEIGHT - 100),
        radius: 35,
        health: 50,
        maxHealth: 50
      });
    }

    // Generate rocks
    for (let i = 0; i < 100; i++) {
      this.rocks.push({
        x: this.rng.range(100, CONFIG.WORLD_WIDTH - 100),
        y: this.rng.range(100, CONFIG.WORLD_HEIGHT - 100),
        radius: 28,
        health: 70,
        maxHealth: 70
      });
    }

    // Generate berry bushes
    for (let i = 0; i < 90; i++) {
      this.berries.push({
        x: this.rng.range(100, CONFIG.WORLD_WIDTH - 100),
        y: this.rng.range(100, CONFIG.WORLD_HEIGHT - 100),
        radius: 22,
        hasBerries: true
      });
    }
  }

  addStructure(type, x, y) {
    this.structures.push({
      type, // 'campfire' | 'wall'
      x,
      y,
      radius: type === 'wall' ? 30 : 25,
      health: type === 'wall' ? 100 : 50,
      lit: type === 'campfire' ? true : false
    });
  }
}
