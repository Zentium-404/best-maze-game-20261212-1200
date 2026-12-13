import { cellId, DIRECTIONS, isOpen } from './maze.js';

export class Fog {
  constructor() { this.explored = new Set(); this.visible = new Set(); this.floorExplored = new Set(); }
  reveal(maze, x, y, radius) {
    this.visible.clear();
    const visited = new Set([cellId(x, y)]), queue = [{ x, y, distance: 0 }];
    for (let i = 0; i < queue.length; i++) {
      const cell = queue[i], id = cellId(cell.x, cell.y);
      this.visible.add(id); this.explored.add(id); this.floorExplored.add(id);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = cell.x + dx, ny = cell.y + dy;
        if (maze.grid[ny]?.[nx] === 1) { this.visible.add(cellId(nx, ny)); this.explored.add(cellId(nx, ny)); }
      }
      if (cell.distance >= radius) continue;
      for (const [dx, dy] of Object.values(DIRECTIONS)) {
        const nx = cell.x + dx, ny = cell.y + dy, nextId = cellId(nx, ny);
        if (isOpen(maze, nx, ny) && !visited.has(nextId)) {
          visited.add(nextId); queue.push({ x: nx, y: ny, distance: cell.distance + 1 });
        }
      }
    }
  }
  percentage(maze) { return Math.round(this.floorExplored.size / maze.floorCount * 100); }
}
