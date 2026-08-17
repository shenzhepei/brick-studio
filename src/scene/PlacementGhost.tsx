import { useLayoutEffect, useMemo, useRef } from "react";
import { Group, Mesh } from "three";
import { Brick, PartDefinition } from "../types";
import { PartModel } from "./PartModel";

interface Props {
  position: Brick["position"];
  part: PartDefinition;
  color: string;
  valid: boolean;
}

export function PlacementGhost({ position, part, color, valid }: Props) {
  const group = useRef<Group>(null);
  const brick = useMemo<Brick>(() => ({ id: "placement-ghost", position, part, color, rotation: 0 }), [position, part, color]);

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

  return <group ref={group} position={position}><PartModel brick={brick} selected={false} hovered={false} ghost invalid={!valid} /></group>;
}
