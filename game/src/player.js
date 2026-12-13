import { DIRECTIONS, isOpen } from './maze.js';

export class Player {
  constructor(start) {
    this.x = start.x; this.y = start.y;
    this.fromX = this.x; this.fromY = this.y;
    this.drawX = this.x; this.drawY = this.y;
    this.progress = 1; this.duration = 0.115;
    this.steps = 0; this.trail = new Set();
  }
  move(direction, maze) {
    if (this.progress < 1 || !DIRECTIONS[direction]) return false;
    const [dx, dy] = DIRECTIONS[direction];
    if (!isOpen(maze, this.x + dx, this.y + dy)) return false;
    this.fromX = this.x; this.fromY = this.y;
    this.x += dx; this.y += dy;
    this.progress = 0;
    return true;
  }
  update(dt, onArrive) {
    if (this.progress >= 1) return;
    this.progress = Math.min(1, this.progress + dt / this.duration);
    // Smoothstep gives each step a soft landing without delaying input.
    const t = this.progress * this.progress * (3 - 2 * this.progress);
    this.drawX = this.fromX + (this.x - this.fromX) * t;
    this.drawY = this.fromY + (this.y - this.fromY) * t;
    if (this.progress === 1) { this.steps++; onArrive(); }
  }
}
