import { useLayoutEffect, useMemo, useRef } from "react";
import { Group, Mesh } from "three";
import { Brick, BrickKind, BrickSize } from "../types";
import { PartGeometry } from "./PartGeometry";

interface Props {
  position: Brick["position"];
  size: BrickSize;
  kind: BrickKind;
  color: string;
  valid: boolean;
}

export function PlacementGhost({ position, size, kind, color, valid }: Props) {
  const group = useRef<Group>(null);
  const brick = useMemo<Brick>(() => ({ id: "placement-ghost", position, size, kind, color, rotation: 0 }), [position, size, kind, color]);

  useLayoutEffect(() => {
    group.current?.traverse((child) => {
      if (child instanceof Mesh) {
        child.raycast = () => null;
        child.castShadow = false;
        child.receiveShadow = false;
        child.renderOrder = 20;
      }
    });
  }, [brick]);

  return <group ref={group} position={position}><PartGeometry brick={brick} selected={false} hovered={false} ghost invalid={!valid} /></group>;
}
