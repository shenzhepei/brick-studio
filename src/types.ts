export type BrickSize = "1x1" | "1x2" | "1x3" | "1x4" | "1x6" | "2x2" | "2x3" | "2x4" | "2x6" | "4x4" | "4x5" | "4x6";
export type ToolMode = "place" | "select" | "idle";
export type PartCategory = "basic" | "building" | "racing";
export type BrickKind = "standard" | "plate" | "baseplate" | "window" | "door" | "column" | "slope" | "arch" | "chassis" | "wheel" | "steering" | "bumper" | "seat";

export const BRICK_UNIT = 0.8;
export const BRICK_HEIGHT = 0.96;
export const LDRAW_SCALE = BRICK_UNIT / 20;

export interface Brick {
  id: string;
  size: BrickSize;
  kind: BrickKind;
  color: string;
  position: [number, number, number];
  rotation: 0 | 90;
}

export const BRICK_SIZES: Record<BrickSize, [number, number]> = {
  "1x1": [1, 1], "1x2": [1, 2], "1x3": [1, 3], "1x4": [1, 4], "1x6": [1, 6],
  "2x2": [2, 2], "2x3": [2, 3], "2x4": [2, 4], "2x6": [2, 6], "4x4": [4, 4], "4x5": [4, 5], "4x6": [4, 6],
};

export interface PartDefinition {
  id: string;
  name: string;
  category: PartCategory;
  size: BrickSize;
  kind: BrickKind;
  ldrawFile: string;
}

export const PART_CATALOG: PartDefinition[] = [
  { id: "brick-1x1", name: "1×1 积木", category: "basic", size: "1x1", kind: "standard", ldrawFile: "3005.dat" },
  { id: "brick-1x2", name: "1×2 积木", category: "basic", size: "1x2", kind: "standard", ldrawFile: "3004.dat" },
  { id: "brick-1x4", name: "1×4 积木", category: "basic", size: "1x4", kind: "standard", ldrawFile: "3010.dat" },
  { id: "brick-2x2", name: "2×2 积木", category: "basic", size: "2x2", kind: "standard", ldrawFile: "3003.dat" },
  { id: "brick-2x3", name: "2×3 积木", category: "basic", size: "2x3", kind: "standard", ldrawFile: "3002.dat" },
  { id: "brick-2x4", name: "2×4 积木", category: "basic", size: "2x4", kind: "standard", ldrawFile: "3001.dat" },
  { id: "plate-2x4", name: "2×4 薄板", category: "basic", size: "2x4", kind: "plate", ldrawFile: "3020.dat" },
  { id: "base-4x6", name: "4×6 底板", category: "basic", size: "4x6", kind: "baseplate", ldrawFile: "3032.dat" },
  { id: "window-1x2", name: "1×2 窗框", category: "building", size: "1x2", kind: "window", ldrawFile: "60592.dat" },
  { id: "door-1x4", name: "1×4 门板", category: "building", size: "1x4", kind: "door", ldrawFile: "60623.dat" },
  { id: "column-1x1", name: "1×1×3 立柱", category: "building", size: "1x1", kind: "column", ldrawFile: "14716.dat" },
  { id: "slope-2x2", name: "2×2 斜面砖", category: "building", size: "2x2", kind: "slope", ldrawFile: "3039.dat" },
  { id: "arch-1x3", name: "1×3 拱砖", category: "building", size: "1x3", kind: "arch", ldrawFile: "4490.dat" },
  { id: "chassis-4x5", name: "4×5 赛车底盘", category: "racing", size: "4x5", kind: "chassis", ldrawFile: "30149.dat" },
  { id: "wheel-1x1", name: "轮毂与轮胎", category: "racing", size: "1x1", kind: "wheel", ldrawFile: "4624c01.dat" },
  { id: "steering-1x1", name: "方向盘总成", category: "racing", size: "1x1", kind: "steering", ldrawFile: "3829c01.dat" },
  { id: "windscreen-1x4", name: "赛车风挡", category: "racing", size: "1x4", kind: "bumper", ldrawFile: "2437.dat" },
  { id: "seat-2x2", name: "2×2 赛车座椅", category: "racing", size: "2x2", kind: "seat", ldrawFile: "4079.dat" },
];

export const PART_HEIGHTS: Record<BrickKind, number> = {
  standard: 1, plate: 1 / 3, baseplate: 1 / 3, window: 2, door: 6, column: 3,
  slope: 1, arch: 1, chassis: 2 / 3, wheel: 2.2, steering: 1.8, bumper: 1.35, seat: 1.35,
};

export function getPartDefinition(brick: Pick<Brick, "kind" | "size">) {
  const part = PART_CATALOG.find((candidate) => candidate.kind === brick.kind && candidate.size === brick.size);
  if (!part) throw new Error(`No LDraw part for ${brick.kind} ${brick.size}`);
  return part;
}

export const COLORS = [
  { name: "珊瑚红", value: "#e84c3d" },
  { name: "向日黄", value: "#f4c430" },
  { name: "海湾蓝", value: "#2878c8" },
  { name: "松针绿", value: "#23845b" },
  { name: "陶土橙", value: "#df742f" },
  { name: "象牙白", value: "#f2eee3" },
  { name: "墨黑", value: "#25282a" },
  { name: "莓果粉", value: "#d85a85" },
];
