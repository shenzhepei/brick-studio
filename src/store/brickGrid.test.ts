import { describe, expect, it } from "vitest";
import { Brick } from "../types";
import { canPlaceBrick, getBrickFootprint, settleBricks, snapBrickPosition } from "./brickGrid";

const baseBrick: Brick = { id: "base", size: "2x2", kind: "standard", color: "#fff", position: [0.4, 0, 0.4], rotation: 0 };

describe("brick stud grid", () => {
  it("uses whole-grid centers for odd footprints", () => {
    expect(snapBrickPosition([0.2, 0, -0.2], "1x1", 0)).toEqual([0, 0, 0]);
  });

  it("uses half-grid centers for even footprints", () => {
    expect(snapBrickPosition([0.2, 0, 0.2], "2x2", 0)).toEqual([0.4, 0, 0.4]);
  });

  it("moves the half-grid offset to the rotated axis", () => {
    expect(getBrickFootprint("1x2", 90)).toEqual([2, 1]);
    expect(snapBrickPosition([0, 0.96, 0], "1x2", 90)).toEqual([0.4, 0.96, 0]);
  });

  it("rejects overlapping footprints on the same layer", () => {
    const candidate: Brick = { ...baseBrick, id: "overlap", size: "1x1", position: [0, 0, 0] };
    expect(canPlaceBrick([baseBrick], candidate)).toBe(false);
  });

  it("allows adjacent footprints and exact vertical stacking", () => {
    const adjacent: Brick = { ...baseBrick, id: "adjacent", size: "1x1", position: [1.6, 0, 0] };
    const stacked: Brick = { ...baseBrick, id: "stacked", size: "1x1", position: [0, 0.96, 0] };
    expect(canPlaceBrick([baseBrick], adjacent)).toBe(true);
    expect(canPlaceBrick([baseBrick], stacked)).toBe(true);
  });

  it("rejects elevated bricks without support", () => {
    const floating: Brick = { ...baseBrick, id: "floating", size: "1x1", position: [2.4, 0.96, 0] };
    expect(canPlaceBrick([baseBrick], floating)).toBe(false);
    expect(canPlaceBrick([], floating)).toBe(false);
  });

  it("allows a supported overhang with at least one connected stud", () => {
    const overhang: Brick = { ...baseBrick, id: "overhang", size: "1x2", position: [0.8, 0.96, 0] };
    expect(canPlaceBrick([baseBrick], overhang)).toBe(true);
  });

  it("settles bricks onto the nearest support after a deletion", () => {
    const lower: Brick = { ...baseBrick, id: "lower" };
    const middle: Brick = { ...baseBrick, id: "middle", position: [0.4, 0.96, 0.4] };
    const upper: Brick = { ...baseBrick, id: "upper", position: [0.4, 1.92, 0.4] };
    const settled = settleBricks([middle, upper]);
    expect(settled.find((brick) => brick.id === "middle")?.position[1]).toBe(0);
    expect(settled.find((brick) => brick.id === "upper")?.position[1]).toBe(0.96);
    expect(settleBricks([lower, middle, upper])).toEqual([lower, middle, upper]);
  });
});
