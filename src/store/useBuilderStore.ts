import { create } from "zustand";
import { Brick, BrickKind, BrickSize, ToolMode } from "../types";
import { canPlaceBrick, normalizeBrick, settleBricks, snapBrickPosition } from "./brickGrid";

const starterBricks: Brick[] = [
  { id: "a", size: "2x4", kind: "standard", color: "#e84c3d", position: [-2, 0, -0.4], rotation: 0 },
  { id: "b", size: "2x3", kind: "standard", color: "#2878c8", position: [1.6, 0, -0.4], rotation: 90 },
  { id: "c", size: "2x2", kind: "standard", color: "#f4c430", position: [-2, 0.96, -0.4], rotation: 0 },
  { id: "d", size: "1x4", kind: "standard", color: "#23845b", position: [1.2, 0.96, 0], rotation: 90 },
];

interface BuilderState {
  bricks: Brick[];
  past: Brick[][];
  future: Brick[][];
  selectedId: string | null;
  size: BrickSize;
  kind: BrickKind;
  color: string;
  mode: ToolMode;
  setSize: (size: BrickSize) => void;
  setPart: (kind: BrickKind, size: BrickSize) => void;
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
  size: "2x2",
  kind: "standard",
  color: "#e84c3d",
  mode: "place",
  setSize: (size) => set({ size, kind: "standard", mode: "place", selectedId: null }),
  setPart: (kind, size) => set({ kind, size, mode: "place", selectedId: null }),
  setColor: (color) => {
    const state = get();
    if (state.selectedId) state.updateSelected({ color });
    set({ color });
  },
  setMode: (mode) => set({ mode, selectedId: mode === "select" ? get().selectedId : null }),
  select: (selectedId) => set({ selectedId, mode: "select" }),
  add: (position) => set((state) => {
    const brick: Brick = {
      id: crypto.randomUUID(), size: state.size, kind: state.kind, color: state.color,
      position: snapBrickPosition(position, state.size, 0), rotation: 0,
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
      const bricks = (JSON.parse(value) as Brick[]).map(normalizeBrick);
      set((state) => ({ ...commit(state, bricks), selectedId: null }));
    } catch { /* Ignore malformed local data. */ }
  },
}));
