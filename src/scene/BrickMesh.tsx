import { ThreeEvent } from "@react-three/fiber";
import { useState } from "react";
import { Brick, BRICK_HEIGHT, PART_HEIGHTS } from "../types";
import { useBuilderStore } from "../store/useBuilderStore";
import { PartGeometry } from "./PartGeometry";

export function BrickMesh({ brick, onPreview }: { brick: Brick; onPreview: (position: Brick["position"]) => void }) {
  const [hovered, setHovered] = useState(false);
  const { mode, selectedId, select, add } = useBuilderStore();
  const selected = selectedId === brick.id;

  const click = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (mode === "select") select(brick.id);
    if (mode === "place") add([event.point.x, brick.position[1] + BRICK_HEIGHT * PART_HEIGHTS[brick.kind], event.point.z]);
  };

  return (
    <group
      position={[brick.position[0], brick.position[1], brick.position[2]]}
      onClick={click}
      onPointerMove={(event) => {
        event.stopPropagation();
        if (mode === "place") onPreview([event.point.x, brick.position[1] + BRICK_HEIGHT * PART_HEIGHTS[brick.kind], event.point.z]);
      }}
      onPointerOver={(event) => { event.stopPropagation(); setHovered(true); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = "default"; }}
    >
      <PartGeometry brick={brick} selected={selected} hovered={hovered} />
    </group>
  );
}
