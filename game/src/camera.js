import { CONFIG } from './config.js';

export class Camera {
  constructor() {
    this.x = CONFIG.WORLD_WIDTH / 2;
    this.y = CONFIG.WORLD_HEIGHT / 2;
    this.targetX = this.x;
    this.targetY = this.y;
    this.zoom = 1.0;
  }

  update(player, mouse, dt) {
    // Lookahead towards mouse slightly
    const lookAheadX = (mouse.x - CONFIG.CANVAS_WIDTH / 2) * 0.25;
    const lookAheadY = (mouse.y - CONFIG.CANVAS_HEIGHT / 2) * 0.25;

    this.targetX = player.x + lookAheadX;
    this.targetY = player.y + lookAheadY;

    // Smooth lerp
    const lerpFactor = Math.min(1, dt * 6);
    this.x += (this.targetX - this.x) * lerpFactor;
    this.y += (this.targetY - this.y) * lerpFactor;

    // Clamp to world bounds
    const halfW = CONFIG.CANVAS_WIDTH / 2;
    const halfH = CONFIG.CANVAS_HEIGHT / 2;
    this.x = Math.max(halfW, Math.min(CONFIG.WORLD_WIDTH - halfW, this.x));
    this.y = Math.max(halfH, Math.min(CONFIG.WORLD_HEIGHT - halfH, this.y));
  }

  toScreen(wx, wy) {
    return {
      x: wx - this.x + CONFIG.CANVAS_WIDTH / 2,
      y: wy - this.y + CONFIG.CANVAS_HEIGHT / 2
    };
  }

  toWorld(sx, sy) {
    return {
      x: sx - CONFIG.CANVAS_WIDTH / 2 + this.x,
      y: sy - CONFIG.CANVAS_HEIGHT / 2 + this.y
    };
  }
}
