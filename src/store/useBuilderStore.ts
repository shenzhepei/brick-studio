import { create } from "zustand";
import { Brick, DEFAULT_PART, FEATURED_PARTS, PartDefinition, ToolMode } from "../types";
import { canPlaceBrick, settleBricks, snapBrickPosition } from "./brickGrid";

const part = (file: string) => FEATURED_PARTS.find((candidate) => candidate.file === file)!;
const starterBricks: Brick[] = [
  { id: "a", part: part("3001.dat"), color: "#e84c3d", position: [-2.4, 0, -0.8], rotation: 0 },
  { id: "b", part: part("3001.dat"), color: "#2878c8", position: [1.6, 0, -0.8], rotation: 90 },
  { id: "c", part: part("3003.dat"), color: "#f4c430", position: [-2.4, 0.96, -0.8], rotation: 0 },
  { id: "d", part: part("3001.dat"), color: "#23845b", position: [1.6, 0.96, -0.8], rotation: 90 },
];

interface LegacyBrick extends Omit<Brick, "part"> {
  part?: PartDefinition;
  kind?: string;
  size?: string;
}

const legacyFiles: Record<string, string> = {
  "standard:1x1": "3005.dat", "standard:1x2": "3004.dat", "standard:1x4": "3010.dat",
  "standard:2x2": "3003.dat", "standard:2x3": "3002.dat", "standard:2x4": "3001.dat",
  "plate:2x4": "3020.dat", "baseplate:4x6": "3032.dat", "window:1x2": "60592.dat",
  "door:1x4": "60623.dat", "column:1x1": "14716.dat", "slope:2x2": "3039.dat",
  "arch:1x3": "4490.dat", "chassis:4x5": "30149.dat", "wheel:1x1": "4624c01.dat",
  "steering:1x1": "3829c01.dat", "bumper:1x4": "2437.dat", "seat:2x2": "4079.dat",
};

function normalizeBrick(value: LegacyBrick): Brick | null {
  const resolvedPart = value.part?.file
    ? value.part
    : FEATURED_PARTS.find((candidate) => candidate.file === legacyFiles[`${value.kind}:${value.size}`]);
  if (!resolvedPart || !Array.isArray(value.position) || value.position.length !== 3) return null;
  const rotation = value.rotation === 90 ? 90 : 0;
  return {
    id: typeof value.id === "string" ? value.id : crypto.randomUUID(),
    part: resolvedPart,
    color: typeof value.color === "string" ? value.color : "#e84c3d",
    position: snapBrickPosition(value.position, resolvedPart, rotation),
    rotation,
  };
}

interface BuilderState {
  bricks: Brick[];
  past: Brick[][];
  future: Brick[][];
  selectedId: string | null;
  part: PartDefinition;
  color: string;
  mode: ToolMode;
  setPart: (part: PartDefinition) => void;
  setColor: (color: string) => void;
  setMode: (mode: ToolMode) => void;
  select: (id: string | null) => void;
  add: (position: [number, number, number]) => void;
  updateSelected: (patch: Partial<Brick>) => void;
  removeSelected: () => void;
  undo: () => void;
  redo: () => void;
  clear: () => void;
  save: () => void;
  load: () => void;
}

const commit = (state: BuilderState, bricks: Brick[]) => ({
  bricks,
  past: [...state.past, state.bricks].slice(-30),
  future: [],
});

export const useBuilderStore = create<BuilderState>((set, get) => ({
  bricks: starterBricks,
  past: [],
  future: [],
  selectedId: null,
  part: DEFAULT_PART,
  color: "#e84c3d",
  mode: "place",
  setPart: (part) => set({ part, mode: "place", selectedId: null }),
  setColor: (color) => {
    const state = get();
    if (state.selectedId) state.updateSelected({ color });
    set({ color });
  },
  setMode: (mode) => set({ mode, selectedId: mode === "select" ? get().selectedId : null }),
  select: (selectedId) => set({ selectedId, mode: "select" }),
  add: (position) => set((state) => {
    const brick: Brick = {
      id: crypto.randomUUID(), part: state.part, color: state.color,
      position: snapBrickPosition(position, state.part, 0), rotation: 0,
    };
    if (!canPlaceBrick(state.bricks, brick)) return state;
    return { ...commit(state, [...state.bricks, brick]), selectedId: null };
  }),
  updateSelected: (patch) => set((state) => {
    if (!state.selectedId) return state;
    const current = state.bricks.find((brick) => brick.id === state.selectedId);
    if (!current) return state;
    const next = { ...current, ...patch };
    const others = state.bricks.filter((brick) => brick.id !== state.selectedId);
    if (!canPlaceBrick(others, next)) return state;
    return commit(state, state.bricks.map((brick) => brick.id === state.selectedId ? next : brick));
  }),
  removeSelected: () => set((state) => state.selectedId ? ({
    ...commit(state, settleBricks(state.bricks.filter((brick) => brick.id !== state.selectedId))), selectedId: null,
  }) : state),
  undo: () => set((state) => state.past.length ? ({
    bricks: state.past.at(-1)!, past: state.past.slice(0, -1), future: [state.bricks, ...state.future], selectedId: null,
  }) : state),
  redo: () => set((state) => state.future.length ? ({
    bricks: state.future[0], past: [...state.past, state.bricks], future: state.future.slice(1), selectedId: null,
  }) : state),
  clear: () => set((state) => ({ ...commit(state, []), selectedId: null })),
  save: () => localStorage.setItem("brick-studio-build", JSON.stringify(get().bricks)),
  load: () => {
    const value = localStorage.getItem("brick-studio-build");
    if (!value) return;
    try {
      const decoded = JSON.parse(value) as LegacyBrick[];
      const bricks = decoded.map(normalizeBrick).filter((brick): brick is Brick => brick !== null);
      set((state) => ({ ...commit(state, bricks), selectedId: null }));
    } catch { /* Ignore malformed local data. */ }
  },
}));
