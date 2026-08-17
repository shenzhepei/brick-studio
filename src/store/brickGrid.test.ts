import { describe, expect, it } from "vitest";
import { Brick, DEFAULT_PART, PartDefinition } from "../types";
import { canPlaceBrick, getBrickFootprint, settleBricks, snapBrickPosition } from "./brickGrid";

const oneByOne: PartDefinition = { file: "3005.dat", name: "1 x 1 Brick", category: "basic", width: 1, depth: 1, height: 0.96 };
const oneByTwo: PartDefinition = { file: "3004.dat", name: "1 x 2 Brick", category: "basic", width: 1, depth: 2, height: 0.96 };
const baseBrick: Brick = { id: "base", part: DEFAULT_PART, color: "#fff", position: [0.4, 0, 0.4], rotation: 0 };

describe("brick stud grid", () => {
  it("centers odd footprints on the baseplate studs", () => {
    expect(snapBrickPosition([0.2, 0, -0.2], oneByOne, 0)).toEqual([0.4, 0, -0.4]);
  });

  it("centers even footprints between baseplate studs", () => {
    expect(snapBrickPosition([0.2, 0, 0.2], DEFAULT_PART, 0)).toEqual([0, 0, 0]);
  });

  it("moves the half-grid offset to the rotated axis", () => {
    expect(getBrickFootprint(oneByTwo, 90)).toEqual([2, 1]);
    expect(snapBrickPosition([0, 0.96, 0], oneByTwo, 90)).toEqual([0, 0.96, 0.4]);
  });

  it("rejects overlapping footprints on the same layer", () => {
    const candidate: Brick = { ...baseBrick, id: "overlap", part: oneByOne, position: [0, 0, 0] };
    expect(canPlaceBrick([baseBrick], candidate)).toBe(false);
  });

  it("allows adjacent footprints and exact vertical stacking", () => {
    const adjacent: Brick = { ...baseBrick, id: "adjacent", part: oneByOne, position: [1.6, 0, 0] };
    const stacked: Brick = { ...baseBrick, id: "stacked", part: oneByOne, position: [0, 0.96, 0] };
    expect(canPlaceBrick([baseBrick], adjacent)).toBe(true);
    expect(canPlaceBrick([baseBrick], stacked)).toBe(true);
  });

  it("rejects elevated bricks without support", () => {
    const floating: Brick = { ...baseBrick, id: "floating", part: oneByOne, position: [2.4, 0.96, 0] };
    expect(canPlaceBrick([baseBrick], floating)).toBe(false);
    expect(canPlaceBrick([], floating)).toBe(false);
  });

  it("allows a supported overhang with at least one connected stud", () => {
    const overhang: Brick = { ...baseBrick, id: "overhang", part: oneByTwo, position: [0.8, 0.96, 0] };
    expect(canPlaceBrick([baseBrick], overhang)).toBe(true);
  });

  it("rejects parts extending beyond the build plate", () => {
    const outside: Brick = { ...baseBrick, id: "outside", part: oneByOne, position: [11.2, 0, 0] };
    expect(canPlaceBrick([], outside)).toBe(false);
  });

  it("uses each LDraw part height when settling", () => {
    const plate: PartDefinition = { file: "3020.dat", name: "Plate", category: "basic", width: 2, depth: 2, height: 0.32 };
    const lower: Brick = { ...baseBrick, id: "lower", part: plate };
    const upper: Brick = { ...baseBrick, id: "upper", part: plate, position: [0.4, 0.32, 0.4] };
    expect(settleBricks([lower, upper])).toEqual([lower, upper]);
    expect(settleBricks([upper])[0].position[1]).toBe(0);
  });
});
