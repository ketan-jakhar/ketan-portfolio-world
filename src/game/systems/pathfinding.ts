export interface GridPoint {
  x: number;
  y: number;
}

const DIRS: GridPoint[] = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

/**
 * Lightweight A* pathfinder on a 2D boolean walkability grid.
 * Used for click-to-walk on desktop and tap-to-walk on mobile.
 */
export function findPath(
  start: GridPoint,
  goal: GridPoint,
  cols: number,
  rows: number,
  isWalkable: (x: number, y: number) => boolean,
  maxIterations = 1200
): GridPoint[] {
  const clampX = (x: number) => Math.max(0, Math.min(cols - 1, x));
  const clampY = (y: number) => Math.max(0, Math.min(rows - 1, y));

  const sx = clampX(start.x);
  const sy = clampY(start.y);
  let gx = clampX(goal.x);
  let gy = clampY(goal.y);

  // If goal itself is blocked (e.g. player clicked a building roof),
  // pick the closest walkable tile near the goal.
  if (!isWalkable(gx, gy)) {
    const nearest = findNearestWalkable(gx, gy, cols, rows, isWalkable, 5);
    if (!nearest) return [];
    gx = nearest.x;
    gy = nearest.y;
  }

  if (sx === gx && sy === gy) return [];

  const key = (x: number, y: number) => y * cols + x;
  const open: number[] = [key(sx, sy)];
  const inOpen = new Set<number>(open);
  const closed = new Set<number>();
  const cameFrom = new Map<number, number>();
  const gScore = new Map<number, number>([[key(sx, sy), 0]]);
  const fScore = new Map<number, number>([
    [key(sx, sy), Math.abs(gx - sx) + Math.abs(gy - sy)],
  ]);

  let iterations = 0;
  let bestNode = key(sx, sy);
  let bestDist = Math.abs(gx - sx) + Math.abs(gy - sy);

  while (open.length > 0 && iterations < maxIterations) {
    iterations++;

    // Pop lowest fScore
    let bestIdx = 0;
    let lowestF = fScore.get(open[0]) ?? Infinity;
    for (let i = 1; i < open.length; i++) {
      const f = fScore.get(open[i]) ?? Infinity;
      if (f < lowestF) {
        lowestF = f;
        bestIdx = i;
      }
    }

    const current = open.splice(bestIdx, 1)[0];
    inOpen.delete(current);

    if (current === key(gx, gy)) {
      return reconstructPath(cameFrom, current, cols);
    }

    closed.add(current);
    const cx = current % cols;
    const cy = Math.floor(current / cols);
    const dist = Math.abs(gx - cx) + Math.abs(gy - cy);
    if (dist < bestDist) {
      bestDist = dist;
      bestNode = current;
    }

    for (const d of DIRS) {
      const nx = cx + d.x;
      const ny = cy + d.y;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      if (!isWalkable(nx, ny)) continue;
      const nk = key(nx, ny);
      if (closed.has(nk)) continue;

      const tentativeG = (gScore.get(current) ?? Infinity) + 1;
      if (tentativeG < (gScore.get(nk) ?? Infinity)) {
        cameFrom.set(nk, current);
        gScore.set(nk, tentativeG);
        fScore.set(nk, tentativeG + Math.abs(gx - nx) + Math.abs(gy - ny));
        if (!inOpen.has(nk)) {
          open.push(nk);
          inOpen.add(nk);
        }
      }
    }
  }

  // Fallback to closest reachable node
  if (bestNode !== key(sx, sy)) {
    return reconstructPath(cameFrom, bestNode, cols);
  }
  return [];
}

function reconstructPath(
  cameFrom: Map<number, number>,
  current: number,
  cols: number
): GridPoint[] {
  const path: GridPoint[] = [];
  let cur: number | undefined = current;
  while (cur !== undefined && cameFrom.has(cur)) {
    path.push({ x: cur % cols, y: Math.floor(cur / cols) });
    cur = cameFrom.get(cur);
  }
  path.reverse();
  return path;
}

export function findNearestWalkable(
  x: number,
  y: number,
  cols: number,
  rows: number,
  isWalkable: (tx: number, ty: number) => boolean,
  maxRadius = 5
): GridPoint | null {
  for (let r = 1; r <= maxRadius; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && isWalkable(nx, ny)) {
          return { x: nx, y: ny };
        }
      }
    }
  }
  return null;
}
