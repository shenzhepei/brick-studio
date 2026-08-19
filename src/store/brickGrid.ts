import { BRICK_UNIT, BUILD_PLATE_STUDS, Brick, PartDefinition } from "../types";

const POSITION_EPSILON = 0.0001;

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

export function isBrickStudAligned(brick: Brick) {
  const snapped = snapBrickPosition(brick.position, brick.part, brick.rotation);
  return Math.abs(snapped[0] - brick.position[0]) <= POSITION_EPSILON
    && Math.abs(snapped[2] - brick.position[2]) <= POSITION_EPSILON;
}

export function getBrickStudCenters(brick: Brick) {
  const [cols, rows] = getBrickFootprint(brick.part, brick.rotation);
  const studs: Array<[number, number]> = [];
  for (let column = 0; column < cols; column += 1) {
    for (let row = 0; row < rows; row += 1) {
      studs.push([
        brick.position[0] + (column - (cols - 1) / 2) * BRICK_UNIT,
        brick.position[2] + (row - (rows - 1) / 2) * BRICK_UNIT,
      ]);
    }
  }
  return studs;
}

export function countAlignedStudConnections(upper: Brick, lower: Brick) {
  const lowerStuds = getBrickStudCenters(lower);
  return getBrickStudCenters(upper).filter(([upperX, upperZ]) => lowerStuds.some(([lowerX, lowerZ]) => (
    Math.abs(upperX - lowerX) <= POSITION_EPSILON && Math.abs(upperZ - lowerZ) <= POSITION_EPSILON
  ))).length;
}

export function isFullyStudSupported(upper: Brick, supports: Brick[]) {
  const supportStuds = supports.flatMap(getBrickStudCenters);
  return getBrickStudCenters(upper).every(([upperX, upperZ]) => supportStuds.some(([lowerX, lowerZ]) => (
    Math.abs(upperX - lowerX) <= POSITION_EPSILON
    && Math.abs(upperZ - lowerZ) <= POSITION_EPSILON
  )));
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
  if (!isBrickStudAligned(candidate)) return false;
  const next = getBrickBounds(candidate);
  const halfPlate = BUILD_PLATE_STUDS * BRICK_UNIT / 2;
  if (next.minY < -POSITION_EPSILON || next.minX < -halfPlate - POSITION_EPSILON || next.maxX > halfPlate + POSITION_EPSILON || next.minZ < -halfPlate - POSITION_EPSILON || next.maxZ > halfPlate + POSITION_EPSILON) return false;

  const collisionFree = bricks.every((brick) => {
    const current = getBrickBounds(brick);
    const overlapsY = Math.min(next.maxY, current.maxY) - Math.max(next.minY, current.minY) > POSITION_EPSILON;
    return !(overlapsFootprint(next, current, POSITION_EPSILON) && overlapsY);
  });
  if (!collisionFree) return false;
  if (Math.abs(next.minY) <= POSITION_EPSILON) return true;

  const supports = bricks.filter((brick) => (
    Math.abs(getBrickBounds(brick).maxY - next.minY) <= POSITION_EPSILON
  ));
  return supports.length > 0 && isFullyStudSupported(candidate, supports);
}

export function settleBricks(bricks: Brick[]) {
  const settled: Brick[] = [];
  const ordered = [...bricks].sort((a, b) => a.position[1] - b.position[1]);

  for (const brick of ordered) {
    const original = getBrickBounds(brick);
    const landingLevels = [
      0,
      ...settled
        .map((support) => getBrickBounds(support).maxY)
        .filter((height) => height <= original.minY + POSITION_EPSILON),
    ].sort((a, b) => b - a);
    const uniqueLevels = landingLevels.filter((height, index) => (
      index === 0 || Math.abs(height - landingLevels[index - 1]) > POSITION_EPSILON
    ));
    const landed = uniqueLevels
      .map((height): Brick => ({ ...brick, position: [brick.position[0], height, brick.position[2]] }))
      .find((candidate) => canPlaceBrick(settled, candidate));

    // A brick that cannot reach any completely connected level is no longer
    // part of the settled structure; retaining it would leave it floating.
    if (landed) settled.push(landed);
  }

  const byId = new Map(settled.map((brick) => [brick.id, brick]));
  return bricks
    .map((brick) => byId.get(brick.id))
    .filter((brick): brick is Brick => brick !== undefined);
}
