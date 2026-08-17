import { beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_PART } from "../types";
import { useBuilderStore } from "./useBuilderStore";

describe("builder store", () => {
  beforeEach(() => useBuilderStore.setState({ bricks: [], past: [], future: [], selectedId: null, part: DEFAULT_PART, color: "#e84c3d", mode: "place" }));

  it("adds and undoes a brick", () => {
    useBuilderStore.getState().add([0, 0, 0]);
    expect(useBuilderStore.getState().bricks).toHaveLength(1);
    expect(useBuilderStore.getState().bricks[0].position).toEqual([0, 0, 0]);
    useBuilderStore.getState().undo();
    expect(useBuilderStore.getState().bricks).toHaveLength(0);
    useBuilderStore.getState().redo();
    expect(useBuilderStore.getState().bricks).toHaveLength(1);
  });

  it("does not add a second brick over an occupied first-layer footprint", () => {
    useBuilderStore.getState().add([0, 0, 0]);
    useBuilderStore.getState().add([0, 0, 0]);
    expect(useBuilderStore.getState().bricks).toHaveLength(1);
    expect(useBuilderStore.getState().past).toHaveLength(1);
  });

  it("rejects unsupported placement and layer changes", () => {
    useBuilderStore.getState().add([0, 0.96, 0]);
    expect(useBuilderStore.getState().bricks).toHaveLength(0);

    useBuilderStore.getState().add([0, 0, 0]);
    const id = useBuilderStore.getState().bricks[0].id;
    useBuilderStore.getState().select(id);
    useBuilderStore.getState().updateSelected({ position: [0, 0.96, 0] });
    expect(useBuilderStore.getState().bricks[0].position).toEqual([0, 0, 0]);
  });

  it("updates and removes the selected brick", () => {
    useBuilderStore.getState().add([0, 0, 0]);
    const id = useBuilderStore.getState().bricks[0].id;
    useBuilderStore.getState().select(id);
    useBuilderStore.getState().updateSelected({ color: "#ffffff", rotation: 90 });
    expect(useBuilderStore.getState().bricks[0]).toMatchObject({ color: "#ffffff", rotation: 90 });
    useBuilderStore.getState().removeSelected();
    expect(useBuilderStore.getState().bricks).toHaveLength(0);
  });

  it("drops supported bricks after their base is deleted", () => {
    useBuilderStore.getState().add([0, 0, 0]);
    const baseId = useBuilderStore.getState().bricks[0].id;
    useBuilderStore.getState().add([0, 0.96, 0]);
    useBuilderStore.getState().select(baseId);
    useBuilderStore.getState().removeSelected();
    expect(useBuilderStore.getState().bricks).toHaveLength(1);
    expect(useBuilderStore.getState().bricks[0].position).toEqual([0, 0, 0]);
  });
});
