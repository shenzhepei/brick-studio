import { Canvas, ThreeEvent } from "@react-three/fiber";
import { ContactShadows, Grid, OrbitControls } from "@react-three/drei";
import { Suspense, useEffect, useState } from "react";
import { BrickMesh } from "./BrickMesh";
import { useBuilderStore } from "../store/useBuilderStore";
import { BRICK_UNIT, Brick } from "../types";
import { canPlaceBrick, snapBrickPosition } from "../store/brickGrid";
import { PlacementGhost } from "./PlacementGhost";

function SceneContent() {
  const { bricks, mode, add, select, size, kind, color } = useBuilderStore();
  const [previewPosition, setPreviewPosition] = useState<Brick["position"] | null>(null);
  const previewBrick: Brick | null = previewPosition ? {
    id: "placement-preview", position: previewPosition, size, kind, color, rotation: 0,
  } : null;
  const previewValid = previewBrick ? canPlaceBrick(bricks, previewBrick) : false;

  useEffect(() => {
    if (mode !== "place") setPreviewPosition(null);
  }, [mode]);

  const updatePreview = (position: Brick["position"]) => {
    if (mode === "place") setPreviewPosition(snapBrickPosition(position, size, 0));
  };

  const handleBaseClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (mode === "select") return select(null);
    if (mode === "place") add([event.point.x, 0, event.point.z]);
  };

  return (
    <>
      <color attach="background" args={["#e9e7e1"]} />
      <fog attach="fog" args={["#e9e7e1", 25, 42]} />
      <hemisphereLight args={["#fff8ec", "#8d928d", 1.8]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[7, 12, 6]} intensity={2.1} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0001} />
      <group position={[0, -0.16, 0]}>
        <mesh receiveShadow onClick={handleBaseClick} onPointerMove={(event) => updatePreview([event.point.x, 0, event.point.z])}>
          <boxGeometry args={[22, 0.28, 22]} />
          <meshStandardMaterial color="#d4d1c9" roughness={0.82} />
        </mesh>
        <Grid position={[0, 0.145, 0]} args={[22, 22]} cellSize={BRICK_UNIT} cellThickness={0.7} cellColor="#aaa79f" sectionSize={BRICK_UNIT * 4} sectionThickness={1} sectionColor="#8e8b84" fadeDistance={30} infiniteGrid={false} />
      </group>
      {bricks.map((brick) => <BrickMesh key={brick.id} brick={brick} onPreview={updatePreview} />)}
      {mode === "place" && previewPosition && <PlacementGhost position={previewPosition} size={size} kind={kind} color={color} valid={previewValid} />}
      <ContactShadows position={[0, -0.005, 0]} opacity={0.28} scale={24} blur={2.8} far={10} />
      <OrbitControls makeDefault minDistance={6} maxDistance={32} minPolarAngle={0.25} maxPolarAngle={Math.PI / 2.15} target={[0, 0.7, 0]} />
    </>
  );
}

export function BuilderScene() {
  return (
    <div className="scene" aria-label="三维积木拼搭画布">
      <Canvas shadows camera={{ position: [10.5, 10, 13], fov: 42 }} dpr={[1, 2]} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <Suspense fallback={null}><SceneContent /></Suspense>
      </Canvas>
    </div>
  );
}
