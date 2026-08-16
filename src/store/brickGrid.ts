import { BRICK_HEIGHT, BRICK_SIZES, BRICK_UNIT, PART_CATALOG, PART_HEIGHTS, Brick, BrickSize } from "../types";

export function getBrickFootprint(size: BrickSize, rotation: Brick["rotation"]): [number, number] {
  const [cols, rows] = BRICK_SIZES[size];
  return rotation === 90 ? [rows, cols] : [cols, rows];
}

function snapAxis(value: number, studCount: number) {
  const offset = studCount % 2 === 0 ? BRICK_UNIT / 2 : 0;
  return Number((Math.round((value - offset) / BRICK_UNIT) * BRICK_UNIT + offset).toFixed(5));
}

export function snapBrickPosition(
  position: Brick["position"],
  size: BrickSize,
  rotation: Brick["rotation"],
): Brick["position"] {
  const [cols, rows] = getBrickFootprint(size, rotation);
  return [snapAxis(position[0], cols), position[1], snapAxis(position[2], rows)];
}

export function normalizeBrick(brick: Brick): Brick {
  const kind = brick.kind ?? "standard";
  const part = PART_CATALOG.find((candidate) => candidate.kind === kind && candidate.size === brick.size)
    ?? PART_CATALOG.find((candidate) => candidate.kind === kind)
    ?? PART_CATALOG[0];
  return { ...brick, kind: part.kind, size: part.size, position: snapBrickPosition(brick.position, part.size, brick.rotation) };
}

function getBrickBounds(brick: Brick) {
  const [cols, rows] = getBrickFootprint(brick.size, brick.rotation);
  const halfWidth = cols * BRICK_UNIT / 2;
  const halfDepth = rows * BRICK_UNIT / 2;
  return {
    minX: brick.position[0] - halfWidth,
    maxX: brick.position[0] + halfWidth,
    minY: brick.position[1],
    maxY: brick.position[1] + PART_HEIGHTS[brick.kind] * BRICK_HEIGHT,
    minZ: brick.position[2] - halfDepth,
    maxZ: brick.position[2] + halfDepth,
  };
}

function overlapsFootprint(a: ReturnType<typeof getBrickBounds>, b: ReturnType<typeof getBrickBounds>, epsilon: number) {
  const overlapsX = Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX) > epsilon;
  const overlapsZ = Math.min(a.maxZ, b.maxZ) - Math.max(a.minZ, b.minZ) > epsilon;
  return overlapsX && overlapsZ;
}

export function canPlaceBrick(bricks: Brick[], candidate: Brick) {
  const next = getBrickBounds(candidate);
  const epsilon = 0.0001;
  if (next.minY < -epsilon) return false;

  const collisionFree = bricks.every((brick) => {
    const current = getBrickBounds(brick);
    const overlapsY = Math.min(next.maxY, current.maxY) - Math.max(next.minY, current.minY) > epsilon;
    return !(overlapsFootprint(next, current, epsilon) && overlapsY);
  });
  if (!collisionFree) return false;
  if (Math.abs(next.minY) <= epsilon) return true;

  return bricks.some((brick) => {
    const support = getBrickBounds(brick);
    return Math.abs(support.maxY - next.minY) <= epsilon && overlapsFootprint(next, support, epsilon);
  });
}

export function settleBricks(bricks: Brick[]) {
  const epsilon = 0.0001;
  const settled: Brick[] = [];
  const ordered = [...bricks].sort((a, b) => a.position[1] - b.position[1]);

  for (const brick of ordered) {
    const original = getBrickBounds(brick);
    let landingY = 0;
    for (const supportBrick of settled) {
      const support = getBrickBounds(supportBrick);
      if (support.maxY <= original.minY + epsilon && overlapsFootprint(original, support, epsilon)) {
        landingY = Math.max(landingY, support.maxY);
      }
    }
    settled.push({ ...brick, position: [brick.position[0], landingY, brick.position[2]] });
  }

  const byId = new Map(settled.map((brick) => [brick.id, brick]));
  return bricks.map((brick) => byId.get(brick.id)!);
}
