import { describe, expect, it } from "vitest";
import { Brick, DEFAULT_PART, PartDefinition } from "../types";
import { canPlaceBrick, countAlignedStudConnections, getBrickFootprint, isBrickStudAligned, isFullyStudSupported, settleBricks, snapBrickPosition } from "./brickGrid";

const oneByOne: PartDefinition = { file: "3005.dat", name: "1 x 1 Brick", category: "basic", width: 1, depth: 1, height: 0.96 };
const oneByTwo: PartDefinition = { file: "3004.dat", name: "1 x 2 Brick", category: "basic", width: 1, depth: 2, height: 0.96 };
const baseBrick: Brick = { id: "base", part: DEFAULT_PART, color: "#fff", position: [0, 0, 0], rotation: 0 };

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

  it("rejects positions between the part's matching stud centers", () => {
    const misalignedEven: Brick = { ...baseBrick, id: "even", position: [0.4, 0, 0.4] };
    const misalignedOdd: Brick = { ...baseBrick, id: "odd", part: oneByOne, position: [0, 0, 0] };
    expect(isBrickStudAligned(misalignedEven)).toBe(false);
    expect(isBrickStudAligned(misalignedOdd)).toBe(false);
    expect(canPlaceBrick([], misalignedEven)).toBe(false);
    expect(canPlaceBrick([], misalignedOdd)).toBe(false);
  });

  it("rejects overlapping footprints on the same layer", () => {
    const candidate: Brick = { ...baseBrick, id: "overlap", part: oneByOne, position: [0.4, 0, 0.4] };
    expect(canPlaceBrick([baseBrick], candidate)).toBe(false);
  });

  it("allows adjacent footprints and exact vertical stacking", () => {
    const adjacent: Brick = { ...baseBrick, id: "adjacent", part: oneByOne, position: [1.2, 0, 0.4] };
    const stacked: Brick = { ...baseBrick, id: "stacked", part: oneByOne, position: [0.4, 0.96, 0.4] };
    expect(canPlaceBrick([baseBrick], adjacent)).toBe(true);
    expect(canPlaceBrick([baseBrick], stacked)).toBe(true);
  });

  it("rejects elevated bricks without support", () => {
    const floating: Brick = { ...baseBrick, id: "floating", part: oneByOne, position: [2, 0.96, 0.4] };
    expect(canPlaceBrick([baseBrick], floating)).toBe(false);
    expect(canPlaceBrick([], floating)).toBe(false);
  });

  it("rejects an overhang when only some bottom studs are connected", () => {
    const overhang: Brick = { ...baseBrick, id: "overhang", part: oneByTwo, position: [0.4, 0.96, 0.8] };
    expect(countAlignedStudConnections(overhang, baseBrick)).toBe(1);
    expect(isFullyStudSupported(overhang, [baseBrick])).toBe(false);
    expect(canPlaceBrick([baseBrick], overhang)).toBe(false);
  });

  it("allows adjacent bricks to jointly support every bottom stud", () => {
    const left: Brick = { ...baseBrick, id: "left", part: oneByOne, position: [-0.4, 0, 0.4] };
    const right: Brick = { ...baseBrick, id: "right", part: oneByOne, position: [0.4, 0, 0.4] };
    const bridge: Brick = { ...baseBrick, id: "bridge", part: oneByTwo, position: [0, 0.96, 0.4], rotation: 90 };
    expect(isFullyStudSupported(bridge, [left, right])).toBe(true);
    expect(canPlaceBrick([left, right], bridge)).toBe(true);
  });

  it("aligns every stud in the default green brick with the blue base", () => {
    const blueBase: Brick = {
      ...baseBrick, id: "blue", part: { ...DEFAULT_PART, file: "3001.dat", width: 2, depth: 4 },
      position: [1.6, 0, -0.8], rotation: 90,
    };
    const greenBrick: Brick = {
      ...baseBrick, id: "green", part: { ...DEFAULT_PART, file: "3001.dat", width: 2, depth: 4 },
      position: [1.6, 0.96, -0.8], rotation: 90,
    };
    expect(countAlignedStudConnections(greenBrick, blueBase)).toBe(8);
    expect(canPlaceBrick([blueBase], greenBrick)).toBe(true);
  });

  it("rejects parts extending beyond the build plate", () => {
    const outside: Brick = { ...baseBrick, id: "outside", part: oneByOne, position: [11.6, 0, 0.4] };
    expect(canPlaceBrick([], outside)).toBe(false);
  });

  it("uses each LDraw part height when settling", () => {
    const plate: PartDefinition = { file: "3020.dat", name: "Plate", category: "basic", width: 2, depth: 2, height: 0.32 };
    const lower: Brick = { ...baseBrick, id: "lower", part: plate };
    const upper: Brick = { ...baseBrick, id: "upper", part: plate, position: [0, 0.32, 0] };
    expect(settleBricks([lower, upper])).toEqual([lower, upper]);
    expect(settleBricks([upper])[0].position[1]).toBe(0);
  });

  it("settles only onto levels with complete stud support", () => {
    const partialSupport: Brick = { ...baseBrick, id: "support", part: oneByOne, position: [-0.4, 0, 0.4] };
    const bridge: Brick = { ...baseBrick, id: "bridge", part: oneByTwo, position: [0, 0.96, 0.4], rotation: 90 };
    expect(settleBricks([partialSupport, bridge])).toEqual([partialSupport]);

    const fullSupport: Brick = { ...partialSupport, id: "support-2", position: [0.4, 0, 0.4] };
    expect(settleBricks([partialSupport, fullSupport, bridge])).toEqual([partialSupport, fullSupport, bridge]);
  });
});
