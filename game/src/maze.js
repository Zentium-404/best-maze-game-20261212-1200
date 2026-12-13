// A randomized depth-first backtracker carves a connected, perfect maze.
export const DIRECTIONS = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
export const cellId = (x, y) => `${x},${y}`;

export function generateMaze(size, random = Math.random) {
  const grid = Array.from({ length: size }, () => Array(size).fill(1));
  const stack = [[1, 1]];
  grid[1][1] = 0;
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const choices = Object.values(DIRECTIONS).filter(([dx, dy]) => {
      const nx = x + dx * 2, ny = y + dy * 2;
      return nx > 0 && ny > 0 && nx < size - 1 && ny < size - 1 && grid[ny][nx] === 1;
    });
    if (!choices.length) { stack.pop(); continue; }
    const [dx, dy] = choices[Math.floor(random() * choices.length)];
    grid[y + dy][x + dx] = 0;
    grid[y + dy * 2][x + dx * 2] = 0;
    stack.push([x + dx * 2, y + dy * 2]);
  }
  const maze = { size, grid, start: { x: 1, y: 1 } };
  const distances = distancesFrom(maze, maze.start);
  const farthest = [...distances.entries()].sort((a, b) => b[1] - a[1])[0][0].split(',').map(Number);
  maze.exit = { x: farthest[0], y: farthest[1] };
  maze.floorCount = distances.size;
  return maze;
}

export function isOpen(maze, x, y) { return maze.grid[y]?.[x] === 0; }

export function distancesFrom(maze, origin) {
  const distances = new Map([[cellId(origin.x, origin.y), 0]]);
  const queue = [origin];
  for (let i = 0; i < queue.length; i++) {
    const { x, y } = queue[i];
    for (const [dx, dy] of Object.values(DIRECTIONS)) {
      const nx = x + dx, ny = y + dy, id = cellId(nx, ny);
      if (isOpen(maze, nx, ny) && !distances.has(id)) {
        distances.set(id, distances.get(cellId(x, y)) + 1);
        queue.push({ x: nx, y: ny });
      }
    }
  }
  return distances;
}
