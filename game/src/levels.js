import { generateMaze, distancesFrom, cellId, DIRECTIONS, isOpen } from './maze.js';

export const LEVELS = [
  { name: 'The Quiet Threshold', size: 13, keys: 1, traps: 3, oil: 3, limit: 120 },
  { name: 'The Folded Galleries', size: 17, keys: 2, traps: 6, oil: 4, limit: 165 },
  { name: 'The Amber Undercroft', size: 21, keys: 2, traps: 10, oil: 5, limit: 210 },
  { name: 'The Inkless Archives', size: 25, keys: 3, traps: 14, oil: 6, limit: 270 },
  { name: 'The Last Light', size: 29, keys: 3, traps: 20, oil: 8, limit: 330 }
];

export function createLevel(index) {
  const config = LEVELS[index];
  const maze = generateMaze(config.size);
  const distances = distancesFrom(maze, maze.start);
  const candidates = [...distances.entries()].filter(([id, distance]) => distance > 5 && id !== cellId(maze.exit.x, maze.exit.y))
    .map(([id, distance]) => { const [x, y] = id.split(',').map(Number); return { x, y, distance }; });
  const deadEnds = candidates.filter(({ x, y }) => Object.values(DIRECTIONS).filter(([dx, dy]) => isOpen(maze, x + dx, y + dy)).length === 1);
  const items = new Map();
  function place(type, count, pool) {
    if (count <= 0) return 0;
    const shuffled = pool.map(cell => ({ cell, order: Math.random() })).sort((a, b) => a.order - b.order);
    let placed = 0;
    for (const { cell } of shuffled) {
      const id = cellId(cell.x, cell.y);
      if (items.has(id)) continue;
      items.set(id, { type, x: cell.x, y: cell.y });
      if (++placed === count) break;
    }
    return placed;
  }
  const keyCount = place('key', config.keys, deadEnds);
  if (keyCount < config.keys) place('key', config.keys - keyCount, candidates);
  place('oil', config.oil, candidates);
  place('trap', config.traps, candidates);
  return { ...config, maze, items };
}
