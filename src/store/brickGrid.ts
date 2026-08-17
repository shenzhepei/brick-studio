import { BRICK_UNIT, BUILD_PLATE_STUDS, Brick, PartDefinition } from "../types";

export function getBrickFootprint(part: Pick<PartDefinition, "width" | "depth">, rotation: Brick["rotation"]): [number, number] {
  return rotation === 90 ? [part.depth, part.width] : [part.width, part.depth];
}

function snapAxis(value: number, studCount: number) {
  // The even-sized baseplate is centered at the origin, so its stud centers
  // sit half a unit from each axis. Odd parts center on a stud; even parts
  // center between studs.
  const offset = studCount % 2 === 0 ? 0 : BRICK_UNIT / 2;
  return Number((Math.round((value - offset) / BRICK_UNIT) * BRICK_UNIT + offset).toFixed(5));
}

export function snapBrickPosition(
  position: Brick["position"],
  part: Pick<PartDefinition, "width" | "depth">,
  rotation: Brick["rotation"],
): Brick["position"] {
  const [cols, rows] = getBrickFootprint(part, rotation);
  return [snapAxis(position[0], cols), position[1], snapAxis(position[2], rows)];
}

function getBrickBounds(brick: Brick) {
  const [cols, rows] = getBrickFootprint(brick.part, brick.rotation);
  const halfWidth = cols * BRICK_UNIT / 2;
  const halfDepth = rows * BRICK_UNIT / 2;
  return {
    minX: brick.position[0] - halfWidth,
    maxX: brick.position[0] + halfWidth,
    minY: brick.position[1],
    maxY: brick.position[1] + brick.part.height,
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
  const halfPlate = BUILD_PLATE_STUDS * BRICK_UNIT / 2;
  if (next.minY < -epsilon || next.minX < -halfPlate - epsilon || next.maxX > halfPlate + epsilon || next.minZ < -halfPlate - epsilon || next.maxZ > halfPlate + epsilon) return false;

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
