import { CONFIG } from './config.js';

export class DayCycle {
  constructor() {
    this.time = 30; // Start at early day (0 to CONFIG.DAY_DURATION)
  }

  update(dt) {
    this.time += dt;
    if (this.time >= CONFIG.DAY_DURATION) {
      this.time = 0;
    }
  }

  getProgress() {
    return this.time / CONFIG.DAY_DURATION;
  }

  isNight() {
    const p = this.getProgress();
    // Night is from 65% to 100% of the cycle
    return p >= 0.65;
  }

  getLightLevel() {
    const p = this.getProgress();
    // Dawn: 0.55 - 0.65, Day: 0.0 - 0.55, Dusk: 0.55 - 0.65, Night: 0.65 - 1.0
    if (p < 0.55) return 1.0; // Full day
    if (p < 0.65) {
      // Dusk transition
      return 1.0 - (p - 0.55) / 0.1 * 0.65;
    }
    if (p < 0.9) return 0.35; // Deep night ambient light level 0.35 (~65% darkness max)
    // Dawn transition
    return 0.35 + (p - 0.9) / 0.1 * 0.65;
  }

  getTimeString() {
    const totalMinutes = Math.floor(this.getProgress() * 24 * 60);
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    const hStr = String(hours).padStart(2, '0');
    const mStr = String(mins).padStart(2, '0');
    return `${hStr}:${mStr}`;
  }
}
