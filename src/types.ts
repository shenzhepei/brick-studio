export type ToolMode = "place" | "select" | "idle";
export type PartCategory = "featured" | "basic" | "building" | "vehicle" | "technic" | "minifig" | "decorated" | "other";

export const BRICK_UNIT = 0.8;
export const BRICK_HEIGHT = 0.96;
export const LDRAW_SCALE = BRICK_UNIT / 20;
export const BUILD_PLATE_STUDS = 28;

export interface PartDefinition {
  file: string;
  name: string;
  category: Exclude<PartCategory, "featured">;
  width: number;
  depth: number;
  height: number;
}

export interface Brick {
  id: string;
  part: PartDefinition;
  color: string;
  position: [number, number, number];
  rotation: 0 | 90;
}

export type CatalogTuple = [
  file: string,
  name: string,
  category: PartDefinition["category"],
  width: number,
  depth: number,
  height: number,
];

export interface CatalogPayload {
  version: string;
  parts: CatalogTuple[];
}

const featuredParts: PartDefinition[] = [
  { file: "3005.dat", name: "1 x 1 Brick", category: "basic", width: 1, depth: 1, height: 0.96 },
  { file: "3004.dat", name: "1 x 2 Brick", category: "basic", width: 1, depth: 2, height: 0.96 },
  { file: "3010.dat", name: "1 x 4 Brick", category: "basic", width: 1, depth: 4, height: 0.96 },
  { file: "3003.dat", name: "2 x 2 Brick", category: "basic", width: 2, depth: 2, height: 0.96 },
  { file: "3002.dat", name: "2 x 3 Brick", category: "basic", width: 2, depth: 3, height: 0.96 },
  { file: "3001.dat", name: "2 x 4 Brick", category: "basic", width: 2, depth: 4, height: 0.96 },
  { file: "3020.dat", name: "2 x 4 Plate", category: "basic", width: 2, depth: 4, height: 0.32 },
  { file: "3032.dat", name: "4 x 6 Plate", category: "basic", width: 4, depth: 6, height: 0.32 },
  { file: "60592.dat", name: "1 x 2 Window", category: "building", width: 1, depth: 2, height: 1.92 },
  { file: "60623.dat", name: "1 x 4 Door", category: "building", width: 1, depth: 4, height: 5.76 },
  { file: "14716.dat", name: "1 x 1 x 3 Column", category: "building", width: 1, depth: 1, height: 2.88 },
  { file: "3039.dat", name: "2 x 2 Slope", category: "building", width: 2, depth: 2, height: 0.96 },
  { file: "4490.dat", name: "1 x 3 Arch", category: "building", width: 1, depth: 3, height: 0.96 },
  { file: "30149.dat", name: "4 x 5 Vehicle Base", category: "vehicle", width: 4, depth: 5, height: 0.64 },
  { file: "4624c01.dat", name: "Wheel and Tyre", category: "vehicle", width: 1, depth: 1, height: 2.112 },
  { file: "3829c01.dat", name: "Steering Wheel", category: "vehicle", width: 1, depth: 1, height: 1.728 },
  { file: "2437.dat", name: "1 x 4 Windscreen", category: "vehicle", width: 1, depth: 4, height: 1.296 },
  { file: "4079.dat", name: "2 x 2 Seat", category: "vehicle", width: 2, depth: 2, height: 1.296 },
];

export const FEATURED_PARTS = featuredParts;
export const DEFAULT_PART = featuredParts.find((part) => part.file === "3003.dat")!;

export function decodeCatalogPart(tuple: CatalogTuple): PartDefinition {
  return { file: tuple[0], name: tuple[1], category: tuple[2], width: tuple[3], depth: tuple[4], height: tuple[5] };
}

export const COLORS = [
  { nameKey: "colors.coral", value: "#e84c3d" },
  { nameKey: "colors.yellow", value: "#f4c430" },
  { nameKey: "colors.blue", value: "#2878c8" },
  { nameKey: "colors.green", value: "#23845b" },
  { nameKey: "colors.orange", value: "#df742f" },
  { nameKey: "colors.ivory", value: "#f2eee3" },
  { nameKey: "colors.black", value: "#25282a" },
  { nameKey: "colors.pink", value: "#d85a85" },
];
