export function generateMaze(width: number, height: number): number[][] {
  const grid: number[][] = Array(height)
    .fill(0)
    .map(() => Array(width).fill(1));

  const carve = (x: number, y: number) => {
    grid[y][x] = 0;

    const dirs = [
      [0, -2],
      [2, 0],
      [0, 2],
      [-2, 0],
    ].sort(() => Math.random() - 0.5);

    for (const [dx, dy] of dirs) {
      const nx = x + dx,
        ny = y + dy;
      if (
        nx > 0 &&
        nx < width - 1 &&
        ny > 0 &&
        ny < height - 1 &&
        grid[ny][nx] === 1
      ) {
        grid[y + Math.floor(dy / 2)][x + Math.floor(dx / 2)] = 0;
        carve(nx, ny);
      }
    }
  };

  carve(1, 1);
  return grid;
}
